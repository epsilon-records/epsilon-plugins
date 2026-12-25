"""Offline regression tests. Run python3 installers/test_notices.py."""
import json
from pathlib import Path
import runpy
import shutil
import sys
import tempfile
from unittest.mock import patch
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

    def test_windows_partial_upgrade_keeps_unselected_format_notices(self):
        # Exercise the generated Inno entries without compiling or installing.
        script = self.build / "installers" / "build-windows.py"
        build = script.parent / "build" / "windows-x64"
        src = build / "stage" / "Mica"
        (src / "Mica.vst3").mkdir(parents=True)
        (src / "Mica.clap").touch()
        (src / "Mica-vst.dll").touch()
        shutil.copyfile(Path(__file__).with_name(script.name), script)
        (self.build / "plugins.json").write_text(json.dumps({"plugins": [{"name": "Mica"}]}))
        installed = {}
        destinations = {}
        for tag, selected in [("v1", ("vst3", "clap", "vst2")), ("v2", ("clap",)),
                              ("v3", ("vst3", "clap", "vst2"))]:
            for file in FILES:
                (src / file).write_text(tag + file)
            notices = stage_notices(src, "Mica", tag, "fixture.zip", "")
            (build / "versions.json").write_text(json.dumps([
                {"name": "Mica", "tag": tag, "notices": notices}
            ]))
            with patch.object(sys, "argv", [str(script), tag]), patch("shutil.which", return_value="iscc"), \
                    patch("subprocess.run"):
                runpy.run_path(str(script))
            lines = (build / "suite.iss").read_text(encoding="utf-8").splitlines()
            entries = [line for line in lines if r"{app}\Licenses" in line]
            self.assertEqual(len(entries), 3 * len(FILES))
            for fmt in ("vst3", "clap", "vst2"):
                component = [line for line in lines if rf"Components: mica\{fmt};" in line]
                self.assertEqual(len(component), 3)
                self.assertNotIn(r"{app}\Licenses", component[0])
                for line in component:
                    self.assertIn("overwritereadonly", line.split("Flags: ")[1].split())
            for fmt in selected:
                # A locked binary may be skipped even though Setup processes
                # every notice entry. Keep the prior release available too.
                pair = [line for line in entries if rf"Components: mica\{fmt};" in line]
                dest = pair[0].split('DestDir: "')[1].split('"')[0]
                self.assertTrue(dest.startswith(rf"{{app}}\Licenses\Mica\{fmt}\release-{tag}-"))
                destinations[fmt, tag] = dest
                for file in FILES:
                    self.assertIn(rf'Source: "{src}\{file}"; DestDir: "{dest}"; '
                                  rf'Components: mica\{fmt}; Flags: ignoreversion overwritereadonly', pair)
                    installed[dest, file] = (src / file).read_text()
        self.assertEqual(len(set(destinations.values())), 7)
        for (fmt, tag), dest in destinations.items():
            for file in FILES:
                self.assertEqual(installed[dest, file], tag + file)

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
