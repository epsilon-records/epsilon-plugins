#!/bin/sh
# Exercise the packaged installer in an isolated home.
set -eu
[ "$(id -u)" != 0 ] || exit 1
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
tar xzf "$1" -C "$work"
export HOME="$work/test home"
cd "$work"/Epsilon-*
./install.sh
test "$(find "$HOME/.vst3" -name '*.so' | wc -l)" -eq 15
test ! -e "$HOME/.clap" && test ! -e "$HOME/.vst"
touch "$HOME/.vst3/Mica.vst3/my-preset" "$HOME/.vst3/other"
./install.sh --all-formats Mica
test -x "$HOME/.clap/Mica.clap"
test -x "$HOME/.vst/Mica-vst.so"
./install.sh --uninstall --all-formats Mica
test -f "$HOME/.vst3/Mica.vst3/my-preset"
test -f "$HOME/.vst3/other"
test ! -e "$HOME/.clap/Mica.clap"
test "$(find "$HOME/.vst3" -name '*.so' | wc -l)" -eq 14
if ./install.sh ../Mica; then exit 1; fi
if ./install.sh --system; then exit 1; fi
