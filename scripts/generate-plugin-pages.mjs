// Generates one static page per plugin (site/<name>.html) from plugins.json.
// No dependencies. Run from the repo root: node scripts/generate-plugin-pages.mjs
// It also rewrites site/sitemap.xml and site/llms.txt, and the per-plugin rewrites in
// netlify.toml between its "generated:plugins" marker lines. It also writes the plugin catalogue and
// install steps into site/index.html between its "generated:catalogue" and "generated:install" markers,
// from plugins.json plus the presentation data in scripts/catalogue-display.json, so the no-JS page
// and the pages cannot drift. The inline script in index.html only enhances that markup.
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("plugins.json", "utf8"));
const display = JSON.parse(readFileSync("scripts/catalogue-display.json", "utf8"));
const SITE = "https://plugins.epsilonrecords.com";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
import { downloads, systems } from "./downloads.mjs";
const release = downloads();
function links(name = "") {
  const options = Object.entries(systems).map(([id, [, , label]]) =>
    `<option value="${id}">${label}</option>`).join("");
  const buttons = Object.entries(systems).map(([id, [platform, suffix, label]]) => {
    const file = name ? `${name}-VST3-${platform}.zip` : `Epsilon-Audio-Suite-${release.version}-${suffix}`;
    const text = name ? "VST3 ZIP" : "Download all 15 VST3s";
    return `<a class="btn primary" data-system="${id}" href="${release.url}${file}" aria-label="${text} · ${label}${name ? " · " + name : ""}">${text} · ${label}</a>`;
  }).join("\n");
  return `<div class="downloads">${name ? "" : '<span class="platform-note" hidden>Choose the computer you make music on.</span>'}<select hidden aria-label="Platform for all downloads · ${name || "suite"}"><option value="">All platforms</option>${options}</select>${buttons}</div>`;
}
const hero = release ? links() : '<a class="btn btn-primary btn-lg" href="#download">Download the plugins</a>';
const suite = release ? `<h3>Install all 15 VST3s</h3>
        <p>Choose your computer’s platform. Open the macOS package or Windows installer with administrator access. On Linux, unpack the archive and run <code>./install.sh</code> as your user.</p>
        ${links()}
        <p>For other formats, choose Customize on macOS, Full or Custom on Windows, or run <code>./install.sh --all-formats</code> on Linux.</p>
        <p class="meta">Suite ${release.version} · <a href="${release.url}SHA256SUMS.txt">SHA-256 checksums for all downloads</a></p>`
  : '<h3>Individual downloads</h3><p>Choose a plugin on <a href="#plugins">its card</a> and select the ZIP for your computer on the release page.</p>';
between("site/index.html", "<!-- generated:hero -->", "<!-- /generated:hero -->", hero + "\n");
between("site/index.html", "<!-- generated:suite -->", "<!-- /generated:suite -->", suite + "\n");
between("site/install.html", "<!-- generated:availability -->", "<!-- /generated:availability -->",
  (release ? 'Get the <a href="/#download">suite installer</a> for all 15 VST3s. For individual ZIPs, use the folders below.'
  : 'The suite is in preparation. For now, unpack each <a href="/#plugins">plugin download</a> and copy the files into these folders.') + "\n");

const taskName = Object.fromEntries(data.tasks.map(t => [t.id, t]));
const OS = { "macos-universal": "macOS (Apple Silicon and Intel)", "windows-x64": "Windows (x64)", "linux-x64": "Linux (x64)" };

