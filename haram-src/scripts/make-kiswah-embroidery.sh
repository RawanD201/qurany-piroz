#!/bin/sh
# Draws src/assets/kiswah/embroidery.webp from src/data/kiswah-plan.ts (macOS only: it sets the
# letters in the system's Diwan Thuluth). Needs swiftc, Node 23.6 or later, cwebp and dwebp. The
# dedication panel is the photograph kiswah-dedication.webp (CC0, see ASSETS_LICENSES.md).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
node "$here/kiswah-plan-json.mjs" > "$work/plan.json"
swiftc -O "$here/make-kiswah-embroidery.swift" -o "$work/embroider"
dwebp -quiet "$here/kiswah-dedication.webp" -o "$work/dedication.png"
"$work/embroider" "$work/plan.json" "$work/dedication.png" "$work/embroidery.png"
cwebp -quiet -q 64 -m 6 "$work/embroidery.png" -o "$here/../src/assets/kiswah/embroidery.webp"
ls -l "$here/../src/assets/kiswah/embroidery.webp"
