#!/usr/bin/env bash
# 60 fps master in 4K (2160x3840), plus a 1080x1920 version downsampled from it. Run from video/. Never overwrites.
# (scripts/motion/render.sh is fixed at 30 fps.)  Usage: bash src/videos/invest-100-2027/render.sh [scale=2]
set -euo pipefail
SLUG=invest-100-2027; SCALE="${1:-2}"; OUT="renders/$SLUG"; mkdir -p "$OUT"
N=1; while ls "$OUT"/${SLUG}_v$(printf %02d $N)_* >/dev/null 2>&1; do N=$((N+1)); done; V=$(printf %02d $N)
B=(); for c in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do [ -x "$c" ] && B=(--browser-executable="$c"); done
npx tsc --noEmit
M="$OUT/${SLUG}_v${V}_4k60.mp4"; [ "$SCALE" = 1 ] && M="$OUT/${SLUG}_v${V}_1080p60.mp4"
npx remotion render src/index.ts Invest100In2027 "$M" --props=public/voice/$SLUG/props.json --scale="$SCALE" --codec=h264 --crf=17 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=94 --color-space=bt709 --audio-codec=aac --audio-bitrate=320k --concurrency=4 --log=error "${B[@]}"
[ "$SCALE" = 1 ] || ffmpeg -v error -i "$M" -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "$OUT/${SLUG}_v${V}_1080p60.mp4"
ls -la "$OUT"
