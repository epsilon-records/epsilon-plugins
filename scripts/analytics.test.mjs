// Runs site/analytics.js in a stub page: it must load the beacon on every English public page only.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const read = (/** @type {string} */ path) =>
  readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const origin = "https://plugins.epsilonrecords.com";
const loader = read("analytics.js");
const pages = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const localized = pages.filter((url) => /^\/(nl|de)(\/|$)/.test(new URL(url).pathname));
const english = pages.filter((url) => !localized.includes(url));

/** The scripts the loader adds to a page opened at `href`. */
function load(/** @type {string} */ href, referrer = "") {
  /** @type {Record<string, unknown>[]} */
  const added = [];
  const document = {
    referrer,
    querySelector: () => null,
    createElement: () => ({
      /** @param {string} name @param {string} value */
      setAttribute(name, value) {
        Object.assign(this, { [name]: value });
      },
    }),
    head: { append: (/** @type {Record<string, unknown>} */ node) => added.push(node) },
  };
  const performance = { getEntriesByType: () => [{ name: href }] };
  vm.runInNewContext(loader, { window: {}, document, performance, URL, location: { href } });
  return added;
}

test("every English public page includes the loader and sends one page view", () => {
  assert.equal(english.length, 18);
  for (const url of english) {
    const { pathname } = new URL(url);
    const html = read(pathname === "/" ? "index.html" : `${pathname.slice(1)}.html`);
    assert.equal(html.split('<script src="/analytics.js" defer></script>').length, 2, url);
    const added = load(url);
    assert.equal(added.length, 1, url);
    assert.equal(added[0].src, "https://static.cloudflareinsights.com/beacon.min.js", url);
    assert.equal(load(url, `${origin}/`).length, 1, url);
    assert.equal(load(`${origin}/`, url).length, 1, url);
  }
});

test("everything else stays uncounted", () => {
  const blocked = [
    ...localized,
    ...english.flatMap((url) => [`${url}?utm_source=x`, `${url}#x`]),
    `${origin}/nope`,
    `${origin}/monolith/`,
    "http://plugins.epsilonrecords.com/monolith",
    "http://localhost:3000/monolith",
    "https://deploy-preview-1--example.netlify.app/monolith",
  ];
  for (const url of blocked) assert.equal(load(url).length, 0, url);
  assert.equal(load(`${origin}/monolith`, "https://example.com/search").length, 0);
});
