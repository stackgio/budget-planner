#!/usr/bin/env bash
# Fast 10 fps half-size preview + contact sheets. Usage (from video/): bash src/videos/recap-2026/preview.sh <outdir>
set -euo pipefail; O="$1"; mkdir -p "$O"
B=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)
npx tsc --noEmit
npx remotion render src/index.ts Recap2026 "$O/prev.mp4" --props=public/voice/recap-2026/props.json --scale=0.5 --every-nth-frame=6 --muted --crf=20 --log=error ${B:+--browser-executable=$B}
ffmpeg -v error -y -i "$O/prev.mp4" -vf "setpts=N/10/TB,fps=10,select='not(mod(n,4))',scale=270:-1,drawtext=text='%{pts\:flt}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black,tile=10x4" -fps_mode passthrough "$O/s_%d.png"
