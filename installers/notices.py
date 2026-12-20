"""Preserve each release's notices independently of the suite repository."""

import hashlib
import json
from pathlib import Path

LEGACY = Path(__file__).parent / "legacy"
FILES = ("LICENSE", "THIRD-PARTY-NOTICES.txt")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read_notice(path):
    data = path.read_bytes()
    if not data.decode("utf-8-sig").strip():
        raise ValueError(f"Empty notice: {path}")
    return data


def stage_notices(dest, name, tag, archive, sha256):
    """Only known, byte-identical pre-notice ZIPs can use the legacy texts."""
    dest = Path(dest)
    if not any((dest / file).exists() for file in FILES):
        legacy = json.loads((LEGACY / "releases.json").read_text(encoding="utf-8")).get(name)
        if not (legacy and legacy["tag"] == tag
                and legacy["archives"].get(archive) == "sha256:" + sha256):
            raise ValueError(f"{name} {tag}: no notices for {archive}")
        for file in FILES:
            (dest / file).write_bytes(read_notice(LEGACY / file))
    # A partial pair is an error. Never fill gaps from another version.
    return {file: digest(read_notice(dest / file)) for file in FILES}


def suite_notices(stage):
    """Verify staged bytes and build the installer display for all bundled versions."""
    stage = Path(stage)
    versions = json.loads((stage.parent / "versions.json").read_text(encoding="utf-8"))
    names = [entry["name"] for entry in versions]
    if not names or len(set(names)) != len(names) or set(names) != {p.name for p in stage.iterdir()}:
        raise ValueError("Staged plugins do not match versions.json")
    sections = []
    for entry in versions:
        name, tag = entry["name"], entry["tag"]
        sections.append(f"=== {name} {tag} ===")
        for file in FILES:
            data = read_notice(stage / name / file)
            if digest(data) != entry["notices"][file]:
                raise ValueError(f"{name} {tag}: {file} changed after fetch")
            sections.append(data.decode("utf-8-sig"))
    result = stage.parent / "suite-licenses.txt"
    result.write_bytes(("\n\n".join(sections) + "\n").encode("utf-8"))
    return result
