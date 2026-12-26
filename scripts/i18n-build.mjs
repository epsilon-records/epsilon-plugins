// Generates the Dutch and German pages from the English pages and the message catalogs, and keeps
// the English pages' language metadata, the sitemap and the localized Netlify redirects in sync.
// No dependencies. Run from the repo root after generate-plugin-pages.mjs:
//   node scripts/generate-plugin-pages.mjs && node scripts/i18n-build.mjs
// generate-plugin-pages.mjs calls this script itself, so one generator run produces every page.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  LOCALES,
  DEFAULT_LOCALE,
  SITE_ORIGIN,
  localizePath,
  isLocalizablePath,
} from "../site/i18n.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "site");
const today = new Date().toISOString().slice(0, 10);
const OG_LOCALE = { en: "en_US", nl: "nl_NL", de: "de_DE" };

const catalogs = {};
for (const locale of LOCALES) {
  catalogs[locale] = JSON.parse(readFileSync(join(site, "i18n", `${locale}.json`), "utf8"));
}

// Every top-level page except the 404. English is unprefixed; plugin pages are site/<name>.html
// served at /<name>.
const pageFiles = readdirSync(site)
  .filter((f) => f.endsWith(".html") && f !== "404.html")
  .sort();
const urlPathFor = (file) => (file === "index.html" ? "/" : "/" + file.replace(/\.html$/, ""));

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
const escText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => escText(s).replace(/"/g, "&quot;");

function localizeInternalHref(value, locale) {
  if (!value.startsWith("/") || value.startsWith("//")) return value;
  const hashAt = value.indexOf("#");
  const queryAt = value.indexOf("?");
  let cut = value.length;
  if (hashAt >= 0) cut = Math.min(cut, hashAt);
  if (queryAt >= 0) cut = Math.min(cut, queryAt);
  const pathname = value.slice(0, cut) || "/";
  const rest = value.slice(cut);
  return localizePath(pathname, locale) + rest;
}

function localizeUrl(value, locale) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return value;
  }
  if (url.origin !== SITE_ORIGIN) return value;
  return url.origin + localizePath(url.pathname, locale) + url.search + url.hash;
}

// Add inLanguage to the schema.org types where it belongs, for every locale.
function ensureInLanguage(value, locale) {
  if (Array.isArray(value)) return value.map((v) => ensureInLanguage(v, locale));
  if (!value || typeof value !== "object") return value;
  const out = {};
  for (const [key, raw] of Object.entries(value)) out[key] = ensureInLanguage(raw, locale);
  const types = Array.isArray(out["@type"]) ? out["@type"] : [out["@type"]];
  if (
    types.some((t) => ["WebSite", "SoftwareApplication", "Article", "WebPage"].includes(t)) &&
    !out.inLanguage
  ) {
    out.inLanguage = locale;
  }
  return out;
}

function localizeLd(value, locale, catalog) {
  if (Array.isArray(value)) return value.map((v) => localizeLd(v, locale, catalog));
  if (!value || typeof value !== "object") return value;
  const out = {};
  for (const [key, raw] of Object.entries(value)) {
    if (key === "inLanguage") out[key] = locale;
    else if (typeof raw === "string") {
      if (key === "url" || key === "item") out[key] = localizeUrl(raw, locale);
      else out[key] = catalog.translations[raw] ?? raw;
    } else out[key] = localizeLd(raw, locale, catalog);
  }
  return ensureInLanguage(out, locale);
}

function rewriteJsonLd(html, locale, catalog, translate) {
  return html.replace(
    /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,
    (full, open, data, close) => {
      let parsed;
      try {
        parsed = JSON.parse(data);
      } catch {
        return full;
      }
      if (translate) parsed = localizeLd(parsed, locale, catalog);
      parsed = ensureInLanguage(parsed, locale);
      return open + JSON.stringify(parsed, null, 2) + close;
    },
  );
}

function translateTagAttr(tag, name, locale, catalog) {
  return tag.replace(new RegExp(`(\\b${name}\\s*=\\s*")([^"]*)(")`, "gi"), (full, a, raw, c) => {
    const key = decode(raw);
    const translated = catalog.translations[key];
    return translated === undefined ? full : a + escAttr(translated) + c;
  });
}

