"""Check the published HTML, crawl files and Netlify rules with Python 3.11+."""
import base64
import hashlib
import json
import re
import tomllib
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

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
assert sorted(x.text for x in locations) == sorted(urls)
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
print(f"Verified {len(urls)} public pages, 404, crawl files and redirects")
