"""Check the published HTML, crawl files and Netlify rules with Python 3.11+."""
import base64
import hashlib
import json
import re
import subprocess
import tomllib
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

site = Path("site")
origin = "https://plugins.epsilonrecords.com"
config = tomllib.loads(Path("netlify.toml").read_text())
headers = next(r["values"] for r in config["headers"] if r["for"] == "/*")
urls, titles, descriptions = set(), set(), set()


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.tags = {}
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        self.tags.setdefault(tag, []).append(dict(attrs))


for file in sorted(site.glob("*.html")):
    html = file.read_text()
    tags = Page(html).tags
    meta = {m.get("name", m.get("property")): m.get("content") for m in tags["meta"]}
    links = {a["rel"]: a["href"] for a in tags["link"]}
    assert len(tags["h1"]) == len(tags["main"]) == 1, file
    assert tags["a"][0]["href"] == "#" + tags["main"][0]["id"], file
    assert meta["theme-color"] and links["icon"] and links["manifest"], file
    for img in tags.get("img", []):
        assert img["alt"] and int(img["width"]) and int(img["height"]), file
        if file.stem == "index":
            assert img["loading"] == "lazy", file
    for script in re.findall(r"<script>(.*?)</script>", html, re.S):
        digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
        assert f"'sha256-{digest}'" in headers["Content-Security-Policy"], file
    if file.stem == "404":
        assert meta["robots"] == "noindex"
        continue
    url = origin + "/" + ("" if file.stem == "index" else file.stem)
    urls.add(url)
    assert links["canonical"] == meta["og:url"] == url, file
    assert "noindex" not in meta.get("robots", ""), file
    title = re.search(r"<title>(.*?)</title>", html)[1]
    assert title and title not in titles and meta["description"] not in descriptions, file
    titles.add(title)
    descriptions.add(meta["description"])
    for prefix in ("og", "twitter"):
        assert meta[prefix + ":title"] and meta[prefix + ":description"], file
        image = meta[prefix + ":image"]
        assert image.startswith(origin + "/") and (site / image[len(origin)+1:]).is_file(), file
    types = set()
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        assert "<" not in block, file
        data = json.loads(block)
        types.update(item["@type"] for item in data.get("@graph", [data]))
    if file.stem == "index":
        assert {"Organization", "WebSite", "SoftwareApplication", "ItemList"} <= types
    else:
        expected = "Article" if file.stem in ("install", "made") else "SoftwareApplication"
        assert {expected, "BreadcrumbList"} <= types, file

locations = ET.parse(site / "sitemap.xml").findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")


def localize(url, locale):
    path = url[len(origin):]
    return f"{origin}/{locale}/" if path == "/" else f"{origin}/{locale}{path}"


all_urls = set(urls)
for locale in ("nl", "de"):
    all_urls |= {localize(u, locale) for u in urls}
assert sorted(x.text for x in locations) == sorted(all_urls)
assert f"Sitemap: {origin}/sitemap.xml" in (site / "robots.txt").read_text()
assert (site / "llms.txt").stat().st_size

# humans.txt (humanstxt.org): standard sections and the expected team/site facts.
humans = (site / "humans.txt").read_text()
for section in ("/* TEAM */", "/* SITE */"):
    assert section in humans, section
for needle in (
    "Nathaniel Houk", "Founder / Engineer", "Epsilon Records",
    "Amsterdam, Netherlands", "hello@epsilonrecords.com",
    "Last update:", "Language: English", "Doctype: HTML5",
    "Standards: HTML5, CSS3, JavaScript", "Components:",
):
    assert needle in humans, needle
for file in sorted(site.glob("*.html")):
    assert '<link rel="author" href="/humans.txt" type="text/plain">' in file.read_text(), file
humans_headers = next(r["values"] for r in config["headers"] if r["for"] == "/humans.txt")
assert humans_headers["Content-Type"].startswith("text/plain")
assert humans_headers.get("Cache-Control")

aliases = {(r["from"], r["to"]) for r in config["redirects"] if r["status"] == 301}
assert aliases == {(u + ("index" if u.endswith("/") else "") + ".html", u) for u in urls}

# The analytics loader must count every English public page, and only those.
subprocess.run(["node", "--test", "scripts/analytics.test.mjs"], check=True)

# i18n: message catalogs, localized routes, hreflang and the English-only 404.
catalogs = {}
for locale in ("en", "nl", "de"):
    path = site / "i18n" / f"{locale}.json"
    assert path.is_file(), path
    catalogs[locale] = json.loads(path.read_text())
    assert catalogs[locale]["locale"] == locale, locale


def flat_keys(value, prefix=""):
    keys = []
    for key, item in (value or {}).items():
        full = f"{prefix}.{key}" if prefix else key
        if isinstance(item, dict):
            keys += flat_keys(item, full)
        else:
            keys.append(full)
    return keys


assert sorted(flat_keys(catalogs["en"]["strings"])) == sorted(flat_keys(catalogs["nl"]["strings"]))
assert sorted(flat_keys(catalogs["en"]["strings"])) == sorted(flat_keys(catalogs["de"]["strings"]))
base_keys = sorted(catalogs["en"]["translations"])
for locale in ("nl", "de"):
    assert sorted(catalogs[locale]["translations"]) == base_keys, locale
    for source, translated in catalogs[locale]["translations"].items():
        assert isinstance(translated, str) and translated.strip(), (locale, source)
        for brand in ("Epsilon Audio", "Epsilon Records"):
            if brand in source:
                assert brand in translated, (locale, source)


