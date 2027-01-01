// NFR/#150: the sidecar and test-model downloads retry what's transient, and nothing else. Runs the
// real script against a loopback server. The preload only sends the pinned https URLs there and
// shortens the script's own timers, so the script needs no test switches.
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
const bytes = Buffer.from("GGUF #150 fixture bytes");
const sha256 = createHash("sha256").update(bytes).digest("hex");
const target = "x86_64-unknown-linux-gnu";
const ok = (res) => res.end(bytes);
const status = (code, headers = {}) => (res) => res.writeHead(code, headers).end("no");
const stall = (res) => { res.writeHead(200, { "content-length": bytes.length }); res.write(bytes.subarray(0, 4)); };
const drop = (res) => { res.writeHead(200, { "content-length": bytes.length }); res.write(bytes.subarray(0, 4), () => res.socket.destroy()); };
const refuse = (res) => res.socket.destroy();
const silent = () => {};

// Answers the n-th request with replies[n], and every later one with the last.
async function run(t, replies, { mode = "model", pinned = sha256 } = {}) {
  const requests = [];
  const server = createServer((req, res) => {
    requests.push(req.url);
    replies[Math.min(requests.length, replies.length) - 1](res);
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  const root = mkdtempSync(join(tmpdir(), "queue-150 日本語 "));
  t.after(() => {
    server.closeAllConnections();
    server.close();
    rmSync(root, { recursive: true, force: true });
  });
  mkdirSync(join(root, "scripts"));
  copyFileSync(new URL("scripts/fetch-sidecars.mjs", project), join(root, "scripts/fetch-sidecars.mjs"));
  const manifest = JSON.parse(readFileSync(new URL("scripts/sidecars.json", project), "utf8"));
  manifest.testModel = { url: "https://fixture.invalid/start", file: "test.gguf", size: bytes.length, sha256: pinned };
  manifest.ytdlp.url = "https://fixture.invalid/start";
  manifest.ytdlp.assets[target].sha256 = pinned;
  manifest.deno.url = "https://fixture.invalid/deno";
  writeFileSync(join(root, "scripts/sidecars.json"), JSON.stringify(manifest));
  writeFileSync(join(root, "preload.mjs"), `
const real = { fetch, timeout: AbortSignal.timeout, setTimeout };
globalThis.fetch = (url, options) => {
  if (!url.startsWith("https://fixture.invalid/")) throw new Error("unexpected request: " + url);
  return real.fetch(url.replace("https://fixture.invalid", "http://127.0.0.1:${server.address().port}"), options);
};
AbortSignal.timeout = (ms) => { console.log("limit " + ms); return real.timeout.call(AbortSignal, 1500); };
globalThis.setTimeout = (work, ms, ...rest) => real.setTimeout(work, ms === 1000 || ms === 3000 ? 10 : ms, ...rest);
`);
  const args = mode === "model" ? ["--test-model", join(root, "out")] : ["--target", target];
  const child = spawn(process.execPath, ["--import", pathToFileURL(join(root, "preload.mjs")).href, join(root, "scripts/fetch-sidecars.mjs"), ...args], { timeout: 30_000 });
  let stdout = "", stderr = "";
  child.stdout.on("data", (d) => (stdout += d));
  child.stderr.on("data", (d) => (stderr += d));
  const code = await new Promise((done) => child.on("close", done));
  const cache = join(root, "src-tauri/binaries/.cache");
  return { code, stdout, stderr, requests, root, cached: existsSync(cache) ? readdirSync(cache) : [] };
}

for (const [name, first] of [
  ["an HTTP 500", status(500)],
  ["an HTTP 503", status(503)],
  ["an HTTP 520", status(520)],
  ["an HTTP 429", status(429)],
  ["a server that never answers", silent],
  ["a stalled body", stall],
  ["a connection dropped mid-file", drop],
  ["a connection closed before any answer", refuse],
]) {
  test(`NFR/#150: ${name}, then a good answer, installs the checked file`, async (t) => {
    const r = await run(t, [first, ok]);
    assert.equal(r.code, 0, r.stderr);
    assert.equal(r.requests.length, 2);
    assert.match(r.stderr, /https:\/\/fixture\.invalid\/start: .+; trying again in 1 s/);
    assert.deepEqual(readFileSync(join(r.root, "out/test.gguf")), bytes);
    assert.deepEqual(r.cached, [`test-model-${sha256}`], "no .part file is left");
  });
}

test("NFR/#150: a failure that lasts stops after three attempts, naming the URL and the cause", async (t) => {
  const http = await run(t, [status(503)]);
  assert.equal(http.code, 1);
  assert.equal(http.requests.length, 3);
  assert.match(http.stderr, /Error: https:\/\/fixture\.invalid\/start: HTTP 503 \(3 attempts\)/);
  assert.deepEqual(http.cached, []);
  const network = await run(t, [refuse]);
  assert.equal(network.code, 1);
  assert.equal(network.requests.length, 3);
  assert.match(network.stderr, /Error: https:\/\/fixture\.invalid\/start: fetch failed: \S.+ \(3 attempts\)/);
});

for (const code of [400, 401, 403, 404, 410]) {
  test(`NFR/#150: an HTTP ${code} fails at once`, async (t) => {
    const r = await run(t, [status(code), ok]);
    assert.equal(r.code, 1);
    assert.equal(r.requests.length, 1);
    assert.match(r.stderr, new RegExp(`https://fixture\\.invalid/start: HTTP ${code}`));
    assert.doesNotMatch(r.stderr, /trying again/);
  });
}

for (const mode of ["model", "sidecars"]) {
  test(`NFR/#150: a sha256 mismatch fails the run without a retry (${mode})`, async (t) => {
    const r = await run(t, [ok], { mode, pinned: "0".repeat(64) });
    assert.equal(r.code, 1);
    assert.equal(r.requests.length, 1);
    assert.match(r.stderr, /sha256 mismatch/);
    assert.deepEqual(r.cached, []);
  });
}

test("NFR/#150: the sidecar downloads retry too, each attempt with the full time limit", async (t) => {
  const r = await run(t, [status(500), ok, status(404)], { mode: "sidecars" });
  assert.deepEqual(r.requests, ["/start", "/start", "/deno"]);
  assert.match(r.stdout, /installed .*queue-yt-dlp-x86_64-unknown-linux-gnu/);
  assert.match(r.stderr, /https:\/\/fixture\.invalid\/deno: HTTP 404/);
  assert.deepEqual(r.stdout.match(/^limit \d+$/gm), ["limit 300000", "limit 300000", "limit 300000"]);
});

test("NFR/#150: redirects are followed over https only", async (t) => {
  const moved = await run(t, [status(302, { location: "/storage" }), ok]);
  assert.equal(moved.code, 0, moved.stderr);
  assert.deepEqual(moved.requests, ["/start", "/storage"]);
  const plain = await run(t, [status(302, { location: "http://fixture.invalid/storage" }), ok]);
  assert.equal(plain.code, 1);
  assert.equal(plain.requests.length, 1);
  assert.match(plain.stderr, /isn't https: http:\/\/fixture\.invalid\/storage/);
  const loop = await run(t, [status(302, { location: "/start" })]);
  assert.equal(loop.code, 1);
  assert.equal(loop.requests.length, 6);
  assert.match(loop.stderr, /too many redirects/);
});