// WebP (lossy, "VP8 ") pixel size, read from the file header.
function webpSize(file) {
  const b = readFileSync(file);
  if (b.toString("ascii", 12, 16) !== "VP8 ") throw new Error(file + ": not a lossy WebP");
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

function licenseUrl(p) {
  const version = p.release_tag?.replace(/^v/, "");
  if (!p.license || !version || (version !== p.version && version + ".0" !== p.version)) {
    throw new Error(`Check release_tag and license for ${p.name} ${p.version}`);
  }
  return `${p.repo}/blob/${encodeURIComponent(p.release_tag)}/LICENSE`;
}

const formatsFor = os => data.platforms[os].join(", ");
const allFormats = [...new Set(Object.values(data.platforms).flat())];

function page(p) {
  const id = p.name.toLowerCase();
  const url = `${SITE}/${id}`;
  const img = `${SITE}/img/${id}.webp`;
  const [w, h] = webpSize(`site/img/${id}.webp`);
  const kind = p.type === "instrument" ? "instrument" : "effect";
  const title = `${p.name}: free ${p.subtitle.toLowerCase()} plugin · Epsilon Audio`;
  const summary = p.summary.replace(/\.$/, "");
  const desc = `${p.name} is a free ${p.subtitle.toLowerCase()} ${kind} plugin from Epsilon Audio. ${summary}. ${allFormats.slice(0, 3).join(", ")} for macOS, Windows and Linux.`;
  const alt = `${p.name} interface`;
  const peers = data.plugins.filter(q => q.task === p.task && q.name !== p.name);
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: p.name, url, description: p.summary, image: img,
    applicationCategory: "MultimediaApplication", applicationSubCategory: p.subtitle,
    operatingSystem: "macOS, Windows, Linux", softwareVersion: p.version,
    isAccessibleForFree: true, license: licenseUrl(p),
    publisher: { "@type": "Organization", name: "Epsilon Records", url: "https://epsilonrecords.com/" },
    isPartOf: { "@id": `${SITE}/#plugins` },
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };
  const rows = [
    ["What it is", `${p.subtitle} (${kind})`],
    ["Price", "Free"],
    ["Licence", p.license],
    ["Version", p.version],
    ["Factory presets", p.factory_presets],
    ...Object.keys(OS).map(k => [OS[k], formatsFor(k)]),
    ["CLAP ID", `<code>${esc(p.clap_id)}</code>`],
  ].map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${typeof v === "string" && v.startsWith("<code>") ? v : esc(v)}</td></tr>`).join("\n        ");
  return `<!doctype html>
<html lang="en" data-product="plugins">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Epsilon Audio">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="${w}">
<meta property="og:image:height" content="${h}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(alt)}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="pages.css">
<script src="/theme.js"></script>
<script src="/analytics.js" defer></script>
<script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/<\//g, "<\\/")}
</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap nav">
    <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 32 32" fill="none"><rect x="6" y="8" width="20" height="3.4" fill="currentColor"/><rect x="10" y="14.3" width="16" height="3.4" fill="currentColor"/><rect x="6" y="20.6" width="20" height="3.4" fill="currentColor"/></svg></span><span>Epsilon Audio</span><span class="by">by Epsilon Records</span></a>
    <nav class="nav-links" aria-label="Pages">
      <a href="/#plugins">Plugins</a>
      <a href="install">Install guides</a>
      <a href="made">How they're made</a>
      <a class="btn btn-primary btn-sm" href="/#download">Download</a>
    </nav>
  </div>
</header>

<main id="main">
  <div class="wrap">
    <p class="label">${esc(taskName[p.task].name)} · ${esc(kind)}</p>
    <h1>${esc(p.name)}: ${esc(p.subtitle.toLowerCase())}</h1>
    <p class="lede">${esc(p.name)} is a free ${esc(kind)} plugin. ${esc(p.summary)}</p>
    <p>Version ${esc(p.version)} comes with ${p.factory_presets} factory presets and a manual. It runs on macOS, Windows and Linux as ${esc(allFormats.slice(0, 3).join(", "))}, with VST2 on Windows and Linux. See the <a href="${esc(licenseUrl(p))}">licence for ${esc(p.release_tag)}</a>.</p>
    <p class="cta"><a class="btn btn-primary" href="${esc(p.releases)}" target="_blank" rel="noopener">Download ${esc(p.name)}</a> <a class="btn" href="${esc(p.repo)}/blob/main/docs/MANUAL.md" target="_blank" rel="noopener">Manual</a> <a class="btn" href="${esc(p.repo)}" target="_blank" rel="noopener">Source</a></p>
    <p><img src="img/${id}.webp" alt="${esc(alt)}" width="${w}" height="${h}" style="height:auto"></p>

    <h2>Facts</h2>
    <div class="table-scroll">
      <table>
        <tbody>
        ${rows}
        </tbody>
      </table>
    </div>
    <p class="note">Install: unpack the download and copy the plugin files into your system's plugin folders, then rescan in your host. The <a href="install">install guides</a> show where.</p>

    <h2>More from Epsilon Audio</h2>
    <p><a href="/#plugins">All fifteen plugins</a>${peers.length ? `. Also in ${esc(taskName[p.task].name)}: ${peers.map(q => `<a href="${q.name.toLowerCase()}">${esc(q.name)}</a>`).join(", ")}` : ""}. Written from scratch: <a href="made">how they're made</a>.</p>
  </div>
</main>

<footer class="site-footer">
  <div class="wrap footer">
    <div class="footer-brand">
      <strong>Epsilon Audio</strong>
      <span>© 2026 Nate Houk / Epsilon Records · Site license: MITNC-1.0</span>
    </div>
    <nav aria-label="Footer">
      <a href="/">Plugins</a>
      <a href="install">Install guides</a>
      <a href="https://epsilonrecords.com/privacy/">Privacy</a>
      <a href="https://github.com/epsilon-records/epsilon-plugins/discussions" target="_blank" rel="noopener">Discussions</a>
      <a href="https://github.com/epsilon-records/epsilon-plugins" target="_blank" rel="noopener">Source</a>
      <a href="https://epsilonrecords.com/">Epsilon Records</a>
    </nav>
    <div class="footer-theme" data-theme-switch></div>
  </div>
</footer>
</body>
</html>
`;
}

// Replace the text between two marker lines, or fail loudly if they are missing.
function between(file, start, end, body) {
  const t = readFileSync(file, "utf8");
  const a = t.indexOf(start), b = t.indexOf(end);
  if (a < 0 || b < a) throw new Error(`${file}: markers not found`);
  writeFileSync(file, t.slice(0, a + start.length) + "\n" + body + t.slice(b));
}

for (const p of data.plugins) writeFileSync(`site/${p.name.toLowerCase()}.html`, page(p));

const urls = [`${SITE}/`, `${SITE}/install`, `${SITE}/made`, ...data.plugins.map(p => `${SITE}/${p.name.toLowerCase()}`)];
writeFileSync("site/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc></url>\n`).join("")}</urlset>
`);

writeFileSync("site/llms.txt", `# Epsilon Audio

