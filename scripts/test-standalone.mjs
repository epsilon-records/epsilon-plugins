import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { replaceStandalone } from "../installers/replace-standalone.mjs";
import { approved, digest } from "./standalone.mjs";

const root = mkdtempSync(join(tmpdir(), "app-test-"));
const plugins = JSON.parse(readFileSync("plugins.json")).plugins;
const bytes = Buffer.from("fixture installer");
const records = plugins.map(({name, version}) => ({
  name, version, file: `${name}-${version}-standalone-macos-universal.pkg`,
  approved: true, approval: "fixture", team: "ABCDE12345", access: "public", sha256: digest(bytes)
}));
const first = records[0];
const generate = () => execFileSync(process.execPath, ["scripts/generate-plugin-pages.mjs"], {cwd: root, stdio: "pipe"});
const manifest = list => writeFileSync(join(root, "scripts/standalone.json"), JSON.stringify(list));
const page = r => readFileSync(join(root, "site", r.name.toLowerCase() + ".html"), "utf8");

try {
  for (const path of ["scripts", "plugins.json", "site", "netlify.toml"])
    cpSync(path, join(root, path), {recursive: true});
  const dir = join(root, "site/standalone");
  rmSync(dir, {recursive: true, force: true});
  manifest([]);
  generate();
  for (const r of records) assert(!page(r).includes("Download for macOS"));
  for (const patch of [{approved:false}, {access:"private"}, {approval:""}, {version:"0.0.0"},
    {team:""}, {sha256:"bad"}, {file:"https://example.org/a.pkg"}, {file:"../VST3.pkg"}])
    assert.throws(() => approved(plugins, [{...first, ...patch}]));
  assert.throws(() => approved(plugins, [first, first]));
  const verify = () => execFileSync(process.execPath, [join(process.cwd(), "installers/standalone.mjs"), "verify"],
    {cwd: root, stdio: "pipe"});
  verify();
  mkdirSync(dir);
  writeFileSync(join(dir, "Unexpected.pkg"), bytes);
  assert.throws(verify, /Unexpected.pkg/);
  rmSync(join(dir, "Unexpected.pkg"));
  manifest([first]);
  assert.throws(generate);
  writeFileSync(join(dir, first.file), "modified");
  assert.throws(generate);
  for (const r of records) writeFileSync(join(dir, r.file), bytes);
  assert.throws(generate); // unlisted packages in the public directory
  assert.throws(verify, new RegExp(records[1].file));
  const source = join(root, "private");
  mkdirSync(source);
  writeFileSync(join(source, first.file), bytes);
  if (process.platform === "darwin") {
    const command = [join(process.cwd(), "installers/standalone.mjs"), "stage", source];
    assert.throws(() => execFileSync(process.execPath, command, {cwd: root, stdio: "pipe"}), /pkgutil --check-signature/);
  }
  assert.throws(() => replaceStandalone(root, source, records), /ENOENT/);
  assert.deepEqual(readFileSync(join(dir, records[1].file)), bytes);
  replaceStandalone(root, source, [first]);
  replaceStandalone(root, source, [first]);
  generate();
  for (const r of records) writeFileSync(join(source, r.file), bytes);
  replaceStandalone(root, source, records);
  manifest(records);
  generate();
  for (const r of records) {
    assert(page(r).includes(`href="/standalone/${r.file}" download`));
    assert(page(r).includes(">Download plugin</a>"));
  }
  if (process.argv.includes("--browser")) await browserTest();
  console.log(`Standalone fixtures passed for ${records.length} products`);
} finally {
  rmSync(root, {recursive:true, force:true});
}

async function browserTest() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  const config = readFileSync(join(root, "netlify.toml"), "utf8").split('for = "/standalone/*.pkg"')[1];
  const headers = Object.fromEntries([...config.matchAll(/^    ([\w-]+) = "([^"]+)"$/gm)].map(m => m.slice(1)));
  const url = "/standalone/" + first.file;
  const server = createServer((req, res) => {
    if (req.url === url) res.writeHead(200, headers).end(readFileSync(join(root, "site/standalone", first.file)));
    else if (req.url === "/") res.writeHead(200, {"Content-Type":"text/html"}).end(page(first));
    else if (["/pages.css", "/tokens.css", "/fonts.css"].includes(req.url)) res.writeHead(200, {"Content-Type":"text/css"}).end(readFileSync("site" + req.url));
    else res.writeHead(404).end();
  });
  try {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const base = "http://127.0.0.1:" + server.address().port;
    for (const width of [375, 1440]) {
      const tab = await browser.newPage({viewport:{width,height:900}, javaScriptEnabled:false});
      await tab.goto(base);
      const link = tab.getByRole("link", {name:"Download for macOS"});
      const box = await link.boundingBox();
      assert(box && box.x >= 0 && box.x + box.width <= width);
      const response = await tab.request.get(base + url, {maxRedirects:0});
      const [download] = await Promise.all([tab.waitForEvent("download"),
        link.press("Enter")]);
      assert.equal(response.status(), 200);
      assert.equal(response.headers()["content-disposition"], "attachment");
      assert.equal(response.headers()["content-type"], "application/octet-stream");
      assert.equal(response.headers()["x-content-type-options"], "nosniff");
      assert.equal(download.url(), base + url);
      assert.equal(digest(readFileSync(await download.path())), first.sha256);
      await tab.close();
    }
  } finally {
    server.close();
    await browser.close();
  }
}
