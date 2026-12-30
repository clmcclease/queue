// Independent QA: #171 / NFR (PRD §7). Only temporary fixtures are mutated.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { compiledCrates, licenseTexts, missingLicenses, render, shippedFiles } from "../../scripts/licenses.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
function fixture(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "queue-171-qa-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function install(dir) {
  const licenses = join(dir, "Queue 空間/licenses");
  mkdirSync(licenses, { recursive: true });
  for (const [name, path] of Object.entries(shippedFiles())) cpSync(join(root, path), join(licenses, name));
  return licenses;
}
const cli = (...args) => spawnSync(process.execPath, [join(root, "scripts/licenses.mjs"), ...args], { encoding: "utf8", timeout: 20000 });

test("#171 QA: each shipped file is mandatory and byte-exact, including LIBRARIES.txt", (t) => {
  const dir = fixture(t);
  const licenses = install(dir);
  for (const name of Object.keys(shippedFiles())) {
    const path = join(licenses, name);
    const original = readFileSync(path);
    rmSync(path);
    assert.ok(missingLicenses(dir).length > 0, `must reject missing ${name}`);
    writeFileSync(path, Buffer.concat([original, Buffer.from("\ncorruption\n")]));
    assert.ok(missingLicenses(dir).some((problem) => problem.includes(name)), `must reject changed ${name}`);
    writeFileSync(path, original);
    assert.deepEqual(missingLicenses(dir), [], `restore ${name}`);
  }
});

test("#171 QA: two complete license folders are rejected as ambiguous", (t) => {
  const dir = fixture(t);
  const licenses = install(dir);
  cpSync(licenses, join(dir, "duplicate/licenses"), { recursive: true });
  assert.deepEqual(missingLicenses(dir), ["expected one licenses folder with LIBRARIES.txt, found 2"]);
});

test("#171 QA: CLI checks every supplied installer, including paths with spaces and Unicode", (t) => {
  const dir = fixture(t);
  const good = join(dir, "good 空間");
  const bad = join(dir, "bad install");
  install(good);
  const badFiles = install(bad);
  rmSync(join(badFiles, "deno-LICENSE.txt"));
  for (const paths of [[good, bad], [bad, good]]) {
    const result = cli("--check-dir", ...paths);
    assert.equal(result.status, 1, result.stderr);
    assert.ok(result.stdout.includes(`licenses ok: ${good}`));
    assert.ok(result.stdout.includes(`${bad}: missing deno-LICENSE.txt`));
  }
  assert.equal(cli("--check-dir", good).status, 0);
});

test("#171 QA: invalid CLI arguments cannot silently regenerate the list", () => {
  for (const args of [["--check-dir"], ["--typo"], ["--check", "unexpected"]]) {
    const result = cli(...args);
    assert.equal(result.status, 2, result.stderr);
    assert.match(result.stderr, /usage:/);
  }
});

test("#171 QA: invoking the checker through a checkout symlink still rejects missing licenses", (t) => {
  const dir = fixture(t);
  const alias = join(dir, "checkout alias");
  symlinkSync(root, alias, process.platform === "win32" ? "junction" : "dir");
  const empty = join(dir, "empty installer");
  mkdirSync(empty);
  const result = spawnSync(process.execPath, [join(alias, "scripts/licenses.mjs"), "--check-dir", empty], { encoding: "utf8", timeout: 20000 });
  assert.equal(result.status, 1, `missing bundle licenses must fail, stdout=${result.stdout}, stderr=${result.stderr}`);
});

test("#171 QA: dependency traversal handles cycles, shared build/runtime deps and mixed kinds", () => {
  const edge = (pkg, ...kinds) => ({ pkg, dep_kinds: kinds.map((kind) => ({ kind })) });
  const metadata = {
    packages: ["root", "runtime", "mixed", "shared", "buildOnly", "devOnly"].map((id) => ({ id })),
    resolve: { root: "root", nodes: [
      { id: "root", deps: [edge("runtime", null), edge("mixed", "build", null), edge("shared", "build"), edge("buildOnly", "build"), edge("devOnly", "dev")] },
      { id: "runtime", deps: [edge("shared", null)] },
      { id: "mixed", deps: [edge("runtime", null)] },
      { id: "shared", deps: [edge("runtime", null)] },
      { id: "buildOnly", deps: [] }, { id: "devOnly", deps: [] },
    ] },
  };
  assert.deepEqual(compiledCrates(metadata).map(({ id }) => id), ["runtime", "mixed", "shared"]);
});

test("#171 QA: missing or empty license metadata/text fails closed", (t) => {
  const dir = fixture(t);
  const p = { name: "fixture", version: "1.0.0", license: "MIT", url: "https://example.invalid/source", dir };
  writeFileSync(join(dir, "LICENSE"), "");
  assert.throws(() => render([["Rust", [p]]], {}), /no license text for/);
  writeFileSync(join(dir, "LICENSE"), readFileSync(join(root, "LICENSE-MIT")));
  assert.throws(() => render([["Rust", [{ ...p, license: null }]]], {}), /no license text for/);
  assert.throws(() => licenseTexts(p, { "fixture@1.0.0": ["does-not-exist"] }), /ENOENT/);
});

test("#171 QA: license directories retain all notices and normalize BOM/CRLF reproducibly", (t) => {
  const dir = fixture(t);
  mkdirSync(join(dir, "LICENSES"));
  const mit = readFileSync(join(root, "LICENSE-MIT"), "utf8").trimEnd();
  writeFileSync(join(dir, "LICENSES/02-MIT"), "\uFEFF" + mit.replaceAll("\n", "\r\n") + "\r\n");
  writeFileSync(join(dir, "LICENSES/01-NOTICE"), "Copyright 空間\r\n");
  const p = { name: "unicode", version: "1.0.0", license: "MIT", url: "u", dir };
  assert.deepEqual(licenseTexts(p, {}), ["Copyright 空間", mit]);
  const out = render([["npm", [p]]], {});
  assert.match(out, /unicode 1\.0\.0 \| MIT \| u \| \[1\] \[2\]/);
  assert.ok(out.includes("Copyright 空間"));
  assert.equal(out, render([["npm", [p]]], {}));
  assert.doesNotMatch(out, /\r|\uFEFF/);
});

test("#171 QA: --check accepts the generated list and rejects a stale list in an isolated checkout", { timeout: 60000 }, (t) => {
  const dir = fixture(t);
  for (const path of ["scripts/licenses.mjs", "scripts/licenses", "rust-toolchain.toml", "package-lock.json", "src-tauri/Cargo.toml", "src-tauri/Cargo.lock", "src-tauri/licenses/LIBRARIES.txt"]) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    cpSync(join(root, path), join(dir, path), { recursive: true });
  }
  mkdirSync(join(dir, "src-tauri/src"));
  writeFileSync(join(dir, "src-tauri/src/lib.rs"), "");
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"), process.platform === "win32" ? "junction" : "dir");
  const run = () => spawnSync(process.execPath, [join(dir, "scripts/licenses.mjs"), "--check"], { encoding: "utf8", timeout: 25000 });
  let result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /is up to date/);
  writeFileSync(join(dir, "src-tauri/licenses/LIBRARIES.txt"), "stale fixture\n");
  result = run();
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /is stale/);
});
