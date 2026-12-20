#!/bin/sh
set -eu
cd "$(dirname "$0")/plugins"
[ "$(uname -m)" = x86_64 ] || { echo "Requires Linux x86_64" >&2; exit 1; }
scope=user mode=install formats=vst3 names=
for arg do
    case "$arg" in
        --system) scope=system ;;
        --uninstall) mode=remove ;;
        --all-formats) formats="vst3 clap vst2" ;;
        *[!A-Za-z0-9]*|'') echo "Invalid option or name: $arg" >&2; exit 1 ;;
        *) test -d "$arg/$arg.vst3" || { echo "Unknown plugin: $arg" >&2; exit 1; }
           names="$names $arg" ;;
    esac
done
if [ "$scope" = system ]; then
    [ "$(id -u)" = 0 ] || { echo "--system requires administrator privileges" >&2; exit 1; }
    docs=/usr/local/share/doc/epsilon-audio
    vst3=/usr/local/lib/vst3 clap=/usr/local/lib/clap vst=/usr/local/lib/vst
else
    [ "$(id -u)" != 0 ] || { echo "Use a regular account or specify --system" >&2; exit 1; }
    docs="${HOME:?}/.local/share/doc/epsilon-audio"
    vst3="$HOME/.vst3" clap="$HOME/.clap" vst="$HOME/.vst"
fi
# Replace only packaged files. Never remove a bundle tree or follow destination links.
copy_file() {
    parent=$(dirname "$2")
    path=$parent
    while [ "$path" != / ] && [ "$path" != . ]; do
        [ ! -L "$path" ] || { echo "Linked directory: $path" >&2; exit 1; }
        path=$(dirname "$path")
    done
    [ ! -L "$2" ] && [ ! -d "$2" ] || exit 1
    if [ "$mode" = remove ]; then
        if [ -f "$2" ] && cmp -s "$1" "$2"; then rm "$2"; fi
        return
    fi
    mkdir -p "$parent"
    tmp=$(mktemp "$parent/.epsilon.XXXXXX")
    trap 'rm -f "$tmp"' EXIT
    install -m "$3" "$1" "$tmp"
    mv -fT "$tmp" "$2"
    trap - EXIT
}
[ -n "$names" ] || names=$(printf '%s ' *)
for n in $names; do
    for fmt in $formats; do
        case "$fmt" in
            vst3) file="$n.vst3/Contents/x86_64-linux/$n.so"; dest=$vst3 ;;
            clap) file="$n.clap"; dest=$clap ;;
            vst2) file="$n-vst.so"; dest=$vst ;;
        esac
        copy_file "$n/$file" "$dest/$file" 755
        if [ "$mode" = remove ] && [ -e "$dest/$file" ]; then continue; fi
        for notice in LICENSE THIRD-PARTY-NOTICES.txt; do
            copy_file "$n/$notice" "$docs/$n/$fmt/$notice" 644
        done
        if [ "$mode" = remove ] && [ "$fmt" = vst3 ]; then
            base="$vst3/$n.vst3"
            rmdir "$base/Contents/x86_64-linux" "$base/Contents" "$base" 2>/dev/null || :
        fi
    done
done
echo "Done. Rescan plugins in your DAW."
