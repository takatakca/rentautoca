#!/usr/bin/env bash
# One-shot derived asset generator for the isolated C branch.
set -euo pipefail

out="public/images/rentauto"
mkdir -p "$out"

if ! ffmpeg -hide_banner -encoders 2>/dev/null | grep -q "libwebp"; then
  echo "ffmpeg libwebp encoder unavailable" >&2
  exit 1
fi
if ! ffmpeg -hide_banner -encoders 2>/dev/null | grep -q "libaom-av1"; then
  echo "ffmpeg libaom-av1 encoder unavailable" >&2
  exit 1
fi
if ! ffmpeg -hide_banner -muxers 2>/dev/null | grep -Eq "[[:space:]]avif[[:space:]]"; then
  echo "ffmpeg AVIF muxer unavailable" >&2
  exit 1
fi

assets=(hero-road hero-mobile loc-montreal loc-quebec loc-laval loc-yul)
widths=(640 960 1280)

for stem in "${assets[@]}"; do
  input="src/assets/${stem}.jpg"
  test -f "$input"
  for width in "${widths[@]}"; do
    webp="$out/${stem}-${width}.webp"
    avif="$out/${stem}-${width}.avif"

    ffmpeg -hide_banner -loglevel error -y -i "$input"       -vf "scale='min(${width},iw)':-2" -frames:v 1       -c:v libwebp -quality 78 -compression_level 6 "$webp"

    ffmpeg -hide_banner -loglevel error -y -i "$input"       -vf "scale='min(${width},iw)':-2" -frames:v 1       -c:v libaom-av1 -still-picture 1 -crf 35 -cpu-used 6       -pix_fmt yuv420p -f avif "$avif"

    test -s "$webp"
    test -s "$avif"
  done
done

printf 'source=%s\n' "$(git rev-parse HEAD)" > "$out/.generated-version"
find "$out" -type f -maxdepth 1 -printf '%f %s bytes\n' | sort
