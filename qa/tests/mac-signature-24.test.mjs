// #24 / D-050: macOS bundles are ad-hoc signed as a whole, without the hardened runtime, and CI
// checks the finished disk image.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8").replaceAll("\r\n", "\n");

test("#24: the app is signed ad hoc, with the hardened runtime off so yt-dlp and deno can run", () => {
  const { macOS } = JSON.parse(read("src-tauri/tauri.conf.json")).bundle;
  assert.equal(macOS.signingIdentity, "-");
  assert.equal(macOS.hardenedRuntime, false, "Tauri's default is true, which stops yt-dlp and deno at launch");
});

test("#24: CI checks each macOS disk image after it is built", () => {
  const workflow = read(".github/workflows/build.yml");
  const bundle = workflow.slice(workflow.indexOf("\n  bundle:\n"));
  const build = bundle.indexOf("uses: tauri-apps/tauri-action@");
  const check = bundle.search(/^        if: runner\.os == 'macOS'\n        run: scripts\/check-macos-dmg\.sh src-tauri\/target\/\$\{\{ matrix\.target \}\}\/release\/bundle\/dmg\/\*\.dmg \$\{\{ matrix\.target \}\}$/m);
  assert.ok(build > 0 && check > build);
});

test("#24: the disk-image check refuses to pass without a disk image", { skip: process.platform === "win32" }, () => {
  const script = fileURLToPath(new URL("scripts/check-macos-dmg.sh", root));
  for (const args of [[], ["/nonexistent/Queue.dmg"]]) {
    const run = spawnSync("bash", [script, ...args], { encoding: "utf8" });
    assert.equal(run.status, 2);
    assert.match(run.stderr, /^usage: /);
  }
});

test("#24: the disk-image check stops when a bundled program fails", { skip: process.platform === "win32" }, () => {
  const lines = read("scripts/check-macos-dmg.sh").split("\n");
  assert.ok(lines.includes("set -euo pipefail"));
  const runs = lines.filter((line) => line.includes('"$bin/queue-'));
  assert.equal(runs.length, 4);
  for (const line of runs) assert.match(line, /^"\$bin\/queue-/, "run directly: inside $() its failure would be hidden");
});
