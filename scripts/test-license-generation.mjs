import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

const index = readFileSync("site/index.html", "utf8");
const plugins = JSON.parse(readFileSync("plugins.json", "utf8")).plugins;

test("the Slate example matches the catalogue release and licence", () => {
  const blocks = readFileSync("SPEC.md", "utf8").matchAll(/```json\n([\s\S]*?)\n```/g);
  const slate = Array.from(blocks, m => m[1]).find(s => s.includes('"name": "Slate"'));
  assert.ok(slate);
  assert.deepEqual(JSON.parse(slate), plugins.find(p => p.name === "Slate"));
});

test("a stale licence URL cannot mask a missing preset counter", t => {
  const cwd = mkdtempSync(join(tmpdir(), "catalogue-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of ["site", "plugins.json", "netlify.toml", "scripts/catalogue-display.json"]) {
    cpSync(path, join(cwd, path), { recursive: true });
  }
  const home = join(cwd, "site/index.html");
  const generate = source => {
    writeFileSync(home, source);
    return spawnSync(process.execPath, [resolve("scripts/generate-plugin-pages.mjs")], { cwd, encoding: "utf8" });
  };
  const stale = index.replace(/"license": "[^"]+"/, '"license": "https://example.invalid/LICENSE"');
  assert.notEqual(stale, index);
  const missing = generate(stale.replace('id="preset-total"', 'id="missing"'));
  assert.match(missing.stderr, /preset-total not found/);
  assert.notEqual(missing.status, 0);
  for (const source of [stale, stale.replace(/id="preset-total">\d+/, 'id="preset-total">0'), index]) {
    const result = generate(source);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(home, "utf8"), index);
  }
});
