import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";

export const digest = bytes => createHash("sha256").update(bytes).digest("hex");

export function approved(plugins, records) {
  assert(Array.isArray(records));
  const files = new Map();
  for (const r of records) {
    const product = plugins.find(p => p.name === r.name);
    assert(product && product.version === r.version && !files.has(r.name), "Unknown, stale or duplicate app");
    assert.match(r.name, /^[A-Za-z]+$/);
    assert.match(r.version, /^\d+\.\d+\.\d+$/);
    assert.equal(r.access, "public");
    assert.equal(r.approved, true);
    assert.match(r.approval, /^\S+$/);
    assert.match(r.team, /^[A-Z0-9]{10}$/);
    assert.match(r.sha256, /^[a-f0-9]{64}$/);
    const file = `${r.name}-${r.version}-standalone-macos-universal.pkg`;
    assert.equal(r.file, file);
    files.set(r.name, r);
  }
  return files;
}

export function standaloneDownloads(plugins) {
  const files = approved(plugins, JSON.parse(readFileSync("scripts/standalone.json")));
  const dir = "site/standalone";
  const stat = lstatSync(dir, { throwIfNoEntry: false });
  if (stat) assert(stat.isDirectory());
  assert.deepEqual(stat ? readdirSync(dir).sort() : [], [...files.values()].map(r => r.file).sort());
  for (const r of files.values()) {
    const path = `${dir}/${r.file}`;
    const info = lstatSync(path);
    assert(info.isFile() && info.size > 0);
    assert.equal(digest(readFileSync(path)), r.sha256);
  }
  return files;
}
