#!/usr/bin/env node
// The license files every installer carries (#171).
//
//   node scripts/licenses.mjs                 write src-tauri/licenses/LIBRARIES.txt from the lockfiles
//   node scripts/licenses.mjs --check         fail if that file is stale (needs cargo and npm ci)
//   node scripts/licenses.mjs --check-dir <dir>...
//                                             fail unless each unpacked installer has every file, byte for byte
//
// LIBRARIES.txt covers every Rust crate built into Queue on any of the four targets (build scripts'
// and tests' own dependencies left out) and every npm package in the UI bundle. A package without a
// license text is an error: add one to scripts/licenses/sources.json.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const OUT = "src-tauri/licenses/LIBRARIES.txt";
const TARGETS = ["aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-pc-windows-msvc", "x86_64-unknown-linux-gnu"];
// Dev dependencies that still leave code in the UI bundle: Tailwind's base styles, Vite's and Rolldown's runtime helpers.
const BUNDLED_DEV = ["tailwindcss", "vite", "rolldown"];
// License and notice files, anywhere in a package: some keep the ones for code they include in a subfolder.
const LICENSE_NAME = /licen[sc]e|copying|copyright|notice|third[-_ ]?party/i;
const NOT_TEXT = /^\.|\.(rs|[cm]?[jt]sx?|map|spdx|json|toml|py|sh)$/i;
const NOT_BUILT = /^(\..*|tests?|examples?|benches|node_modules)$/i;

const read = (path) => readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n");
const json = (path) => JSON.parse(read(path));
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0); // not localeCompare: the order must not depend on the OS

/** The files an installer must hold in its `licenses` folder: name -> path in this repo. */
export function shippedFiles() {
  const files = {};
  for (const [from, to] of Object.entries(json("src-tauri/tauri.conf.json").bundle.resources)) {
    if (!to.startsWith("licenses/")) continue;
    const path = join("src-tauri", from);
    if (to.endsWith("/")) for (const name of readdirSync(join(root, path))) files[to.slice(9) + name] = join(path, name);
    else files[to.slice(9)] = path;
  }
  return files;
}

/** What's wrong with an unpacked installer's license files; empty when it's complete. */
export function missingLicenses(dir) {
  const found = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name === "licenses" && existsSync(join(entry.parentPath, entry.name, "LIBRARIES.txt")))
    .map((entry) => join(entry.parentPath, entry.name));
  if (found.length !== 1) return [`expected one licenses folder with LIBRARIES.txt, found ${found.length}`];
  const problems = [];
  for (const [name, path] of Object.entries(shippedFiles())) {
    const file = join(found[0], name);
    if (!existsSync(file)) problems.push(`missing ${name}`);
    else if (!readFileSync(file).equals(readFileSync(join(root, path)))) problems.push(`${name} differs from ${path}`);
  }
  return problems;
}

/** The normal (compiled-in) dependencies of the root package in one `cargo metadata` result. */
export function compiledCrates(metadata) {
  const nodes = new Map(metadata.resolve.nodes.map((node) => [node.id, node]));
  const seen = new Set();
  const queue = [metadata.resolve.root];
  while (queue.length) {
    const id = queue.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const dep of nodes.get(id).deps) if (dep.dep_kinds.some(({ kind }) => kind === null)) queue.push(dep.pkg);
  }
  seen.delete(metadata.resolve.root);
  return metadata.packages.filter(({ id }) => seen.has(id));
}

function cratePackages() {
  const found = new Map();
  for (const target of TARGETS) {
    const run = spawnSync("cargo", ["metadata", "--locked", "--format-version", "1", "--filter-platform", target], {
      cwd: join(root, "src-tauri"),
      encoding: "utf8",
      maxBuffer: 1 << 28,
    });
    if (run.status !== 0) throw new Error(`cargo metadata failed for ${target}: ${run.stderr ?? run.error}`);
    for (const p of compiledCrates(JSON.parse(run.stdout))) found.set(p.id, p);
  }
  return [...found.values()].map((p) => ({
    name: p.name,
    version: p.version,
    license: p.license,
    url: `https://crates.io/crates/${p.name}/${p.version}`,
    dir: dirname(p.manifest_path),
  }));
}

/** The npm packages in the UI bundle, from the lockfile. */
export function npmPackages(lock = json("package-lock.json")) {
  const found = new Set();
  const queue = [...Object.keys(lock.packages[""].dependencies), ...BUNDLED_DEV];
  while (queue.length) {
    const name = queue.pop();
    if (found.has(name)) continue;
    found.add(name);
    if (!BUNDLED_DEV.includes(name)) queue.push(...Object.keys(lock.packages[`node_modules/${name}`].dependencies ?? {}));
  }
  return [...found].map((name) => {
    const { version, license } = lock.packages[`node_modules/${name}`];
    return { name, version, license, url: `https://www.npmjs.com/package/${name}/v/${version}`, dir: join(root, "node_modules", name) };
  });
}

