import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

export const systems = {
  mac: ['macos-universal', 'macos.pkg', 'macOS universal'],
  win: ['windows-x64', 'windows-x64.exe', 'Windows x64'],
  linux: ['linux-x64', 'linux-x64.tar.gz', 'Linux x64']
};
const plugins = JSON.parse(readFileSync('plugins.json')).plugins;
export function inventory(version) {
  assert.match(version, /^\d{4}\.\d{2}\.\d{2}(?:\.\d+)?$/);
  const files = Object.values(systems).flatMap(([platform, suffix]) => [
    'Epsilon-Audio-Suite-' + version + '-' + suffix,
    ...plugins.map(p => p.name + '-VST3-' + platform + '.zip')
  ]);
  assert.equal(new Set(files).size, 48);
  return files.sort();
}
export const base = version => 'https://github.com/epsilon-records/epsilon-plugins/releases/download/suite-' + version + '/';

export function downloads() {
  const release = JSON.parse(readFileSync(new URL('./downloads.json', import.meta.url)));
  if (!release) return null;
  const {version, hashes} = release;
  assert.deepEqual(Object.keys(hashes).sort(), inventory(version));
  for (const hash of Object.values(hashes)) assert.match(hash, /^[a-f0-9]{64}$/);
  assert.deepEqual(release.tags, Object.fromEntries(plugins.map(p => [p.name, p.release_tag])));
  return {version, url: base(version)};
}
