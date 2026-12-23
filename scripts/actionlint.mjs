// Runs actionlint on the workflows. It is a Go program with no official npm package, so this uses
// the one on PATH, or downloads the pinned release once and checks its SHA-256.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const version = "1.7.12";
const checksums = {
  "linux-x64": ["linux_amd64", "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8"],
  "linux-arm64": [
    "linux_arm64",
    "325e971b6ba9bfa504672e29be93c24981eeb1c07576d730e9f7c8805afff0c6",
  ],
  "darwin-x64": [
    "darwin_amd64",
    "5b44c3bc2255115c9b69e30efc0fecdf498fdb63c5d58e17084fd5f16324c644",
  ],
  "darwin-arm64": [
    "darwin_arm64",
    "aba9ced2dee8d27fecca3dc7feb1a7f9a52caefa1eb46f3271ea66b6e0e6953f",
  ],
};
const root = fileURLToPath(new URL("..", import.meta.url));

async function install() {
  const dir = join(root, "node_modules", ".cache", "actionlint-" + version);
  const binary = join(dir, "actionlint");
  if (existsSync(binary)) return binary;
  const build = checksums[`${process.platform}-${process.arch}`];
  if (!build) throw new Error(`Install actionlint ${version} by hand on this platform`);
  const [name, expected] = build;
  const url = `https://github.com/rhysd/actionlint/releases/download/v${version}/actionlint_${version}_${name}.tar.gz`;
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const archive = Buffer.from(await response.arrayBuffer());
  const actual = createHash("sha256").update(archive).digest("hex");
  if (actual !== expected) throw new Error(`${url}: checksum mismatch (${actual})`);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "actionlint.tar.gz");
  writeFileSync(file, archive);
  execFileSync("tar", ["-xzf", file, "-C", dir, "actionlint"]);
  rmSync(file);
  return binary;
}

const onPath = spawnSync("actionlint", ["-version"], { encoding: "utf8" });
const binary = onPath.stdout?.startsWith(version) ? "actionlint" : await install();
const result = spawnSync(binary, ["-color"], { cwd: root, stdio: "inherit" });
if (result.error) throw result.error;
if (result.status === 0) console.log("actionlint ok");
process.exitCode = result.status ?? 1;