/** The license files under `dir`: every file with such a name, and everything in a LICENSES folder. */
function licenseFiles(dir, all = false) {
  return readdirSync(dir)
    .sort(byName)
    .flatMap((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) return NOT_BUILT.test(name) ? [] : licenseFiles(path, all || /^licen[sc]es?$/i.test(name));
      return (all || LICENSE_NAME.test(name)) && !NOT_TEXT.test(name) ? [path] : [];
    });
}

/** A package's license texts: this repo's for that exact version if listed, else the files it ships. */
export function licenseTexts({ name, version, dir }, kept) {
  const names = kept[`${name}@${version}`];
  const files = names
    ? names.map((file) => join(root, "scripts/licenses/packages", file))
    : licenseFiles(dir);
  return files.map((file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n").replace(/^\uFEFF/, "").trimEnd());
}

/** The document: every package with the numbers of its texts, then each distinct text once. */
export function render(sections, kept) {
  const numbers = new Map();
  const texts = [];
  const lines = [];
  const problems = [];
  for (const [title, packages] of sections) {
    lines.push(title, "=".repeat(title.length), "");
    for (const p of packages.toSorted((a, b) => byName(a.name, b.name) || byName(a.version, b.version))) {
      const own = licenseTexts(p, kept);
      // A very short file only points at a text elsewhere.
      if (!p.license || !own.some((text) => text.length > 500)) problems.push(`${p.name}@${p.version} (${p.license}, ${p.url})`);
      const refs = own.map((text) => {
        const key = text.replace(/\s+/g, " ").trim();
        if (!numbers.has(key)) numbers.set(key, texts.push(text));
        return `[${numbers.get(key)}]`;
      });
      lines.push(`${p.name} ${p.version} | ${p.license} | ${p.url} | ${refs.join(" ")}`);
    }
    lines.push("");
  }
  if (problems.length) throw new Error(`no license text for:\n  ${problems.join("\n  ")}\nAdd one to scripts/licenses/sources.json.`);
  return [
    "Libraries built into Queue",
    "",
    "Generated by scripts/licenses.mjs from Queue's lockfiles; don't edit. It covers all of Queue's platforms, so some",
    "packages aren't in every installer. Each line gives a package, its license, where to get its source code, and the",
    "numbers of its license texts below. The separate programs that come with Queue are in THIRD_PARTY_NOTICES.md.",
    "",
    ...lines,
    ...texts.flatMap((text, i) => ["-".repeat(100), `[${i + 1}]`, "", text, ""]),
  ].join("\n");
}

function generate() {
  const kept = json("scripts/licenses/sources.json").packages;
  const crates = cratePackages();
  const unused = Object.keys(kept).filter((key) => !crates.some(({ name, version }) => key === `${name}@${version}`));
  if (unused.length) throw new Error(`scripts/licenses/sources.json lists packages Queue doesn't build in: ${unused.join(", ")}`);
  const rust = /channel = "(.+)"/.exec(read("rust-toolchain.toml"))[1];
  const std = { name: "std", version: rust, license: "MIT OR Apache-2.0", url: `https://github.com/rust-lang/rust/tree/${rust}` };
  const npm = npmPackages();
  const vite = npm.find(({ name }) => name === "vite");
  return render(
    [
      ["Rust standard library", [std]],
      ["Rust crates", crates],
      ["npm packages", npm],
    ],
    // Vite's own file also lists its build-time dependencies, none of which reach the bundle.
    { ...kept, [`std@${rust}`]: ["rust-MIT", "Apache-2.0"], [`vite@${vite.version}`]: ["vite-core"] },
  );
}

function main(args) {
  if (args[0] === "--check-dir" && args.length > 1) {
    let ok = true;
    for (const dir of args.slice(1)) {
      const problems = missingLicenses(dir);
      ok &&= problems.length === 0;
      console.log(problems.length ? `${dir}: ${problems.join("; ")}` : `licenses ok: ${dir}`);
    }
    return ok ? 0 : 1;
  }
  if (args.length > 1 || (args.length === 1 && args[0] !== "--check")) {
    console.error("usage: node scripts/licenses.mjs [--check | --check-dir <dir>...]");
    return 2;
  }
  const text = generate();
  if (args[0] === "--check") {
    if (existsSync(join(root, OUT)) && read(OUT) === text) return console.log(`${OUT} is up to date`), 0;
    console.error(`${OUT} is stale: run node scripts/licenses.mjs and commit the result`);
    return 1;
  }
  writeFileSync(join(root, OUT), text);
  console.log(`wrote ${OUT}`);
  return 0;
}

// realpath: through a symlink the paths would differ, and every check would "pass" without running.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
