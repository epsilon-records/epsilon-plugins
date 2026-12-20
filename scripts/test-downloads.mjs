import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { base, inventory, systems } from './downloads.mjs';

const cwd = mkdtempSync(join(tmpdir(), 'suite-test-'));
try {
  for (const path of ['scripts', 'plugins.json', 'site', 'netlify.toml']) {
    cpSync(path, join(cwd, path), {recursive: true});
  }
  function generate(value, valid = true) {
    writeFileSync(join(cwd, 'scripts/downloads.json'), JSON.stringify(value));
    const result = spawnSync(process.execPath, ['scripts/generate-plugin-pages.mjs'], {cwd, encoding: 'utf8'});
    assert.equal(result.status === 0, valid, result.stderr);
    return readFileSync(join(cwd, 'site/index.html'), 'utf8');
  }
  const fallback = generate(null);
  assert(!fallback.includes('/releases/download/suite-'));
  const version = '2000.01.01';
  const tags = Object.fromEntries(JSON.parse(readFileSync('plugins.json')).plugins.map(p => [p.name, p.release_tag]));
  const hashes = Object.fromEntries(inventory(version).map(name => [name, 'a'.repeat(64)]));
  const html = generate({version, tags, hashes});
  for (const [id, [platform, suffix]] of Object.entries(systems)) {
    const link = file => `data-system="${id}" href="${base(version)}${file}"`;
    assert.equal(html.split(link(`Epsilon-Audio-Suite-${version}-${suffix}`)).length, 3);
    for (const name of Object.keys(tags)) {
      const card = html.split(`id="${name.toLowerCase()}"`)[1].split('</article>')[0];
      assert(card.includes(link(name + '-VST3-' + platform + '.zip')), name);
    }
  }
  assert.equal(generate(null), fallback);
  generate({version, tags: {}, hashes}, false);
  delete hashes[Object.keys(hashes)[0]];
  generate({version, tags, hashes}, false);
  console.log('Verified static suite links, 45 card links, rollback, missing assets and stale releases.');
} finally {
  rmSync(cwd, {recursive: true, force: true});
}
