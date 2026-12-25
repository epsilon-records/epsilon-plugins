#!/usr/bin/env python3
"""Download the latest release zip of every plugin in plugins.json for one platform, check it against the
release's SHA256SUMS.txt when the release has one, and unpack it into build/<platform>/stage/<Plugin>/.

    python3 installers/fetch.py <macos-universal|windows-x64|linux-x64>

Uses the GitHub REST API (a token in GH_TOKEN or GITHUB_TOKEN raises the rate limit). Writes
build/<platform>/versions.json with each plugin's tag, for the installer's version string and notes.
"""
import hashlib, json, os, shutil, sys, unicodedata, urllib.request, zipfile

from notices import stage_notices

here = os.path.dirname(os.path.abspath(__file__))
platform = sys.argv[1]
out = os.path.join(here, "build", platform)
shutil.rmtree(out, ignore_errors=True)
os.makedirs(os.path.join(out, "zips")); os.makedirs(os.path.join(out, "stage"))
token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")

def get(url, accept="application/vnd.github+json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": "epsilon-installers"})
    if token: req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req) as r: return r.read()

# Bound prefix storage before constructing any tuples for a member.
MAX_ZIP_DEPTH = 64
WINDOWS_DEVICES = {"con", "prn", "aux", "nul", "conin$", "conout$"} | {
    prefix + digit for prefix in ("com", "lpt") for digit in "123456789¹²³"
}


def validate_paths(archive, platform):
    # Reject ambiguous spellings instead of allowing extractall to rewrite
    # them. Check both the extracted tree and the flattened staging tree.
    windows = platform == "windows-x64" or os.name == "nt"
    mac = platform == "macos-universal" or sys.platform == "darwin"

    def key(part):
        if part in ("", ".", "..") or (windows and (
                part.endswith((" ", ".")) or any(c in part for c in ':<>|"?*\\'))):
            sys.exit(f"Ambiguous ZIP path component: {part!r}")
        if windows and part.partition(".")[0].rstrip(" ").casefold() in WINDOWS_DEVICES:
            sys.exit(f"Reserved Windows ZIP device name: {part!r}")
        if mac:
            part = unicodedata.normalize("NFD", part)
        return part.casefold() if windows or mac else part

    def register(paths, parts, directory):
        for i in range(1, len(parts)):
            if not paths.setdefault(parts[:i], True):
                sys.exit(f"ZIP file used as directory: {parts}")
        if parts in paths and not (directory and paths[parts]):
            sys.exit(f"Duplicate ZIP destination: {parts}")
        paths[parts] = directory

    extracted, staged, entries = {}, {}, set()
    roots = {}
    for entry in archive.infolist():
        path = entry.filename.removesuffix("/")
        if path.count("/") >= MAX_ZIP_DEPTH:
            sys.exit(f"ZIP path exceeds {MAX_ZIP_DEPTH} components")
        parts = tuple(key(part) for part in path.split("/"))
        if parts in entries:
            sys.exit(f"Duplicate ZIP entry: {entry.filename}")
        entries.add(parts)
        register(extracted, parts, entry.is_dir())
        wrapped = parts[0] == key(platform)
        if wrapped:
            if len(parts) == 1 and entry.is_dir():
                continue
            parts = parts[1:]
            if not parts or parts[0] == key(platform):
                sys.exit(f"Invalid ZIP platform directory: {entry.filename}")
        if roots.setdefault(parts[0], wrapped) != wrapped:
            sys.exit(f"ZIP platform folder conflicts with root: {entry.filename}")
        register(staged, parts, entry.is_dir())


with open(os.path.join(here, "..", "plugins.json"), encoding="utf-8") as source:
    catalog = json.load(source)
versions = []
for p in catalog["plugins"]:
    name = p["name"]; repo = p["repo"].rstrip("/").split("github.com/")[1]
    rel = json.loads(get(f"https://api.github.com/repos/{repo}/releases/latest"))
    assets = {a["name"]: a for a in rel["assets"]}
    zname = f"{name}-{platform}.zip"
    if zname not in assets: sys.exit(f"{name} {rel['tag_name']}: no {zname}")
    data = get(assets[zname]["url"], "application/octet-stream")
    zpath = os.path.join(out, "zips", zname)
    with open(zpath, "wb") as saved:
        saved.write(data)
    digest = hashlib.sha256(data).hexdigest()
    if "SHA256SUMS.txt" in assets:
        sums = get(assets["SHA256SUMS.txt"]["url"], "application/octet-stream").decode()
        want = {l.split()[1].lstrip("*"): l.split()[0] for l in sums.splitlines() if l.strip()}
        if want.get(zname) != digest: sys.exit(f"checksum mismatch for {zname}")
        check = "verified"
    else:
        check = "no SHA256SUMS.txt in this release"
        print(f"::warning::{name} {rel['tag_name']}: {check}")
    dest = os.path.join(out, "stage", name)
    with zipfile.ZipFile(zpath) as z:
        validate_paths(z, platform)
        z.extractall(dest)
    inner = os.path.join(dest, platform)          # the zips hold one folder named after the platform
    if os.path.isdir(inner):
        for f in os.listdir(inner): shutil.move(os.path.join(inner, f), dest)
        os.rmdir(inner)
    # zipfile drops Unix permissions; restore the executable bit on bundle binaries
    for root, _, files in os.walk(dest):
        for f in files:
            if "/MacOS" in root or f.endswith((".so", ".clap")): os.chmod(os.path.join(root, f), 0o755)
    notices = stage_notices(dest, name, rel["tag_name"], zname, digest)
    versions.append({"name": name, "tag": rel["tag_name"], "sha256": digest, "check": check, "notices": notices})
    print(f"{name:10} {rel['tag_name']:8} {check}")
json.dump(versions, open(os.path.join(out, "versions.json"), "w"), indent=1)
print(f"staged {len(versions)} plugins in {out}/stage")
