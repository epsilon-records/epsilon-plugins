import assert from "node:assert/strict";
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

// Only called after native checks on every private copy. Keep both sets
// outside the publish root until the replacement is complete.
export function replaceStandalone(root, source, records) {
  const target = join(root, "site/standalone");
  const current = lstatSync(target, {throwIfNoEntry: false});
  if (current) {
    assert(current.isDirectory());
    for (const entry of readdirSync(target, {withFileTypes: true})) {
      assert(entry.isFile() && /^[A-Za-z]+-\d+\.\d+\.\d+-standalone-macos-universal\.pkg$/.test(entry.name),
        `Unexpected public entry: ${entry.name}`);
    }
  }
  const work = mkdtempSync(join(root, ".standalone-"));
  const old = join(work, "previous");
  const next = join(work, "next");
  try {
    mkdirSync(next);
    for (const {file} of records.values())
      copyFileSync(join(source, file), join(next, file));
    if (current) renameSync(target, old);
    try {
      renameSync(next, target);
    } catch (error) {
      if (current) renameSync(old, target);
      throw error;
    }
    if (current) rmSync(old, {recursive: true});
  } finally {
    // Preserve the backup if rollback itself failed.
    if (!existsSync(old)) rmSync(work, {recursive: true, force: true});
  }
}