def blocking_requests(html):
    """Stylesheets and classic scripts that hold up the first paint."""
    head = html.split("</head>")[0]
    scripts = [s for s in re.findall(r"<script[^>]*src=[^>]*>", head) if "defer" not in s and "module" not in s]
    return scripts + re.findall(r'<link rel="stylesheet"[^>]*>', head)


for file in sorted(site.glob("*.html")):
    stem = file.stem
    if stem == "404":
        continue
    path = "/" if stem == "index" else f"/{stem}"
    english = file.read_text()
    assert '<script src="/i18n.js" type="module"></script>' in english, file
    if stem == "index":
        assert ".lang-switch" in english and not blocking_requests(english), file
    else:
        assert '<link rel="stylesheet" href="/i18n.css">' in english, file
    assert "data-lang-select" in english, file
    assert 'hreflang="x-default"' in english, file
    assert '<meta property="og:locale" content="en_US">' in english, file
    for locale in ("nl", "de"):
        loc = site / locale / file.name
        assert loc.is_file(), loc
        html = loc.read_text()
        assert f'<html lang="{locale}"' in html, loc
        canonical = f"{origin}/{locale}/" if path == "/" else f"{origin}/{locale}{path}"
        assert f'<link rel="canonical" href="{canonical}">' in html, loc
        for alt in ("en", "nl", "de", "x-default"):
            assert f'hreflang="{alt}"' in html, (loc, alt)
        og_locale = {"nl": "nl_NL", "de": "de_DE"}[locale]
        assert f'<meta property="og:locale" content="{og_locale}">' in html, loc
        assert '<script src="/i18n.js" type="module"></script>' in html, loc
        if stem == "index":
            assert ".lang-switch" in html and not blocking_requests(html), loc
        else:
            assert '<link rel="stylesheet" href="/i18n.css">' in html, loc
        assert "data-lang-select" in html, loc
        assert not re.search(r'href="/(?:nl|de)/(?:nl|de)/', html), loc
not_found = (site / "404.html").read_text()
assert '<html lang="en"' in not_found
assert not (site / "nl" / "404.html").exists() and not (site / "de" / "404.html").exists()

# Every footer links to the status page exactly once, directly before Privacy, in the page's language.
status_text = {
    "en": ("System status", "System status (opens in new tab)"),
    "nl": ("Systeemstatus", "Systeemstatus (opent in nieuw tabblad)"),
    "de": ("Systemstatus", "Systemstatus (öffnet in neuem Tab)"),
}
for file in sorted(site.rglob("*.html")):
    html = file.read_text()
    label, aria = status_text[re.search(r'<html lang="([^"]+)"', html)[1]]
    status_link = (
        f'<a href="https://epsilon.fail" target="_blank" rel="noopener" aria-label="{aria}">{label}</a>'
    )
    footer = re.search(r'<footer class="site-footer">.*?</footer>', html, re.S)[0]
    assert html.count("https://epsilon.fail") == 1, file
    assert re.search(re.escape(status_link) + r'\s*<a href="https://epsilonrecords.com/privacy/">', footer), file

# Every local asset a page or stylesheet loads must exist, resolved from the URL the page is served
# at: /nl/install must not ask for /nl/pages.css.
ASSET_RELS = {"stylesheet", "icon", "apple-touch-icon", "manifest", "preload", "modulepreload", "author"}
CSS_URL = re.compile(r"""url\(\s*["']?([^"')]+)|@import\s+["']([^"']+)""")


def css_refs(css):
    return [a or b for a, b in CSS_URL.findall(css)]


def missing_assets(base, refs):
    missing = []
    for ref in refs:
        target = urlsplit(urljoin(base, ref.strip()))
        if target.scheme in ("http", "https") and f"{target.scheme}://{target.netloc}" == origin:
            if not (site / unquote(target.path).lstrip("/")).is_file():
                missing.append(f"{urlsplit(base).path}: {ref}")
    return missing


missing = []
for file in sorted(site.rglob("*.html")):
    html = file.read_text(encoding="utf-8")
    for script in re.findall(r"<script>(.*?)</script>", html, re.S):
        digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
        assert f"'sha256-{digest}'" in headers["Content-Security-Policy"], file
    tags = Page(html).tags
    refs = [a["href"] for a in tags.get("link", []) if set(a.get("rel", "").split()) & ASSET_RELS]
    for tag in ("script", "img", "source", "video", "audio", "iframe", "embed"):
        for attrs in tags.get(tag, []):
            refs += [attrs[name] for name in ("src", "poster") if attrs.get(name)]
            refs += [part.split()[0] for part in (attrs.get("srcset") or "").split(",") if part.strip()]
    for elements in tags.values():
        for attrs in elements:
            refs += css_refs(attrs.get("style") or "")
    for style in re.findall(r"<style[^>]*>(.*?)</style>", html, re.S):
        refs += css_refs(style)
    served = "/" + file.relative_to(site).as_posix().removesuffix(".html")
    missing += missing_assets(origin + re.sub(r"/index$", "/", served), refs)
for file in sorted(site.rglob("*.css")):
    missing += missing_assets(f"{origin}/{file.relative_to(site).as_posix()}", css_refs(file.read_text(encoding="utf-8")))
icons = [icon["src"] for icon in json.loads((site / "site.webmanifest").read_text())["icons"]]
missing += missing_assets(f"{origin}/site.webmanifest", icons)
assert not missing, f"{len(missing)} missing local assets:\n" + "\n".join(missing)

# The i18n helpers are plain JavaScript, so run their unit tests from here too.
subprocess.run(["node", "--test", "scripts/i18n.test.mjs"], check=True)
print(f"Verified {len(urls)} public pages, 404, crawl files and redirects")
