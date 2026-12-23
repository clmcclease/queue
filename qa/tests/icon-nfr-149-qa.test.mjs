// Independent QA: #149, PRD §7 NFR, D-036/D-045. No production assets are rewritten.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import test from "node:test";
import { JSDOM } from "jsdom";

const root = new URL("../../", import.meta.url);
const icons = new URL("src-tauri/icons/", root);
const read = (name) => readFileSync(new URL(name, icons));
const sizes = {
  "32x32.png": 32, "128x128.png": 128, "128x128@2x.png": 256,
  "icon.png": 512, "StoreLogo.png": 50,
  ...Object.fromEntries([30, 44, 71, 89, 107, 142, 150, 284, 310].map(
    (size) => [`Square${size}x${size}Logo.png`, size])),
};

// The CLI serializes ICNS records from a map: order is unspecified and has no
// effect on the rendered icon. Compare each representation by its type.
function icnsRecords(data) {
  const records = new Map();
  for (let at = 8; at < data.length;) {
    const length = data.readUInt32BE(at + 4);
    assert.ok(length >= 8 && at + length <= data.length);
    records.set(data.toString("ascii", at, at + 4), data.subarray(at + 8, at + length));
    at += length;
  }
  return records;
}

// Decode the generated non-interlaced RGBA PNGs, including every PNG filter, so
// truncated data or a blank/opaque replacement cannot pass on its header alone.
function png(data, size) {
  assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  const compressed = [];
  let end = false;
  for (let offset = 8; offset < data.length;) {
    const length = data.readUInt32BE(offset);
    const type = data.toString("ascii", offset + 4, offset + 8);
    assert.ok(offset + 12 + length <= data.length, "chunk fits");
    const body = data.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      assert.equal(body.readUInt32BE(0), size);
      assert.equal(body.readUInt32BE(4), size);
      assert.deepEqual([...body.subarray(8)], [8, 6, 0, 0, 0]);
    }
    if (type === "IDAT") compressed.push(body);
    offset += 12 + length;
    if (type === "IEND") { assert.equal(offset, data.length); end = true; }
  }
  assert.ok(end, "IEND present");
  const raw = inflateSync(Buffer.concat(compressed));
  const stride = size * 4;
  assert.equal(raw.length, size * (stride + 1));
  const pixels = Buffer.alloc(size * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const distances = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
    return [a, b, c][distances.indexOf(Math.min(...distances))];
  };
  for (let y = 0; y < size; y++) {
    const filter = raw[y * (stride + 1)];
    assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x;
      const a = x >= 4 ? pixels[i - 4] : 0;
      const b = y ? pixels[i - stride] : 0;
      const c = y && x >= 4 ? pixels[i - stride - 4] : 0;
      pixels[i] = raw[y * (stride + 1) + x + 1]
        + [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter];
    }
  }
  assert.equal(pixels[3], 0, "transparent corner");
  assert.equal(pixels[((size >> 1) * size + (size >> 1)) * 4 + 3], 255, "opaque artwork centre");
  assert.ok(pixels.some((value, i) => i % 4 === 3 && value > 0 && value < 255), "antialiased edges");
}

