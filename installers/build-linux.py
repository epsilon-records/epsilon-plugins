#!/usr/bin/env python3
"""Linux: one tar.gz holding every staged plugin plus an install script.

    python3 installers/build-linux.py <suite version>     (after fetch.py linux-x64)
"""
import os, shutil, stat, sys, tarfile

from notices import suite_notices

here = os.path.dirname(os.path.abspath(__file__))
version = sys.argv[1]
stage = os.path.join(here, "build", "linux-x64", "stage")
name = f"Epsilon-Audio-Suite-{version}-linux-x64"
root = os.path.join(here, "build", "out", name)
shutil.rmtree(root, ignore_errors=True); os.makedirs(root)
shutil.copyfile(suite_notices(stage), os.path.join(root, "LICENSES.txt"))
for plugin in sorted(os.listdir(stage)):
    shutil.copytree(os.path.join(stage, plugin), os.path.join(root, "plugins", plugin), symlinks=True)

shutil.copyfile(os.path.join(here, "install.sh"), os.path.join(root, "install.sh"))
os.chmod(os.path.join(root, "install.sh"), 0o755)
open(os.path.join(root, "README.txt"), "w").write(
    f"Epsilon Audio Suite {version} for Linux (x86_64)\n\nRun ./install.sh to install all VST3s for your user,\n"
    "./install.sh Obsidian Mica to install some, or sudo ./install.sh --system for all users.\n"
    "Add --all-formats for CLAP and VST2. Repeat the same options with --uninstall to remove matching files. See LICENSES.txt for each bundled version and its notices.\n")
tgz = os.path.join(here, "build", "out", name + ".tar.gz")
with tarfile.open(tgz, "w:gz") as t: t.add(root, arcname=name)
shutil.rmtree(root)
print(tgz)
