// Independent NFR/#150 boundary tests. Exercise a copy of the real CLI; never fetch assets.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";

const project = new URL("../../", import.meta.url);
const bytes = Buffer.from("GGUF independent QA 日本語 fixture");
const digest = createHash("sha256").update(bytes).digest("hex");
const good = (res) => res.end(bytes);
const response = (status, location) => (res) => res.writeHead(status, location ? { location } : {}).end();

async function fixture(t, replies, { seed, timeout = 1200, source = "https://fixture.invalid/start" } = {}) {
  const requests = [];
  const server = createServer((req, res) => {
    requests.push(req.url);
    replies[Math.min(requests.length - 1, replies.length - 1)](res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const root = mkdtempSync(join(tmpdir(), "queue-150-qa 日本語 "));
  t.after(() => {
    server.closeAllConnections();
    server.close();
    rmSync(root, { recursive: true, force: true });
  });
  mkdirSync(join(root, "scripts"));
  copyFileSync(new URL("scripts/fetch-sidecars.mjs", project), join(root, "scripts/fetch-sidecars.mjs"));
  const manifest = JSON.parse(readFileSync(new URL("scripts/sidecars.json", project), "utf8"));
  manifest.testModel = { url: source, file: "日本語 model.gguf", size: bytes.length, sha256: digest };
  writeFileSync(join(root, "scripts/sidecars.json"), JSON.stringify(manifest));
  const cache = join(root, "src-tauri/binaries/.cache");
  const cached = join(cache, `test-model-${digest}`);
  if (seed) {
    mkdirSync(cache, { recursive: true });
    writeFileSync(cached, seed);
  }
  writeFileSync(join(root, "preload.mjs"), `
const originalFetch = fetch, originalTimeout = AbortSignal.timeout, originalTimer = setTimeout;
const signals = new Set();
globalThis.fetch = (url, options) => {
  if (!url.startsWith("https://fixture.invalid/")) throw new Error("unexpected fetch: " + url);
  signals.add(options.signal);
  console.log("signals " + signals.size);
  return originalFetch(url.replace("https://fixture.invalid", "http://127.0.0.1:${server.address().port}"), options);
};
AbortSignal.timeout = (ms) => {
  console.log("deadline " + ms);
  return originalTimeout.call(AbortSignal, ${timeout});
};
globalThis.setTimeout = (fn, ms, ...rest) => {
  if ((ms === 1000 || ms === 3000) && new Error().stack.includes("fetchPinned")) {
    console.log("backoff " + ms);
    return originalTimer(fn, 10, ...rest);
  }
  return originalTimer(fn, ms, ...rest);
};
`);
  const child = spawn(process.execPath, ["--import", pathToFileURL(join(root, "preload.mjs")).href,
    join(root, "scripts/fetch-sidecars.mjs"), "--test-model", join(root, "out")], { timeout: 20000 });
  t.after(() => { if (child.exitCode === null) child.kill(); });
  let stdout = "", stderr = "";
  child.stdout.on("data", (chunk) => { stdout += chunk; });
  child.stderr.on("data", (chunk) => { stderr += chunk; });
  const code = await new Promise((resolve, reject) => { child.on("error", reject); child.on("close", resolve); });
  return { code, stdout, stderr, requests, cached, files: existsSync(cache) ? readdirSync(cache) : [],
    output: join(root, "out/日本語 model.gguf") };
}

for (const [name, reply] of [
  ["no headers", () => {}],
  ["unfinished body", (res) => { res.writeHead(200); res.write("GGUF"); }],
]) {
  test(`NFR/#150 QA: persistent timeout (${name}) exhausts three fresh deadlines`, async (t) => {
    const r = await fixture(t, [reply]);
    assert.equal(r.code, 1, r.stderr);
    assert.equal(r.requests.length, 3);
    assert.deepEqual(r.stdout.match(/^deadline .+$/gm), Array(3).fill("deadline 300000"));
    assert.deepEqual(r.stdout.match(/^backoff .+$/gm), ["backoff 1000", "backoff 3000"]);
    assert.match(r.stderr, /https:\/\/fixture\.invalid\/start: .+\(3 attempts\)/);
    assert.deepEqual(r.files, []);
    assert.equal(existsSync(r.output), false);
  });
}

test("NFR/#150 QA: transient errors can recover on the third and final attempt", async (t) => {
  const r = await fixture(t, [response(429), response(599), good]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.requests.length, 3);
  assert.deepEqual(r.stdout.match(/^backoff .+$/gm), ["backoff 1000", "backoff 3000"]);
  assert.deepEqual(readFileSync(r.output), bytes);
  assert.deepEqual(r.files, [`test-model-${digest}`]);
});

test("NFR/#150 QA: exactly five HTTPS redirects succeed with one shared deadline", async (t) => {
  const r = await fixture(t, [...Array.from({ length: 5 }, (_, i) => response(307, `/hop${i}`)), good]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.requests.length, 6);
  assert.deepEqual(r.stdout.match(/^deadline .+$/gm), ["deadline 300000"]);
  assert.deepEqual(r.stdout.match(/^signals .+$/gm), Array(6).fill("signals 1"));
});

test("NFR/#150 QA: redirect chains cannot reset the per-attempt deadline", async (t) => {
  const delayed = (res) => setTimeout(() => {
    if (!res.destroyed) res.writeHead(302, { location: "/another-hop" }).end();
  }, 450);
  const r = await fixture(t, [delayed], { timeout: 1000 });
  assert.equal(r.code, 1, r.stderr);
  assert.match(r.stderr, /\(3 attempts\)/);
  assert.doesNotMatch(r.stderr, /too many redirects/);
  assert.deepEqual(r.stdout.match(/^deadline .+$/gm), Array(3).fill("deadline 300000"));
  assert.deepEqual(r.files, []);
});

test("NFR/#150 QA: a verified cache skips the network, a corrupt cache is replaced", async (t) => {
  const warm = await fixture(t, [response(500)], { seed: bytes });
  assert.equal(warm.code, 0, warm.stderr);
  assert.equal(warm.requests.length, 0);
  assert.deepEqual(readFileSync(warm.output), bytes);
  const corrupt = await fixture(t, [response(503), good], { seed: Buffer.from("bad cache") });
  assert.equal(corrupt.code, 0, corrupt.stderr);
  assert.equal(corrupt.requests.length, 2);
  assert.deepEqual(readFileSync(corrupt.cached), bytes);
  assert.deepEqual(corrupt.files, [`test-model-${digest}`]);
});

test("NFR/#150 QA: an initial plaintext URL is refused before any request", async (t) => {
  const r = await fixture(t, [good], { source: "http://fixture.invalid/start" });
  assert.equal(r.code, 1);
  assert.equal(r.requests.length, 0);
  assert.match(r.stderr, /http:\/\/fixture\.invalid\/start: refusing a download that isn't https/);
  assert.doesNotMatch(r.stderr, /trying again/);
});

for (const status of [402, 405, 408, 422, 451]) {
  test(`NFR/#150 QA: HTTP ${status} is terminal even with a good next response`, async (t) => {
    const r = await fixture(t, [response(status), good]);
    assert.equal(r.code, 1);
    assert.equal(r.requests.length, 1);
    assert.match(r.stderr, new RegExp(`https://fixture\\.invalid/start: HTTP ${status}`));
    assert.doesNotMatch(r.stderr, /trying again/);
    assert.deepEqual(r.files, []);
  });
}
