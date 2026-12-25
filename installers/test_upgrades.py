"""Offline installer regression checks. Run python3 installers/test_upgrades.py."""
import io
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch
import zipfile

from notices import FILES, stage_notices

HERE = Path(__file__).resolve().parent


class InstallerTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.scripts = self.root / "installers"
        self.scripts.mkdir()
        for filename in ("fetch.py", "build-linux.py", "notices.py"):
            shutil.copyfile(HERE / filename, self.scripts / filename)
        self.home = self.root / "home"
        self.docs = self.home / ".local/share/doc/epsilon-audio/Mica"

    def package(self, tag):
        build = self.scripts / "build/linux-x64"
        src = build / "stage/Mica"
        (src / "Mica.vst3").mkdir(parents=True, exist_ok=True)
        for file in ("Mica.vst3/marker", "Mica.clap", "Mica-vst.so", *FILES):
            (src / file).write_text(tag + file)
        notices = stage_notices(src, "Mica", tag, "fixture.zip", "")
        (build / "versions.json").write_text(json.dumps([
            {"name": "Mica", "tag": tag, "notices": notices}
        ]))
        result = subprocess.run([sys.executable, self.scripts / "build-linux.py", tag],
                                check=True, text=True, capture_output=True)
        archive = Path(result.stdout.strip())
        with tarfile.open(archive) as tar:
            tar.extractall(self.root, filter="data")
        return self.root / archive.name.removesuffix(".tar.gz") / "install.sh"

    def install(self, script, *args, success=True):
        result = subprocess.run([script, *args, "Mica"], env=dict(os.environ, HOME=str(self.home)),
                                capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode == 0, success, result.stderr)

    def releases(self):
        result = set()
        for file in self.docs.rglob("LICENSE"):
            tag = file.read_text().removesuffix("LICENSE")
            self.assertEqual((file.parent / FILES[1]).read_text(), tag + FILES[1])
            result.add(tag)
        return result

    @unittest.skipUnless(sys.platform == "linux" and os.geteuid() != 0, "needs ordinary Linux user")
    def test_partial_upgrade_and_retry(self):
        self.install(self.package("v1"))
        clap = self.home / ".clap/Mica.clap"
        clap.chmod(0o444)
        newer = self.package("v2")
        self.install(newer, success=False)
        self.assertEqual((self.home / ".vst3/Mica.vst3/marker").read_text(), "v2Mica.vst3/marker")
        self.assertEqual(clap.read_text(), "v1Mica.clap")
        self.assertEqual((self.home / ".vst/Mica-vst.so").read_text(), "v1Mica-vst.so")
        self.assertEqual(self.releases(), {"v1", "v2"})
        clap.chmod(0o644)
        self.install(newer)
        self.assertEqual(clap.read_text(), "v2Mica.clap")
        self.assertEqual(len(list(self.docs.rglob("LICENSE"))), 2)
        self.install(newer, "--uninstall")
        self.assertFalse(self.releases())

    @unittest.skipUnless(sys.platform == "linux" and os.geteuid() != 0, "needs ordinary Linux user")
    def test_failed_uninstall_keeps_notices(self):
        script = self.package("v1")
        self.install(script)
        folder = self.home / ".clap"
        folder.chmod(0o555)
        try:
            self.install(script, "--uninstall", success=False)
            self.assertTrue((folder / "Mica.clap").exists())
            self.assertEqual(self.releases(), {"v1"})
        finally:
            folder.chmod(0o755)
        self.install(script, "--uninstall")
        self.assertFalse(self.releases())
        self.assertFalse((folder / "Mica.clap").exists())

    @unittest.skipUnless(sys.platform == "linux", "needs Linux flock")
    def test_overlap_fails_before_mutating_the_same_scope(self):
        import fcntl
        old = self.package("v1")
        new = self.package("v2")
        self.install(old)
        fd = os.open(self.docs.parent, os.O_RDONLY)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            self.install(new, success=False)
            self.install(old, "--uninstall", success=False)
            self.assertEqual(self.releases(), {"v1"})
            self.assertEqual((self.home / ".clap/Mica.clap").read_text(), "v1Mica.clap")
        finally:
            os.close(fd)
        self.install(new)
        self.assertEqual(self.releases(), {"v1", "v2"})

    @unittest.skipUnless(sys.platform == "linux", "needs Linux installer")
    def test_reinstall_after_interrupted_cleanup(self):
        script = self.package("v1")
        self.install(script)
        release, = self.docs.glob("release-*")
        self.install(script, "--uninstall")
        # A previous installer stopped after deleting the files but before rmdir.
        release.mkdir()
        self.install(script)
        self.assertEqual(self.releases(), {"v1"})
        self.assertTrue((release / "version.json").is_file())
        (release / "LICENSE").write_text("different")
        self.install(script, success=False)
        self.assertEqual((release / "LICENSE").read_text(), "different")

    @unittest.skipUnless(sys.platform == "linux", "needs Linux installer")
    def test_interruption_after_retiring_release(self):
        script = self.package("v1")
        self.install(script)
        # Interrupt cleanup at the first notice deletion after binary removal.
        shim = self.root / "rm"
        shim.write_text("""#!/bin/sh
case "$2" in
  */.removing.*/LICENSE)
    flock -n "$PROBE" true && exit 99
    touch "$MARKER"
    exit 1 ;;
esac
exec /bin/rm "$@"
""")
        shim.chmod(0o755)
        marker = self.root / "locked-during-cleanup"
        with patch.dict(os.environ, PATH=str(self.root) + os.pathsep + os.environ["PATH"],
                        PROBE=str(self.docs.parent), MARKER=str(marker)):
            self.install(script, "--uninstall", success=False)
        self.assertTrue(marker.exists())
        self.assertFalse(list(self.docs.glob("release-*")))
        self.assertFalse((self.home / ".clap/Mica.clap").exists())
        self.install(script)
        self.assertFalse(list(self.docs.glob(".removing.*")))
        active, = self.docs.glob("release-*")
        self.assertEqual((active / "LICENSE").read_text(), "v1LICENSE")
        self.assertTrue((self.home / ".clap/Mica.clap").is_file())

    @unittest.skipUnless(sys.platform == "linux", "needs Linux installer")
    def test_cleanup_retry_targets_only_retired_notices(self):
        script = self.package("v1")
        self.install(script)
        retired = self.docs / ".removing.abc12345"
        retired.mkdir()
        (retired / "LICENSE").write_text("old")
        other = self.root / "other"
        other.mkdir()
        (other / "LICENSE").write_text("keep")
        (self.docs / ".removing.abcdefgh").symlink_to(other)
        self.install(script, "--uninstall")
        self.assertFalse(retired.exists())
        self.assertEqual((other / "LICENSE").read_text(), "keep")

    @unittest.skipUnless(sys.platform == "linux", "needs Linux flock")
    def test_system_lock_is_private_and_independent_of_public_docs(self):
        import fcntl
        script = self.package("v1")
        # Redirect all system paths into the fixture; no privilege changes.
        run = self.root / "run"
        run.mkdir()
        local = self.root / "local"
        text = script.read_text().replace("/usr/local/", str(local) + "/")
        self.assertIn("/run/epsilon-audio", text)
        script.write_text(text.replace("/run/epsilon-audio", str(run / "epsilon-audio")))
        docs = local / "share/doc/epsilon-audio"
        docs.mkdir(parents=True)
        fd = os.open(docs, os.O_RDONLY)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            self.install(script, "--system")
        finally:
            os.close(fd)
        lock, = run.iterdir()
        self.assertEqual(lock.stat().st_mode & 0o777, 0o700)
        fd = os.open(lock, os.O_RDONLY)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            self.install(script, "--system", "--uninstall", success=False)
            self.assertTrue((local / "lib/clap/Mica.clap").exists())
        finally:
            os.close(fd)
        self.install(script, "--system", "--uninstall")

    def test_collisions_stop_before_extraction(self):
        (self.root / "plugins.json").write_text(json.dumps({"plugins": [
            {"name": "Mica", "repo": "https://github.com/epsilon-records/mica"}
        ]}))
        for platform, alias in [("linux-x64", "./LICENSE"), ("linux-x64", "linux-x64/LICENSE"),
                                ("linux-x64", "../LICENSE"), ("windows-x64", "license."),
                                ("windows-x64", "nUl.txt"), ("windows-x64", "aux/data"),
                                ("windows-x64", "LPT¹.dat"), ("windows-x64", "x/COM9 .txt"),
                                ("windows-x64", "PRN"), ("windows-x64", "CON.log"),
                                ("macos-universal", "License"), ("linux-x64", "a/" * 64 + "leaf")]:
            with self.subTest(alias=alias):
                data = io.BytesIO()
                with zipfile.ZipFile(data, "w") as archive:
                    archive.writestr("LICENSE", "original")
                    archive.writestr(alias, "other")
                release = {"tag_name": "v1", "assets": [
                    {"name": f"Mica-{platform}.zip", "url": "https://fixture.invalid/archive"}
                ]}
                script = self.scripts / "fetch.py"
                with patch.object(sys, "argv", [str(script), platform]), \
                        patch("urllib.request.urlopen", side_effect=[
                            io.BytesIO(json.dumps(release).encode()), io.BytesIO(data.getvalue())]), \
                        patch.object(zipfile.ZipFile, "extractall") as extract:
                    with self.assertRaisesRegex(SystemExit, "ZIP"):
                        runpy.run_path(str(script))
                    extract.assert_not_called()


if __name__ == "__main__":
    unittest.main()
