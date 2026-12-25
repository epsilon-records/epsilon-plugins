#!/usr/bin/env python3
"""Linux: one tar.gz holding every staged plugin plus an install script.

    python3 installers/build-linux.py <suite version>     (after fetch.py linux-x64)
"""
import json, os, shutil, sys, tarfile

from notices import suite_notices

here = os.path.dirname(os.path.abspath(__file__))
version = sys.argv[1]
stage = os.path.join(here, "build", "linux-x64", "stage")
name = f"Epsilon-Audio-Suite-{version}-linux-x64"
root = os.path.join(here, "build", "out", name)
shutil.rmtree(root, ignore_errors=True); os.makedirs(root)
shutil.copyfile(suite_notices(stage), os.path.join(root, "LICENSES.txt"))
# Retain the tag and notice hashes with each installed release.
os.mkdir(os.path.join(root, "versions"))
with open(os.path.join(stage, "..", "versions.json"), encoding="utf-8") as manifest:
    for entry in json.load(manifest):
        with open(os.path.join(root, "versions", entry["name"] + ".json"), "w") as record:
            json.dump(entry, record, sort_keys=True)
for plugin in sorted(os.listdir(stage)):
    shutil.copytree(os.path.join(stage, plugin), os.path.join(root, "plugins", plugin), symlinks=True)

script = r'''#!/bin/sh
# Epsilon Audio Suite for Linux: installs the plugins you name (or all of them).
#   ./install.sh                     every plugin, for this user (~/.vst3, ~/.clap, ~/.vst)
#   ./install.sh Obsidian Mica       just those
#   sudo ./install.sh --system       every plugin, for all users (/usr/local/lib/vst3, clap, vst)
#   ./install.sh --uninstall [names] remove them again
set -e
cd "$(dirname "$0")/plugins"
mode=install; scope=user
for a in "$@"; do case "$a" in --system) scope=system;; --uninstall) mode=uninstall;; esac; done
if [ $scope = system ]; then docs=/usr/local/share/doc/epsilon-audio; vst3=/usr/local/lib/vst3; clap=/usr/local/lib/clap; vst=/usr/local/lib/vst
else docs="$HOME/.local/share/doc/epsilon-audio"; vst3="$HOME/.vst3"; clap="$HOME/.clap"; vst="$HOME/.vst"; fi
names=""
for a in "$@"; do case "$a" in --*) ;; *) names="$names $a";; esac; done
[ -n "$names" ] || names="$(ls)"
# Lock the stable scope directory through both binary and notice changes.
if [ "$scope" = system ]; then
  # The documentation is public. Keep the system lock under a private
  # directory in /run so readers cannot hold it across a system upgrade.
  lock=/run/epsilon-audio-installer
  mkdir -m 700 "$lock" 2>/dev/null || {
    [ -d "$lock" ] && [ ! -L "$lock" ] && [ "$(stat -c '%u:%a' "$lock")" = "$(id -u):700" ] ||
      { echo "Invalid system lock directory: $lock" >&2; exit 1; }
  }
else
  lock=$docs
  mkdir -p "$lock"
fi
exec 9<"$lock"
flock -n 9 || { echo "Cannot lock $lock for installation or removal" >&2; exit 1; }

clean_retired() {
  for dir in "$docs/$n"/.removing.????????; do
    [ -d "$dir" ] && [ ! -L "$dir" ] || continue
    rm -f "$dir/LICENSE" "$dir/THIRD-PARTY-NOTICES.txt" "$dir/version.json"
    rmdir "$dir"
  done
}
mkdir -p "$vst3" "$clap" "$vst"
for n in $names; do
  case "$n" in *[!A-Za-z0-9_-]*) echo "invalid plugin name"; exit 1;; esac
  [ -d "$n" ] || { echo "no plugin called $n (have: $(ls | tr '\n' ' '))"; exit 1; }
  # A previous removal may have stopped after moving the notice directory.
  clean_retired
  if [ $mode = install ]; then
    mkdir -p "$docs/$n"
    # A failed upgrade can leave formats from different releases installed.
    # Publish a complete notice pair before copying any of the new binaries.
    record="../versions/$n.json"
    digest=$(sha256sum < "$record")
    release="$docs/$n/release-${digest%% *}"
    # Older uninstallers could strand an empty directory after removing
    # version.json. Never discard an existing notice to repair that case.
    if [ -d "$release" ] && [ ! -e "$release/version.json" ]; then
      rmdir "$release"
    fi
    if [ -d "$release" ]; then
      cmp "$record" "$release/version.json"
      cmp "$n/LICENSE" "$release/LICENSE"
      cmp "$n/THIRD-PARTY-NOTICES.txt" "$release/THIRD-PARTY-NOTICES.txt"
    else
      tmp=$(mktemp -d "$docs/$n/.notices.XXXXXXXX")
      trap 'rm -rf "$tmp"' EXIT
      cp "$record" "$tmp/version.json"
      cp "$n/LICENSE" "$n/THIRD-PARTY-NOTICES.txt" "$tmp/"
      chmod 755 "$tmp"
      mv -T "$tmp" "$release"
      trap - EXIT
    fi
    rm -rf "$vst3/$n.vst3"; cp -R "$n/$n.vst3" "$vst3/"
    cp "$n/$n.clap" "$clap/"; cp "$n/$n-vst.so" "$vst/"
    echo "installed $n"
  else
    rm -rf "$vst3/$n.vst3" "$clap/$n.clap" "$vst/$n-vst.so"
    # set -e keeps every notice if any binary removal fails.
    for release in "$docs/$n"/release-*; do
      [ -f "$release/version.json" ] || continue
      # Retire the entire record atomically before deleting any file.
      # An interruption can only leave an inactive cleanup directory.
      retired=$(mktemp -d "$docs/$n/.removing.XXXXXXXX")
      mv -T "$release" "$retired"
    done
    clean_retired
    rm -f "$docs/$n/LICENSE" "$docs/$n/THIRD-PARTY-NOTICES.txt"
    echo "removed $n"
  fi
done
echo "Done. Rescan plugins in your DAW. Manuals: $(pwd)/<plugin>/<plugin>-Manual.html"
'''
path = os.path.join(root, "install.sh"); open(path, "w").write(script)
os.chmod(path, 0o755)
open(os.path.join(root, "README.txt"), "w").write(
    f"Epsilon Audio Suite {version} for Linux (x86_64)\n\nRun ./install.sh to install every plugin for your user (requires flock),\n"
    "./install.sh Obsidian Mica to install some, or sudo ./install.sh --system for all users.\n"
    "./install.sh --uninstall removes them. See LICENSES.txt for each bundled version and its notices.\n")
tgz = os.path.join(here, "build", "out", name + ".tar.gz")
with tarfile.open(tgz, "w:gz") as t: t.add(root, arcname=name)
shutil.rmtree(root)
print(tgz)
