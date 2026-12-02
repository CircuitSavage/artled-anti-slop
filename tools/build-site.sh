#!/usr/bin/env sh
# Assembles the GitHub Pages site: the showcase in site/ plus the live examples.
# Output: _site/ (not committed). Used by .github/workflows/pages.yml and for local previews:
#   sh tools/build-site.sh && npx serve _site
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/_site"
mkdir -p "$out"
# Empty the folder rather than deleting it, so a running preview server keeps working.
find "$out" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
cp -R "$root/site/." "$out/"
mkdir -p "$out/examples"
for d in "$root"/examples/*/; do
  name="$(basename "$d")"
  mkdir -p "$out/examples/$name"
  (cd "$d" && tar --exclude='./media/raw' -cf - .) | (cd "$out/examples/$name" && tar -xf -)
done
echo "Built $out"
