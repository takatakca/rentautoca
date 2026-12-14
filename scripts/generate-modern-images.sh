#!/usr/bin/env bash
# One-shot derived asset generator for the isolated C branch.
set -euo pipefail

out="public/images/rentauto"
mkdir -p "$out"

for binary in ffmpeg cwebp avifenc; do
  if ! command -v "$binary" >/dev/null 2>&1; then
    echo "$binary unavailable" >&2
    exit 1
  fi
done

assets=(hero-road hero-mobile loc-montreal loc-quebec loc-laval loc-yul)
widths=(640 960 1280)
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

for stem in "${assets[@]}"; do
  input="src/assets/${stem}.jpg"
  test -s "$input"

  for width in "${widths[@]}"; do
    resized="$tmpdir/${stem}-${width}.png"
    webp="$out/${stem}-${width}.webp"
    avif="$out/${stem}-${width}.avif"

    ffmpeg -hide_banner -loglevel error -y -i "$input" \
      -vf "scale='min(${width},iw)':-2" -frames:v 1 "$resized"

    cwebp -quiet -mt -m 6 -q 78 "$resized" -o "$webp"

    # Ubuntu Noble libavif-bin 1.0.4 uses quantizer bounds rather than -q.
    avifenc --jobs all --min 20 --max 32 "$resized" "$avif" >/dev/null

    test -s "$webp"
    test -s "$avif"
  done
done

printf 'source=%s\n' "$(git rev-parse HEAD)" > "$out/.generated-version"
find "$out" -maxdepth 1 -type f -printf '%f %s bytes\n' | sort