> Epsilon Audio is a free series of fifteen audio plugins (3 instruments and 12 effects) from Epsilon Records, Amsterdam. They come in VST3, AU and CLAP formats for macOS (universal), Windows (x64) and Linux (x64), with VST2 on Windows and Linux. Every plugin is free and ships with factory presets and a manual.

## Pages

- [Epsilon Audio](${SITE}/): the full catalogue, download links and what each plugin does
- [Install guides](${SITE}/install): where the plugin files go on macOS, Windows and Linux, and troubleshooting
- [How they're made](${SITE}/made): clean-room designs written from scratch, with separate licences for each plugin

## Plugins

Each plugin has its own page, with its formats, version and download link, and its own source repository.

${data.plugins.map(p => `- [${p.name}](${SITE}/${p.name.toLowerCase()}): ${p.summary.replace(/\.$/, "")}.`).join("\n")}

## Source

- [epsilon-plugins on GitHub](${data.repo}): the plugin index and machine-readable catalogue (plugins.json)
- [Epsilon Records](https://epsilonrecords.com): the label behind Epsilon Audio
`);
between("netlify.toml", "# generated:plugins", "# /generated:plugins",
  data.plugins.map(p => `\n[[redirects]]\n  from = "/${p.name.toLowerCase()}"\n  to = "/${p.name.toLowerCase()}.html"\n  status = 200\n`).join(""));
// ---- site/index.html: static catalogue, install steps and releases (EPSILON-237) ----
const shortVersion = v => v.replace(/\.0$/, ""); // 2.1.0 -> 2.1, as shown on the cards
const pid = p => p.name.toLowerCase();
for (const p of data.plugins) if (!display.plugins[pid(p)]) throw new Error(`catalogue-display.json: no entry for ${p.name}`);
const taskLabel = Object.fromEntries(data.tasks.map(t => [t.id, t.name]));
const card = (p, i) => {
  const id = pid(p), x = display.plugins[id], v = shortVersion(p.version);
  return `    <article class="card" id="${id}" data-cat="${p.task}" data-kind="${esc(x.kind)}" data-version="${v}" data-presets="${p.factory_presets}" style="--c:${x.color}">
      <div class="shot"><img src="img/${id}.webp" alt="${esc(p.name)} interface" loading="lazy" width="760" height="475"></div>
      <div class="body">
        <div class="spec"><span class="dot" aria-hidden="true"></span><span class="label num">No. ${String(i + 1).padStart(2, "0")} · ${esc(taskLabel[p.task])}</span></div>
        <h3><a href="/${id}">${esc(p.name)}</a> <span class="v">v${v}</span></h3>
        <p class="sub">${esc(p.subtitle)}</p>
        <p class="hl">${esc(x.hl)}</p>
        <dl>
          <dt>Presets</dt><dd>${p.factory_presets} factory</dd>
          <dt>Formats</dt><dd>${["VST3", "AU", "CLAP", "VST2"].filter(f => allFormats.includes(f)).join(" · ")}</dd>
${x.midi ? `          <dt>MIDI</dt><dd>${esc(x.midi)}</dd>\n` : ""}${x.sidechain ? `          <dt>Sidechain</dt><dd>${esc(x.sidechain)}</dd>\n` : ""}          <dt>CLAP ID</dt><dd><code>${esc(p.clap_id)}</code></dd>
        </dl>
        <div class="actions">
${release ? "          " + links(p.name) + "\n" : ""}          <a class="btn${release ? "" : " primary"}" href="${esc(p.releases)}" aria-label="${release ? "All formats" : "Download"} · ${esc(p.name)}">${release ? "All formats" : "Download"}</a>
          <a class="btn" href="${esc(p.repo)}/blob/main/docs/MANUAL.md" target="_blank" rel="noopener">Manual</a>
          <a class="btn" href="${esc(p.repo)}" target="_blank" rel="noopener">Source</a>
        </div>
      </div>
    </article>`;
};
const tasksJson = JSON.stringify([["all", "All", display.tasks.all], ...data.tasks.map(t => [t.id, t.name, display.tasks[t.id]])]);
const taskLinks = [["all", "All", "grid"], ...data.tasks.map(t => [t.id, t.name, pid(data.plugins.find(p => p.task === t.id))])];
const catalogue = `      <!-- Ordinary links work without scripting; the inline script enhances them into filters. -->
      <div class="filters" role="group" aria-label="Browse plugins by task" id="filters">
${taskLinks.map(([id, name, target]) => `        <a class="chip" href="#${target}">${esc(name)}<span class="n num">${id === "all" ? data.plugins.length : data.plugins.filter(p => p.task === id).length}</span></a>`).join("\n")}
      </div>
      <p class="task-jump-note">Task links jump to the first matching plugin; all fifteen are listed below.</p>
      <p class="task-blurb" id="task-blurb" aria-live="polite" data-tasks="${esc(tasksJson)}">${esc(display.tasks.all)}</p>
      <div class="grid" id="grid">
${data.plugins.map(card).join("\n")}
      </div>
      `;
between("site/index.html", "<!-- generated:catalogue -->", "<!-- /generated:catalogue -->", catalogue);

const names = data.plugins.map(p => p.name).join("|");
const stepsFor = (os, o) => {
  const formats = data.platforms[o.platform];
  const extra = o.extra;
  const code = extra.command ? extra.command.replace("{names}", names) : "";
  return `        <ol class="steps" id="steps-${os}" data-os="${os}" aria-label="${esc(o.label)}">
          <li><div><h3>Download the ${esc(o.zip)} zip</h3><p>Visit the plugin release page for the complete ZIP. Copy only the formats you need.</p><div class="formats">${formats.map(f => `<span class="fmt">${esc(f)}</span>`).join("")}</div></div></li>
          <li><div><h3>Copy each format to its folder</h3>
            <div class="table-scroll" tabindex="0" role="region" aria-label="Where each ${esc(o.label)} plugin format lives"><table class="paths"><thead><tr><th>Format</th><th>File</th><th>Folder</th></tr></thead><tbody>
${o.rows.map(r => `              <tr><td>${esc(r[0])}</td><td><code>${esc(r[1])}</code></td><td><code>${esc(r[2])}</code></td></tr>`).join("\n")}
            </tbody></table></div></div></li>
          <li><div><h3>${esc(extra.title)}</h3><p>${esc(extra.text)}</p>
${code ? `            <div class="code"><pre id="os-code" tabindex="0" aria-label="Install command for macOS">${esc(code)}</pre><button class="copy" data-copy="os-code" type="button">Copy</button></div>\n` : ""}          </div></li>
        </ol>`;
};
const install = `        <div class="os-steps">
${Object.entries(display.install).map(([os, o]) => `          <p class="label os-label" data-os="${os}">${esc(o.label)}</p>\n${stepsFor(os, o)}`).join("\n")}
        </div>
        <div class="releases">
          <p class="label">Latest releases</p>
          <div class="release-list" id="releases">
${data.plugins.map(p => `            <a href="${esc(p.releases)}" target="_blank" rel="noopener"><b>${esc(p.name)}</b><span>v${shortVersion(p.version)} ↗</span></a>`).join("\n")}
          </div>
        </div>
        `;
between("site/index.html", "<!-- generated:install -->", "<!-- /generated:install -->", install);

// Hero fact: total factory presets.
{
  const t = readFileSync("site/index.html", "utf8");
  const total = data.plugins.reduce((a, p) => a + p.factory_presets, 0);
  // Keep the existing JSON-LD formatting while updating each product's licence.
  const licensed = t.replace(/\{"@type": "SoftwareApplication", [^\n]+/g, line => {
    const p = data.plugins.find(plugin => line.includes(`"@id": "${plugin.uri}#software"`));
    if (!p) throw new Error("Unknown product in home page JSON-LD");
    return line.replace(/"license": "[^"]+"/, `"license": "${licenseUrl(p)}"`);
  });
  const u = licensed.replace(/(id="preset-total">)\d+(<)/, `$1${total}$2`);
  if (u === licensed && !licensed.includes(`id="preset-total">${total}<`)) throw new Error("preset-total not found");
  writeFileSync("site/index.html", u);
}
console.log(`wrote ${data.plugins.length} pages`);
