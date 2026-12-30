// Independent #24 / D-050 QA. Execute the real checker with command fixtures:
// these prove orchestration and failure handling, not Apple's signature verification.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const script = fileURLToPath(new URL("../../scripts/check-macos-dmg.sh", import.meta.url));
const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const options = { skip: process.platform === "win32" };

function check({ fail = "", target = "aarch64-apple-darwin", force = false } = {}) {
  const folder = mkdtempSync(join(tmpdir(), "queue QA 日本語 $; "));
  try {
    const bin = join(folder, "tools");
    const temporary = join(folder, "mounts");
    mkdirSync(bin);
    mkdirSync(temporary);
    const log = join(folder, "calls.jsonl");
    const dmg = join(folder, "Queue ' 日本語 $;.dmg");
    writeFileSync(dmg, "fixture; never mounted by the OS");
    const shim = `#!${process.execPath}
import { appendFileSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
const name = basename(process.argv[1]);
const args = process.argv.slice(2);
appendFileSync(process.env.QA_LOG, JSON.stringify({ name, args }) + '\\n');
if (name === 'hdiutil' && args[0] === 'attach') {
  const mount = args[args.indexOf('-mountpoint') + 1];
  const bin = join(mount, 'Queue.app/Contents/MacOS');
  mkdirSync(bin, { recursive: true });
  mkdirSync(join(mount, 'Queue.app/Contents/Resources/llama'), { recursive: true });
  for (const tool of ['yt-dlp', 'ffmpeg', 'ffprobe', 'deno']) {
    writeFileSync(join(bin, 'queue-' + tool), readFileSync(process.argv[1]), { mode: 0o755 });
  }
}
if (name === process.env.QA_FAIL || (name === 'hdiutil' && args[0] === 'attach' && process.env.QA_FAIL === 'attach')) process.exit(47);
if (name === 'hdiutil' && args[0] === 'detach' && process.env.QA_FORCE === '1' && !args.includes('-force')) process.exit(48);
if (name === 'hdiutil' && args[0] === 'detach') rmSync(join(args.at(-1), 'Queue.app'), { recursive: true, force: true });
console.log('fixture ' + name);
`;
    for (const tool of ["hdiutil", "codesign", "node"]) writeFileSync(join(bin, tool), shim, { mode: 0o755 });
    const run = spawnSync("bash", [script, dmg, ...(target ? [target] : [])], {
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, TMPDIR: temporary, QA_LOG: log, QA_FAIL: fail, QA_FORCE: force ? "1" : "0" },
      encoding: "utf8", timeout: 15_000,
    });
    assert.ifError(run.error);
    const calls = readFileSync(log, "utf8").trim().split("\n").map(JSON.parse);
    const attach = calls.find((c) => c.name === "hdiutil" && c.args[0] === "attach");
    const mount = attach.args[attach.args.indexOf("-mountpoint") + 1];
    assert.ok(calls.some((c) => c.name === "hdiutil" && c.args[0] === "detach" && c.args.at(-1) === mount));
    assert.equal(existsSync(mount), false, "the EXIT trap removes its empty mount directory");
    return { run, calls, mount, dmg };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test("#24 QA: success uses a read-only mount, strict deep verification, every program and exact argv with Unicode paths", options, () => {
  const { run, calls, mount, dmg } = check();
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /check ok:/);
  assert.deepEqual(calls.map((c) => c.name), ["hdiutil", "codesign", "queue-yt-dlp", "queue-ffmpeg", "queue-ffprobe", "queue-deno", "node", "node", "hdiutil"]);
  assert.deepEqual(calls[0].args, ["attach", "-quiet", "-nobrowse", "-readonly", "-mountpoint", mount, dmg]);
  assert.deepEqual(calls[1].args, ["--verify", "--deep", "--strict", "--verbose=2", `${mount}/Queue.app`]);
  assert.deepEqual(calls[2].args, ["--version"]);
  for (const i of [3, 4]) assert.deepEqual(calls[i].args, ["-hide_banner", "-version"]);
  assert.equal(calls[5].args[0], "eval");
  assert.match(calls[5].args[1], /5e7/);
  assert.deepEqual(calls[6].args, [`${root}/scripts/fetch-sidecars.mjs`, "--target", "aarch64-apple-darwin", "--check-llama", `${mount}/Queue.app/Contents/Resources/llama`]);
  assert.deepEqual(calls[7].args, [`${root}/scripts/licenses.mjs`, "--check-dir", `${mount}/Queue.app`]); // #171
});

for (const [fail, last] of [["attach", "hdiutil"], ["codesign", "codesign"], ["queue-yt-dlp", "queue-yt-dlp"], ["queue-ffmpeg", "queue-ffmpeg"], ["queue-ffprobe", "queue-ffprobe"], ["queue-deno", "queue-deno"], ["node", "node"]]) {
  test(`#24 QA: ${fail} failure is nonzero, stops later checks, and attempts detach`, options, () => {
    const { run, calls } = check({ fail });
    assert.equal(run.status, 47, run.stderr);
    assert.doesNotMatch(run.stdout, /check ok:/);
    assert.equal(calls.at(-2).name, last);
    assert.equal(calls.at(-1).args[0], "detach");
  });
}

test("#24 QA: failed normal detach falls back to force detach", options, () => {
  const { run, calls, mount } = check({ force: true });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(calls.at(-2).args, ["detach", "-quiet", mount]);
  assert.deepEqual(calls.at(-1).args, ["detach", "-quiet", "-force", mount]);
});

test("#24 QA: omitted target lets the llama checker infer the host", options, () => {
  const { run, calls, mount } = check({ target: null });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(calls.find((c) => c.name === "node").args, [`${root}/scripts/fetch-sidecars.mjs`, "--check-llama", `${mount}/Queue.app/Contents/Resources/llama`]);
});

test("#24 QA: x64 target is forwarded to the installed llama checker", options, () => {
  const { run, calls } = check({ target: "x86_64-apple-darwin" });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(calls.find((c) => c.name === "node").args[2], "x86_64-apple-darwin");
});