function translateHtmlBody(html, locale, catalog) {
  if (locale === DEFAULT_LOCALE) return html;
  const translations = catalog.translations;
  let out = rewriteJsonLd(html, locale, catalog, true);
  const parts = [];
  let skip = null;
  for (const token of out.matchAll(/<[^>]*>|[^<]+/g)) {
    const t = token[0];
    if (t.startsWith("<")) {
      const tagName = /^<\s*(\/?)\s*([a-zA-Z0-9-]+)/.exec(t);
      const closing = tagName?.[1] === "/";
      const name = tagName?.[2]?.toLowerCase();
      if (!closing && name) skip = ["script", "style", "svg"].includes(name) ? name : null;
      else if (closing && name === skip) skip = null;
      if (!skip || closing) {
        let tag = t;
        if (tag.startsWith("<") && !tag.startsWith("</") && !tag.startsWith("<!")) {
          for (const attr of ["content", "aria-label", "alt", "placeholder", "title"]) {
            tag = translateTagAttr(tag, attr, locale, catalog);
          }
          tag = tag.replace(
            /(\bhref=")([^"]*)(")/g,
            (full, a, href, c) => a + localizeInternalHref(href, locale) + c,
          );
        }
        parts.push(tag);
      } else {
        parts.push(t);
      }
      continue;
    }
    if (skip) {
      parts.push(t);
      continue;
    }
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
    const rawKey = m?.[2] ?? "";
    const translated = translations[rawKey] ?? translations[decode(rawKey)];
    parts.push(translated === undefined ? t : m[1] + escText(translated) + m[3]);
  }
  return parts.join("");
}

// A block marked data-i18n-block is one unit of copy. Until the catalog has every string in it, the
// localized page keeps the whole block in English and says so with lang="en", so a screen reader
// never reads a half-translated block in the wrong voice. In preview the gap is also visible.
const showGaps = JSON.parse(
  readFileSync(join(root, "scripts", "paid-plugin.json"), "utf8"),
).preview;
function translatePage(html, locale, catalog) {
  const blocks = [];
  const marked = html.replace(/<section\b[^>]*\bdata-i18n-block\b[\s\S]*?<\/section>/g, (block) => {
    const complete = [...block.matchAll(/>([^<]+)</g)]
      .map((m) => decode(m[1]).trim())
      .every((s) => !/[A-Za-z]/.test(s) || catalog.translations[s] !== undefined);
    if (complete) return block;
    const note = `\n      <p class="placeholder">Needs translation: ${locale}</p>`;
    blocks.push(
      block
        .replace(" data-i18n-block", ' data-i18n-block="untranslated" lang="en"')
        .replace(/<section[^>]*>/, (open) => (showGaps ? open + note : open)),
    );
    return `<!--i18n-block-${blocks.length - 1}-->`;
  });
  return translateHtmlBody(marked, locale, catalog).replace(
    /<!--i18n-block-(\d+)-->/g,
    (_, i) => blocks[Number(i)],
  );
}

function stripInjected(html) {
  return html
    .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?/g, "")
    .replace(/<meta property="og:locale(?::alternate)?" content="[^"]+">\n?/g, "")
    .replace(/<script src="\/i18n\.js" type="module"><\/script>\n?/g, "")
    .replace(/<link rel="stylesheet" href="\/i18n\.css">\n?/g, "")
    .replace(/[ \t]*<div class="lang-switch" data-lang-switch><\/div>\n?/g, "");
}

