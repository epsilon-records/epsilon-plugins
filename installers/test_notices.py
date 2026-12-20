"""Offline regression tests. Run python3 installers/test_notices.py."""
import json
from pathlib import Path
import tempfile
import unittest

from notices import FILES, LEGACY, stage_notices, suite_notices


class Notices(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.build = Path(tmp.name)
        self.stage = self.build / "stage"
        self.plugin = self.stage / "Mica"
        self.plugin.mkdir(parents=True)
        self.versions = self.build / "versions.json"

    def legacy(self, digest=None, tag=None):
        record = json.loads((LEGACY / "releases.json").read_text())["Mica"]
        archive = "Mica-linux-x64.zip"
        return stage_notices(self.plugin, "Mica", tag or record["tag"], archive,
                             digest or record["archives"][archive].split(":")[1])

    def test_missing_requires_known_tag_and_exact_archive(self):
        with self.assertRaises(ValueError):
            self.legacy(digest="0" * 64)
        with self.assertRaises(ValueError):
            self.legacy(tag="v999")
        self.legacy()
        for file in FILES:
            self.assertEqual((self.plugin / file).read_bytes(), (LEGACY / file).read_bytes())

    def test_partial_or_empty_is_never_backfilled(self):
        (self.plugin / "LICENSE").write_text("MITNC-1.0")
        with self.assertRaises(FileNotFoundError):
            self.legacy()
        (self.plugin / FILES[1]).write_text("  ")
        with self.assertRaises(ValueError):
            self.legacy()

    def test_mixed_and_tampered(self):
        old = self.legacy()
        other = self.stage / "Talc"
        other.mkdir()
        (other / "LICENSE").write_text("LicenseRef-MITNC-1.0 — fixture", encoding="utf-8")
        (other / FILES[1]).write_text("Talc third-party notices")
        new = stage_notices(other, "Talc", "v99", "Talc-linux-x64.zip", "1" * 64)
        self.versions.write_text(json.dumps([
            {"name": "Mica", "tag": "v2.1", "notices": old},
            {"name": "Talc", "tag": "v99", "notices": new},
        ]))
        text = suite_notices(self.stage).read_text(encoding="utf-8")
        self.assertIn("=== Mica v2.1 ===\n\nMIT License", text)
        self.assertIn("=== Talc v99 ===\n\nLicenseRef-MITNC-1.0", text)
        self.assertIn("Talc third-party notices", text)
        (other / "LICENSE").write_text("MIT")
        with self.assertRaises(ValueError):
            suite_notices(self.stage)


if __name__ == "__main__":
    unittest.main()
