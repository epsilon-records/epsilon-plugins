import contextlib
import hashlib
import io
import json
import shutil
import plistlib
import struct
import tempfile
import unittest
from pathlib import Path

import macos_preflight as check


def universal():
    data = bytearray(struct.pack(">II", 0xCAFEBABE, 2))
    for index, cpu in enumerate(sorted(check.CPUS)):
        data.extend(struct.pack(">5I", cpu, 0, 48 + index * 40, 40, 3))
    for cpu in sorted(check.CPUS):
        data.extend(struct.pack("<10I", 0xFEEDFACF, cpu, 0, 6, 1, 8, 0, 0, 1, 8))
    return data


class Preflight(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.contents = self.root / "Test.vst3/Contents"
        self.binary = self.contents / "MacOS/Test"
        self.binary.parent.mkdir(parents=True)
        self.binary.write_bytes(universal())
        self.binary.chmod(0o755)
        self.info = self.contents / "Info.plist"
        self.metadata = dict(CFBundleExecutable="Test", CFBundleIdentifier="com.epsilonrecords.test",
                             CFBundlePackageType="BNDL", CFBundleVersion="1.0")
        self.info.write_bytes(plistlib.dumps(self.metadata))
        self.hashes = {}
        for file in check.NOTICES:
            (self.root / file).write_bytes(file.encode())
            self.hashes[file] = hashlib.sha256(file.encode()).hexdigest()

    def inspect(self):
        check.check_stage(self.root, "Test", ["vst3"], self.hashes, set())

    def test_nested_order(self):
        lib = self.contents / "Frameworks/lib.dylib"
        lib.parent.mkdir()
        lib.write_bytes(universal())
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            self.inspect()
        self.assertIn(f"{lib} -> {self.contents.parent}", output.getvalue())
        lib.rename(self.contents / "hidden")
        with self.assertRaisesRegex(ValueError, "nested code"):
            self.inspect()

    def test_incomplete_suite(self):
        stage = self.root / "stage"
        stage.mkdir()
        (self.root / "versions.json").write_text(json.dumps([]))
        with self.assertRaisesRegex(ValueError, "inventory mismatch"):
            check.suite(stage)

    def test_duplicate_identifier(self):
        shutil.copytree(self.contents.parent, self.root / "Test.clap")
        with self.assertRaisesRegex(ValueError, "duplicate identifier"):
            check.check_stage(self.root, "Test", ["vst3", "clap"], self.hashes, set())

    def test_missing_vst3(self):
        with self.assertRaisesRegex(ValueError, "missing VST3"):
            check.check_stage(self.root, "Test", ["clap"], self.hashes, set())

    def test_bad_headers(self):
        for pos in (0, 8, 16, 20, 28, 48, 52, 60, 84):
            data = universal()
            data[pos] ^= 0x80
            with self.subTest(pos=pos), self.assertRaises(ValueError):
                check.universal(data)

    def test_notices(self):
        path = self.root / "LICENSE"
        path.write_text("changed")
        with self.assertRaisesRegex(ValueError, "mismatched"):
            self.inspect()
        path.unlink()
        with self.assertRaisesRegex(ValueError, "missing"):
            self.inspect()

    def test_bundle(self):
        for key in self.metadata:
            self.info.write_bytes(plistlib.dumps({**self.metadata, key: "../other"}))
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.inspect()

    def test_link(self):
        (self.root / "link").symlink_to(self.binary)
        with self.assertRaisesRegex(ValueError, "link"):
            self.inspect()

    def test_receipt(self):
        path = self.root / "Test.pkg"
        path.write_bytes(b"fixture")
        sub = dict(status="Accepted", id="12345678-1234-1234-1234-123456789abc")
        log = dict(status="Accepted", jobId=sub["id"], statusCode=0, archiveFilename=path.name,
                   sha256=hashlib.sha256(path.read_bytes()).hexdigest())
        check.acceptance(path, sub, log)
        for key in log:
            with self.subTest(key=key), self.assertRaises(ValueError):
                check.acceptance(path, sub, {**log, key: "Invalid"})
        path.write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError, "digest"):
            check.acceptance(path, sub, log)


if __name__ == "__main__":
    unittest.main()