test("#149: square SVG master is self-contained vector artwork", () => {
  const dom = new JSDOM(read("icon.svg").toString(), { contentType: "image/svg+xml" });
  try {
    const svg = dom.window.document.documentElement;
    assert.equal(svg.localName, "svg");
    assert.equal(svg.getAttribute("viewBox"), "0 0 1024 1024");
    assert.equal(svg.getAttribute("width"), "1024");
    assert.equal(svg.getAttribute("height"), "1024");
    assert.equal(svg.querySelectorAll("script, image, foreignObject, text, use").length, 0);
    assert.ok(svg.querySelectorAll("path").length > 0);
    for (const element of svg.querySelectorAll("*")) for (const attr of element.attributes) {
      assert.ok(!/^on|href$/i.test(attr.name) && !/url\(/i.test(attr.value), "no external references or active content");
    }
  } finally { dom.window.close(); }
});

test("#149: every desktop PNG decodes at its required size with transparency", () => {
  for (const [name, size] of Object.entries(sizes)) png(read(name), size);
});

test("#149: Windows ICO contains valid small through high-DPI PNG frames", () => {
  const data = read("icon.ico");
  assert.equal(data.readUInt16LE(0), 0);
  assert.equal(data.readUInt16LE(2), 1);
  const count = data.readUInt16LE(4);
  const frames = [];
  let next = 6 + count * 16;
  for (let i = 0; i < count; i++) {
    const at = 6 + i * 16;
    const size = data[at] || 256;
    assert.equal(data[at + 1] || 256, size);
    assert.equal(data.readUInt16LE(at + 6), 32);
    const length = data.readUInt32LE(at + 8);
    const offset = data.readUInt32LE(at + 12);
    assert.equal(offset, next, "contiguous non-overlapping frames");
    assert.ok(offset + length <= data.length);
    png(data.subarray(offset, offset + length), size);
    next += length;
    frames.push(size);
  }
  assert.equal(next, data.length);
  assert.ok(frames.includes(16), "small Windows icon");
  assert.ok(frames.includes(32), "normal Windows icon");
  assert.ok(frames.includes(256), "high-DPI Windows icon");
});

test("#149: macOS ICNS has bounded records and Retina PNG representations", () => {
  const data = read("icon.icns");
  assert.equal(data.toString("ascii", 0, 4), "icns");
  assert.equal(data.readUInt32BE(4), data.length);
  const types = new Set();
  for (let at = 8; at < data.length;) {
    const type = data.toString("ascii", at, at + 4);
    const length = data.readUInt32BE(at + 4);
    assert.ok(length >= 8 && at + length <= data.length);
    assert.ok(!types.has(type), "no duplicate record");
    types.add(type);
    const size = { ic07: 128, ic08: 256, ic09: 512, ic10: 1024, ic11: 32, ic12: 64, ic13: 256, ic14: 512 }[type];
    if (size) png(data.subarray(at + 8, at + length), size);
    at += length;
  }
  for (const type of ["ic07", "ic08", "ic09", "ic10"]) assert.ok(types.has(type), type);
});

test("#149: Tauri references desktop assets and no mobile output is checked in", () => {
  const config = JSON.parse(readFileSync(new URL("src-tauri/tauri.conf.json", root)));
  for (const path of config.bundle.icon) assert.ok(readFileSync(new URL(`src-tauri/${path}`, root)).length > 0);
  assert.deepEqual(readdirSync(icons).sort(), [...Object.keys(sizes), "icon.svg", "icon.icns", "icon.ico"].sort());
});

test("#149: pinned Tauri CLI regenerates every desktop asset from the master", (t) => {
  const output = mkdtempSync(join(tmpdir(), "queue-icon-149-"));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  const run = spawnSync(process.execPath, [
    fileURLToPath(new URL("node_modules/@tauri-apps/cli/tauri.js", root)),
    "icon", fileURLToPath(new URL("icon.svg", icons)), "--output", output,
  ], { encoding: "utf8", timeout: 20000 });
  assert.equal(run.status, 0, `${run.error ?? ""}\n${run.stderr}`);
  for (const name of [...Object.keys(sizes), "icon.icns", "icon.ico"]) {
    const actual = readFileSync(join(output, name));
    const expected = read(name);
    if (name === "icon.icns") {
      const a = icnsRecords(actual), b = icnsRecords(expected);
      assert.deepEqual([...a.keys()].sort(), [...b.keys()].sort());
      for (const [type, body] of a) assert.ok(body.equals(b.get(type)), `ICNS ${type} must match the master`);
    } else {
      assert.ok(actual.equals(expected), `${name} must come from the current master`);
    }
  }
});
