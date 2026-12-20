"""Repack only VST3, manual and exact notices from a freshly verified stage."""
import json
from pathlib import Path
import sys
import zipfile

from notices import FILES, digest, suite_notices

HERE = Path(__file__).resolve().parent
BINARIES = {
    "linux-x64": "x86_64-linux/{0}.so",
    "windows-x64": "x86_64-win/{0}.vst3",
    "macos-universal": "MacOS/{0}",
}


def package(platform):
    binary = BINARIES[platform]
    build = HERE / "build" / platform
    stage = build / "stage"
    out = build.parent / "out"
    out.mkdir(exist_ok=True)
    suite_notices(stage)
    versions = json.loads((build / "versions.json").read_text())
    names = {p["name"] for p in json.loads((HERE.parent / "plugins.json").read_text())["plugins"]}
    if len(names) != 15 or names != {v["name"] for v in versions}:
        raise ValueError("Expected the complete catalogue")
    for v in versions:
        name = v["name"]
        source = build / "zips" / f"{name}-{platform}.zip"
        if not v["check"].startswith("verified") or digest(source.read_bytes()) != v["sha256"]:
            raise ValueError(f"Unverified source {source}")
        root = stage / name
        bundle = root / (name + ".vst3")
        exe = bundle / "Contents" / binary.format(name)
        if not exe.is_file() or not exe.stat().st_size:
            raise ValueError(f"Missing binary {exe}")
        files = sorted(bundle.rglob("*")) + [root / (name + "-Manual.html")]
        files.extend(root / f for f in FILES)
        target = out / f"{name}-VST3-{platform}.zip"
        with zipfile.ZipFile(source) as original, zipfile.ZipFile(target, "w") as archive:
            for path in files:
                key = path.relative_to(root).as_posix()
                if path.is_symlink():
                    raise ValueError(f"Unexpected link {path}")
                if path.is_dir():
                    archive.write(path, key)
                    continue
                data = path.read_bytes()
                if key not in FILES:
                    src = f"{platform}/{key}" if f"{platform}/{key}" in original.namelist() else key
                    if original.read(src) != data:
                        raise ValueError(f"Changed payload {path}")
                info = zipfile.ZipInfo(key)
                info.create_system = 3
                info.external_attr = (0o100755 if path == exe else 0o100644) << 16
                archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
        with zipfile.ZipFile(target) as check:
            if check.testzip() or set(check.namelist()) != {
                p.relative_to(root).as_posix() + ("/" if p.is_dir() else "") for p in files
            }:
                raise ValueError(f"Invalid archive {target}")
        print(digest(target.read_bytes()), target.name)


if __name__ == "__main__":
    package(sys.argv[1])
