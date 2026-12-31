#!/usr/bin/env bash
# One command: cue markers → SFX bed → typecheck → master + checks. Never overwrites a render.
#   bash src/videos/lock-in-2027/build.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."
SLUG=lock-in-2027; OUT=renders/$SLUG; mkdir -p "$OUT"
npx tsx src/videos/$SLUG/markers.ts
python3 src/videos/$SLUG/make_sfx.py
npx tsc --noEmit
N=1; while ls "$OUT/${SLUG}_v$(printf %02d $N)"_* >/dev/null 2>&1; do N=$((N+1)); done
F="$OUT/${SLUG}_v$(printf %02d $N)_final-voice.mp4"; TMP="$OUT/.rendering_$N.mp4"
B=(); for c in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do [ -x "$c" ] && B=(--browser-executable="$c"); done
npx remotion render src/index.ts LockIn2027 "$TMP" --codec=h264 --crf=16 --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=95 \
  --color-space=bt709 --audio-codec=aac --audio-bitrate=320k --concurrency=100% --log=error "${B[@]}"
# Remotion attenuates mono sources by 3 dB; remix from the originals so the voice keeps its exact level.
bash src/videos/$SLUG/mux.sh "$TMP" "$F"
rm "$TMP"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt:format=duration,size -of default=nw=1 "$F"
echo "rendered $F"
