// Run only after authorized publication. Require the exact approved checksum file.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { inventory, base } from './downloads.mjs';

const [, , version, checksumFile] = process.argv;
const expected = inventory(version);
const approved = readFileSync(checksumFile, 'utf8');
const hashes = {};
for (const line of approved.trimEnd().split('\n')) {
  const [, digest, name] = line.match(/^([0-9a-f]{64})  (\S+)$/) ?? [];
  assert(expected.includes(name) && !hashes[name], line);
  hashes[name] = digest;
}
assert.deepEqual(Object.keys(hashes).sort(), expected);
async function get(name) {
  const response = await fetch(base(version) + name, {signal: AbortSignal.timeout(120000)});
  assert.equal(response.status, 200, name);
  return response;
}
assert.equal(await (await get('SHA256SUMS.txt')).text(), approved);
for (const name of expected) {
  const hash = createHash('sha256');
  const response = await get(name);
  for await (const chunk of response.body) hash.update(chunk);
  assert.equal(hash.digest('hex'), hashes[name], name);
}
const tags = Object.fromEntries(JSON.parse(readFileSync('plugins.json')).plugins.map(p => [p.name, p.release_tag]));
writeFileSync('scripts/downloads.json', JSON.stringify({version, tags, hashes}, null, 2) + '\n');
