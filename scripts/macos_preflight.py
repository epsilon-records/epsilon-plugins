"""Read-only macOS plugin preflight. Never invokes a signer or a network client."""
import argparse
import hashlib
import json
import plistlib
import re
import struct
import sys
import uuid
from xml.parsers.expat import ExpatError
from pathlib import Path

FORMATS = ("vst3", "component", "clap", "vst")
NOTICES = ("LICENSE", "THIRD-PARTY-NOTICES.txt")
CPUS = {0x1000007, 0x100000C}
MAGICS = {bytes.fromhex(m) for m in (
    "cafebabe", "cafebabf", "feedface", "feedfacf", "cefaedfe", "cffaedfe",
    "bebafeca", "bfbafeca")}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def universal(data, kinds=(6, 8)):
    """Check fat32 table and both little-endian Mach-O headers."""
    require(data[:8] == bytes.fromhex("cafebabe00000002"), "expected two fat slices")
    seen = set()
    end = 48
    for pos in (8, 28):
        cpu, subtype, offset, size, align = struct.unpack_from(">5I", data, pos)
        require(cpu in CPUS and cpu not in seen, "expected arm64 and x86_64")
        seen.add(cpu)
        require(align <= 30 and offset % (1 << align) == 0 and
                offset >= end and size >= 32 and offset + size <= len(data),
                "invalid slice bounds or alignment")
        end = offset + size
        magic, arch, sub, kind, count, length = struct.unpack_from("<6I", data, offset)
        require((magic, arch, sub) == (0xFEEDFACF, cpu, subtype) and kind in kinds,
                "expected matching 64-bit dylib or bundle")
        require(0 < count * 8 <= length <= size - 32, "invalid load command bounds")
        cursor = offset + 32
        for _ in range(count):
            _, step = struct.unpack_from("<2I", data, cursor)
            require(step >= 8 and step % 8 == 0 and cursor + step <= end,
                    "invalid load command")
            cursor += step
        require(cursor == offset + 32 + length, "load command length mismatch")


def inspect_bundle(bundle, name):
    contents = bundle / "Contents"
    info = plistlib.loads((contents / "Info.plist").read_bytes())
    require(isinstance(info, dict) and info.get("CFBundlePackageType") == "BNDL"
            and info.get("CFBundleExecutable") == name, "invalid bundle type or executable")
    binary = contents / "MacOS" / name
    require(binary.stat().st_mode & 0o111, "executable bit missing")
    universal(binary.read_bytes())
    nested = []
    require({p.name for p in bundle.iterdir()} == {"Contents"}, "unexpected bundle root")
    require({p.name for p in (contents / "MacOS").iterdir()} == {name},
            "unexpected executable directory contents")
    for path in sorted(bundle.rglob("*")):
        if path == binary:
            continue
        if path.is_dir():
            require(path == contents or (path.name != "Contents" and path.suffix.lower()
                    not in {".app", ".xpc", ".framework", ".bundle", ".appex"}),
                    f"unreviewed bundle {path}")
            continue
        with path.open("rb") as stream:
            magic = stream.read(4)
        if path.parent == contents / "Frameworks" and path.suffix == ".dylib":
            universal(path.read_bytes(), (6,))
            nested.append(path)
        else:
            require(magic not in MAGICS and not (path.stat().st_mode & 0o111)
                    and path.suffix.lower() not in {".dylib", ".so"},
                    f"unreviewed nested code {path}")
    identifier = info.get("CFBundleIdentifier", "")
    version = info.get("CFBundleVersion", "")
    print(f"{bundle.name} {identifier} {version} arm64 x86_64")
    print("  inside out:", " -> ".join(map(str, nested + [bundle])))
    require(isinstance(version, str) and re.fullmatch(r"[0-9]+(?:\.[0-9]+){0,2}", version),
            "invalid build version")
    return identifier


