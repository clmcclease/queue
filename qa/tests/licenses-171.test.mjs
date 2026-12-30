// #171: every installer carries the license files THIRD_PARTY_NOTICES.md promises.
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { compiledCrates, licenseTexts, missingLicenses, npmPackages, render, shippedFiles } from "../../scripts/licenses.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n");
const json = (path) => JSON.parse(read(path));

test("#171: the bundle ships Queue's licenses, the notice and every program's and library's texts", () => {
  assert.deepEqual(Object.keys(shippedFiles()).sort(), [
    "FFmpeg-LGPL-2.1.txt", "GPL-3.0.txt", "LIBRARIES.txt", "LICENSE-APACHE", "LICENSE-MIT",
    "THIRD_PARTY_NOTICES.md", "deno-LICENSE.txt", "yt-dlp-LICENSE.txt", "yt-dlp-THIRD_PARTY_LICENSES.txt",
  ]);
  assert.match(read("src-tauri/licenses/GPL-3.0.txt"), /GNU GENERAL PUBLIC LICENSE\s+Version 3/);
  assert.match(read("src-tauri/licenses/FFmpeg-LGPL-2.1.txt"), /GNU LESSER GENERAL PUBLIC LICENSE\s+Version 2\.1/);
  const notice = read("THIRD_PARTY_NOTICES.md");
  for (const name of Object.keys(shippedFiles())) if (name.endsWith(".txt")) assert.ok(notice.includes(`\`${name}\``), name);
});

test("#171: the programs' license texts are for the pinned versions", () => {
  const pins = json("scripts/sidecars.json");
  for (const [file, { sidecar, version }] of Object.entries(json("scripts/licenses/sources.json").programs)) {
    assert.ok(file in shippedFiles(), file);
    if (sidecar) assert.equal(version, pins[sidecar].version, `${file}: re-check the text for the new ${sidecar}`);
  }
});

test("#171: the library list names every npm package in the bundle and its locked version", () => {
  const list = read("src-tauri/licenses/LIBRARIES.txt");
  const packages = npmPackages();
  assert.ok(["react", "react-dom", "scheduler", "@tauri-apps/api"].every((name) => packages.some((p) => p.name === name)));
  for (const { name, version } of packages) assert.ok(list.includes(`\n${name} ${version} | `), `${name} ${version}`);
});

test("#171: an unpacked installer passes only with every file, unchanged", () => {
  const dir = mkdtempSync(join(tmpdir(), "queue-licenses-"));
  try {
    assert.equal(missingLicenses(dir).length, 1, "no licenses folder");
    const licenses = join(dir, "usr/lib/Queue/licenses");
    mkdirSync(licenses, { recursive: true });
    for (const [name, path] of Object.entries(shippedFiles())) cpSync(join(root, path), join(licenses, name));
    assert.deepEqual(missingLicenses(dir), []);
    writeFileSync(join(licenses, "GPL-3.0.txt"), "x");
    rmSync(join(licenses, "LICENSE-MIT"));
    assert.deepEqual(missingLicenses(dir).sort(), ["GPL-3.0.txt differs from " + join("src-tauri/licenses", "GPL-3.0.txt"), "missing LICENSE-MIT"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("#171: only compiled-in crates are listed, and a crate without a license text is an error", () => {
  const dep = (pkg, kind) => ({ pkg, dep_kinds: [{ kind }] });
  const metadata = {
    packages: ["root", "a", "b", "build", "dev"].map((id) => ({ id })),
    resolve: {
      root: "root",
      nodes: [
        { id: "root", deps: [dep("a", null), dep("build", "build"), dep("dev", "dev")] },
        { id: "a", deps: [dep("b", null)] },
        ...["b", "build", "dev"].map((id) => ({ id, deps: [] })),
      ],
    },
  };
  assert.deepEqual(compiledCrates(metadata).map(({ id }) => id), ["a", "b"]);

  const dir = mkdtempSync(join(tmpdir(), "queue-licenses-"));
  try {
    const p = { name: "p", version: "1.0.0", license: "MIT", url: "u", dir };
    assert.throws(() => render([["Crates", [p]]], {}), /no license text for:\n {2}p@1\.0\.0/);
    writeFileSync(join(dir, "LICENSE"), "../LICENSE-MIT");
    assert.throws(() => render([["Crates", [p]]], {}), /no license text/, "a stub that only points elsewhere");
    writeFileSync(join(dir, "LICENSE"), "text\r\n".repeat(200));
    assert.equal(licenseTexts(p, {}).length, 1);
    const twin = { ...p, name: "q" };
    const out = render([["Crates", [twin, p]]], {});
    assert.match(out, /\np 1\.0\.0 \| MIT \| u \| \[1\]\nq 1\.0\.0 \| MIT \| u \| \[1\]\n/, "sorted, sharing one text");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("#171: notices for code a package includes are kept too, wherever they are", () => {
  const dir = mkdtempSync(join(tmpdir(), "queue-licenses-"));
  try {
    const files = {
      LICENSE: "own", "THIRD-PARTY-LICENSE": "bundled", "src/vendored/LICENSE-MIT": "nested", "LICENSES/MIT.txt": "folder",
      "src/license.rs": "code", "tests/LICENSE": "test data", "node_modules/x/LICENSE": "not this package", ".license_template": "template",
    };
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    assert.deepEqual(licenseTexts({ name: "p", version: "1.0.0", dir }, {}).sort(), ["bundled", "folder", "nested", "own"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const list = read("src-tauri/licenses/LIBRARIES.txt");
  for (const name of ["Evan Wallace", "fiat-crypto authors", "Mathijs van de Nes"]) assert.ok(list.includes(name), name); // rolldown, ring, tracing-core
});

test("#171: CI checks the list, and every kind of installer after it's built", () => {
  const workflow = read(".github/workflows/build.yml");
  for (const job of workflow.split(/\n {2}(?=[\w-]+:\n)/).filter((text) => text.includes("- run: npm test"))) {
    const at = job.indexOf("\n        run: node scripts/licenses.mjs --check\n");
    assert.ok(at > 0 && at < job.indexOf("- run: npm test"), "before npm test, so its crates are already downloaded");
  }
  const bundle = workflow.slice(workflow.indexOf("\n  bundle:\n"));
  const build = bundle.indexOf("uses: tauri-apps/tauri-action@");
  for (const check of ['--check-dir "$out/deb" "$out/appimage"', '--check-dir "$out\\nsis" "$out\\msi"']) assert.ok(bundle.indexOf(check) > build, check);
  assert.match(read("scripts/check-macos-dmg.sh"), /^node "\$root\/scripts\/licenses\.mjs" --check-dir "\$app"$/m);
});
