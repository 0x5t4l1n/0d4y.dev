#!/usr/bin/env bash
# Rebuilds the hero model: outlines -> Blender -> compressed GLB in public/models. Needs uv and Blender (flatpak or PATH).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d "$here/.build.XXXX")"
trap 'rm -rf "$tmp"' EXIT
uv run --with shapely "$here/glyphs.py" "$tmp/glyphs.json" "$here/../src/data/glyph-paths.json"
if command -v blender >/dev/null; then blender=(blender)
else blender=(flatpak run "--filesystem=$here" --command=blender org.blender.Blender); fi
"${blender[@]}" -b --python-exit-code 1 --python "$here/build_rig.py" -- "$tmp/glyphs.json" "$tmp"
npx --yes @gltf-transform/cli@4.5.1 optimize "$tmp/rig.raw.glb" "$here/../public/models/0d4y-rig.glb" \
  --compress meshopt --join false --flatten false --instance false --palette false --simplify false
mv "$tmp/0d4y-rig.blend" "$tmp/preview.png" "$here/"