def check_stage(root, name, formats, hashes, identifiers):
    require(re.fullmatch(r"[A-Za-z0-9-]+", name), "invalid product name")
    require("vst3" in formats, "missing VST3 target")
    require(root.is_dir() and not root.is_symlink(), "invalid stage")
    for path in root.rglob("*"):
        require(not path.is_symlink() and (path.is_dir() or path.is_file()),
                f"unsupported link or special file {path}")
    expected = {name + "." + fmt for fmt in formats}
    allowed = expected | set(NOTICES) | {name + "-Manual.html"}
    require({p.name for p in root.iterdir()} <= allowed, "unexpected stage entries")
    manual = root / (name + "-Manual.html")
    if manual.exists():
        require(manual.is_file() and manual.stat().st_size, "invalid manual")
    errors = []
    for filename in sorted(expected):
        try:
            identifier = inspect_bundle(root / filename, name)
            require(isinstance(identifier, str) and re.fullmatch(
                r"com\.epsilonrecords(?:\.[A-Za-z0-9-]+)+", identifier),
                f"review identifier {identifier}")
            require(identifier.lower() not in identifiers, f"duplicate identifier {identifier}")
            identifiers.add(identifier.lower())
        except (OSError, ValueError, struct.error, plistlib.InvalidFileException, ExpatError) as exc:
            errors.append(f"{filename}: {exc}")
    for filename in NOTICES:
        path = root / filename
        if not path.is_file():
            errors.append(f"missing {filename}")
            continue
        data = path.read_bytes()
        if not data.decode("utf-8-sig").strip() or hashlib.sha256(data).hexdigest() != hashes[filename]:
            errors.append(f"empty or mismatched {filename}")
    require(not errors, f"{name}: " + ", ".join(errors))


def suite(stage):
    catalog = json.loads((Path(__file__).resolve().parents[1] / "plugins.json").read_text())
    names = {p["name"] for p in catalog["plugins"]}
    versions = json.loads((stage.parent / "versions.json").read_text())
    require(names and not stage.is_symlink() and len(versions) == len(names)
            and {v["name"] for v in versions} == names == {p.name for p in stage.iterdir()},
            "suite inventory mismatch")
    identifiers = set()
    errors = []
    for entry in versions:
        name = entry["name"]
        try:
            require(re.fullmatch(r"v?[0-9]+(?:\.[0-9]+){0,2}", entry["tag"]), "invalid tag")
            require((stage / name / (name + "-Manual.html")).is_file(), "missing manual")
            check_stage(stage / name, name, FORMATS, entry["notices"], identifiers)
        except (ValueError, OSError) as exc:
            errors.append(str(exc))
    require(not errors, "\n".join(errors))


def acceptance(artifact, submission, log):
    """Match saved notarytool JSON to the original, pre-stapling bytes."""
    require(type(log["statusCode"]) is int and submission["status"] == log["status"] == "Accepted" and log["statusCode"] == 0,
            "not accepted")
    require(isinstance(submission["id"], str) and
            str(uuid.UUID(submission["id"])) == log["jobId"] == submission["id"],
            "submission mismatch")
    require(artifact.suffix in (".pkg", ".zip") and artifact.name == log["archiveFilename"]
            and artifact.stat().st_size > 0, "unexpected artifact")
    digest = hashlib.sha256()
    with artifact.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    require(digest.hexdigest() == log["sha256"], "submission digest mismatch")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", type=Path)
    parser.add_argument("--plugin", help="single product name (default checks the entire suite)")
    parser.add_argument("--notices", type=Path, help="trusted JSON map of notice filenames to SHA-256")
    parser.add_argument("--formats", nargs="+", choices=FORMATS)
    parser.add_argument("--receipt", type=Path, nargs=2, metavar=("SUBMISSION", "LOG"),
                        help="check saved JSON instead, passing the submitted artifact as stage")
    args = parser.parse_args()
    if args.receipt:
        if args.plugin or args.formats or args.notices:
            parser.error("check receipt separately")
        acceptance(args.stage, *(json.loads(path.read_text()) for path in args.receipt))
        print("Saved acceptance matches original bytes. Verify ticket and distribution separately.")
        return
    if args.plugin:
        if not args.notices:
            parser.error("--plugin requires --notices")
        check_stage(args.stage, args.plugin, args.formats or FORMATS,
                    json.loads(args.notices.read_text()), set())
    else:
        if args.notices or args.formats:
            parser.error("suite inventory cannot be overridden")
        suite(args.stage)
    print("Static checks only. Signing, notarization and host tests remain outstanding.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, struct.error) as error:
        sys.exit(f"Preflight blocked: {error}")
