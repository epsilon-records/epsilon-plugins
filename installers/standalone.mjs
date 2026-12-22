// Run from the repository root on macOS. Never sign, submit, install or publish.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, constants, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { approved, digest } from "../scripts/standalone.mjs";

const run = (tool, ...args) => execFileSync(tool, args, { encoding: "utf8" }).trim();
const plugins = JSON.parse(readFileSync("plugins.json")).plugins;
const [mode, input, team, output] = process.argv.slice(2);

function checkApp(path, product, team) {
  assert.match(team, /^[A-Z0-9]{10}$/);
  const plist = key => run("plutil", "-extract", key, "raw", "-o", "-", path + "/Contents/Info.plist");
  assert.equal(plist("CFBundleShortVersionString"), product.version);
  assert.equal(plist("CFBundlePackageType"), "APPL");
  const exe = plist("CFBundleExecutable");
  assert.match(exe, /^[A-Za-z0-9_-]+$/);
  run("lipo", path + "/Contents/MacOS/" + exe, "-verify_arch", "arm64", "x86_64");
  run("codesign", "--verify", "--deep", "--strict", "--all-architectures",
    "-R", `anchor apple generic and certificate leaf[subject.OU] = "${team}" and certificate leaf[field.1.2.840.113635.100.6.1.13] exists`, path);
}

function checkPackage(path, r, work) {
  assert.equal(digest(readFileSync(path)), r.sha256);
  const signature = run("pkgutil", "--check-signature", path);
  assert(signature.split("\n").some(line => /^\s*1\. Developer ID Installer: /.test(line) && line.trim().endsWith(`(${r.team})`)));
  run("xcrun", "stapler", "validate", path);
  run("spctl", "--assess", "--type", "install", path);
  const dir = join(work, r.name);
  run("pkgutil", "--expand-full", path, dir);
  const attr = key => run("xmllint", "--xpath", `string(/pkg-info/@${key})`, dir + "/PackageInfo");
  assert.equal(attr("install-location"), "/Applications");
  assert.equal(attr("version"), r.version);
  assert.deepEqual(readdirSync(dir + "/Payload"), [r.name + ".app"]);
  checkApp(dir + "/Payload/" + r.name + ".app", r, r.team);
}

if (mode === "build") {
  const product = plugins.find(p => resolve(input).endsWith("/" + p.name + ".app"));
  assert(product && output && process.platform === "darwin");
  checkApp(resolve(input), product, team);
  run("pkgbuild", "--component", resolve(input), "--install-location", "/Applications",
    "--version", product.version, resolve(output));
} else {
  assert(["stage", "verify"].includes(mode));
  const records = approved(plugins, JSON.parse(readFileSync("scripts/standalone.json")));
  const work = mkdtempSync(join(tmpdir(), "standalone-"));
  try {
    for (const r of records.values()) {
      assert.equal(process.platform, "darwin");
      const path = resolve(mode === "stage" ? input : "site/standalone", r.file);
      const copy = join(work, r.file);
      copyFileSync(path, copy, constants.COPYFILE_EXCL);
      checkPackage(copy, r, work);
    }
    if (mode === "stage" && records.size) {
      mkdirSync("site/standalone");
      for (const r of records.values())
        copyFileSync(join(work, r.file), join("site/standalone", r.file), constants.COPYFILE_EXCL);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