function inject(html, locale, catalog, urlPath, translate) {
  let out = stripInjected(html);
  const localizedPath = localizePath(urlPath, locale);
  const href = SITE_ORIGIN + localizedPath;
  const englishPath = localizePath(urlPath, DEFAULT_LOCALE);
  const indexable = !/<meta name="robots" content="noindex">/.test(out);

  out = out.replace(/<html lang="[^"]*"/, `<html lang="${locale}"`);
  out = out.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${href}">`);
  out = out.replace(/(<meta property="og:url" content=")[^"]+(">)/, `$1${href}$2`);

  if (indexable && isLocalizablePath(urlPath)) {
    const alternates = LOCALES.map((loc) => {
      const p = localizePath(urlPath, loc);
      return `<link rel="alternate" hreflang="${loc}" href="${SITE_ORIGIN}${p}">`;
    });
    alternates.push(
      `<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${englishPath}">`,
    );
    out = out.replace(/(<link rel="canonical" href="[^"]+">\n?)/, `$1${alternates.join("\n")}\n`);
    const og = [`<meta property="og:locale" content="${OG_LOCALE[locale]}">`];
    for (const other of LOCALES) {
      if (other !== locale)
        og.push(`<meta property="og:locale:alternate" content="${OG_LOCALE[other]}">`);
    }
    out = out.replace(/(<meta property="og:type" content="[^"]+">\n?)/, `$1${og.join("\n")}\n`);
  }

  out = rewriteJsonLd(out, locale, catalog, translate);
  if (!out.includes('<script src="/i18n.js" type="module"></script>')) {
    if (out.includes('<script src="/analytics.js" defer></script>')) {
      out = out.replace(
        '<script src="/analytics.js" defer></script>',
        '<script src="/i18n.js" type="module"></script>\n<script src="/analytics.js" defer></script>',
      );
    } else {
      out = out.replace("</head>", '<script src="/i18n.js" type="module"></script>\n</head>');
    }
  }
  if (!out.includes('<link rel="stylesheet" href="/i18n.css">')) {
    out = out.replace("</head>", '<link rel="stylesheet" href="/i18n.css">\n</head>');
  }
  if (!out.includes("data-lang-switch")) {
    const nav = /^([ \t]*)(<a class="btn btn-primary btn-sm" href="[^"]*">Download<\/a>)$/m;
    const match = nav.exec(out);
    if (match) {
      out = out.replace(
        match[0],
        `${match[1]}<div class="lang-switch" data-lang-switch></div>\n${match[0]}`,
      );
    }
  }
  return out;
}

// 1. English source pages: language metadata, selector and i18n client.
const sourceHtml = new Map();
for (const file of pageFiles) {
  const filePath = join(site, file);
  const urlPath = urlPathFor(file);
  if (!isLocalizablePath(urlPath)) continue;
  const raw = readFileSync(filePath, "utf8");
  const updated = inject(raw, DEFAULT_LOCALE, catalogs[DEFAULT_LOCALE], urlPath, false);
  writeFileSync(filePath, updated);
  sourceHtml.set(file, updated);
}

// 2. Localized pages.
let generated = 0;
for (const locale of LOCALES) {
  if (locale === DEFAULT_LOCALE) continue;
  const catalog = catalogs[locale];
  for (const file of pageFiles) {
    const urlPath = urlPathFor(file);
    if (!isLocalizablePath(urlPath)) continue;
    const english = sourceHtml.get(file) ?? readFileSync(join(site, file), "utf8");
    let localized = translatePage(english, locale, catalog);
    localized = inject(localized, locale, catalog, urlPath, false);
    const dest = join(site, locale, file);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, localized);
    generated++;
  }
}

// 3. Sitemap: English plus every localized page.
const entries = [];
for (const locale of LOCALES) {
  for (const file of pageFiles) {
    const urlPath = urlPathFor(file);
    if (!isLocalizablePath(urlPath)) continue;
    entries.push({ loc: localizePath(urlPath, locale), locale });
  }
}
entries.sort((a, b) => a.locale.localeCompare(b.locale) || a.loc.localeCompare(b.loc));
writeFileSync(
  join(site, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.map(({ loc }) => `  <url><loc>${SITE_ORIGIN}${loc}</loc></url>`).join("\n") +
    `\n</urlset>\n`,
);

// 4. Localized Netlify redirects, mirroring the English /install, /made and /<plugin> rules.
function between(file, start, end, body) {
  const t = readFileSync(file, "utf8");
  const a = t.indexOf(start);
  const b = t.indexOf(end);
  if (a < 0 || b < a) throw new Error(`${file}: markers not found`);
  writeFileSync(file, t.slice(0, a + start.length) + "\n" + body + t.slice(b));
}
const redirects = [];
for (const locale of LOCALES) {
  if (locale === DEFAULT_LOCALE) continue;
  for (const file of pageFiles) {
    const urlPath = urlPathFor(file);
    if (!isLocalizablePath(urlPath)) continue;
    const to = "/" + locale + (file === "index.html" ? "/index.html" : "/" + file);
    redirects.push(
      `\n[[redirects]]\n  from = "/${locale}${urlPath === "/" ? "" : urlPath}"\n  to = "${to}"\n  status = 200\n`,
    );
  }
}
between("netlify.toml", "# generated:i18n", "# /generated:i18n", redirects.join(""));

// 5. Report untranslated sentence-like strings so the catalogs can be completed.
function extractStrings(html) {
  const set = new Set();
  const clean = html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<svg[\s\S]*?<\/svg>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  for (const m of clean.matchAll(/>([^<]+)</g)) {
    const t = decode(m[1]).trim();
    if (t && /[A-Za-z]/.test(t)) set.add(t);
  }
  for (const m of clean.matchAll(/\b(?:aria-label|alt|placeholder|title|content)="([^"]+)"/g)) {
    const t = decode(m[1]).trim();
    if (t && /[A-Za-z]/.test(t)) set.add(t);
  }
  for (const m of html.matchAll(/<title>([^<]+)<\/title>/g)) set.add(decode(m[1]).trim());
  return set;
}
const missing = new Set();
for (const file of pageFiles) {
  const urlPath = urlPathFor(file);
  if (!isLocalizablePath(urlPath)) continue;
  for (const key of extractStrings(
    sourceHtml.get(file) ?? readFileSync(join(site, file), "utf8"),
  )) {
    if (!/[A-Za-z]{3}/.test(key)) continue;
    if (key.length < 18 && !/\s/.test(key)) continue;
    for (const locale of LOCALES) {
      if (locale === DEFAULT_LOCALE) continue;
      if (catalogs[locale].translations[key] === undefined) missing.add(`${locale}: ${key}`);
    }
  }
}
if (missing.size) {
  console.warn(`untranslated strings (falling back to English): ${missing.size}`);
  for (const line of [...missing].sort()) console.warn("  " + line);
}
void today;
void existsSync;
console.log(`i18n build ok: ${generated} localized pages, ${entries.length} sitemap urls`);
