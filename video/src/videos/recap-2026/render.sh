#!/usr/bin/env bash
# Full export, never overwrites. Usage (from video/): bash src/videos/recap-2026/render.sh
# Out: renders/recap-2026/recap-2026_vNN.mp4 = 1080x1920, 60 fps, H.264 High bt709 yuv420p, 48 kHz AAC 320k, faststart
set -euo pipefail
S=recap-2026; O=renders/$S; mkdir -p $O; N=1; while [ -e $O/${S}_v$(printf %02d $N).mp4 ]; do N=$((N+1)); done
OUT=$O/${S}_v$(printf %02d $N).mp4; W=$(mktemp -d); P=public/voice/$S/props.json
B=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true); BF=${B:+--browser-executable=$B}
npx tsc --noEmit
npx tsx src/videos/$S/markers.ts
npx remotion render src/index.ts Recap2026 $W/mix.wav --config=src/videos/recap-2026/audio.config.ts --props=$P --codec=wav --log=error $BF
npx remotion render src/index.ts Recap2026 $W/v.mp4 --props=$P --muted --codec=h264 --crf=15 --pixel-format=yuv420p --color-space=bt709 --image-format=jpeg --jpeg-quality=96 --concurrency=4 --log=error $BF
ffmpeg -v error -i $W/v.mp4 -i $W/mix.wav -map 0:v -map 1:a -c:v copy -af "aresample=192000,alimiter=limit=0.84:attack=3:release=80:level=false:latency=true,aresample=48000" -c:a aac -b:a 320k -ar 48000 -movflags +faststart $OUT
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,color_space,sample_rate,channels,bit_rate,nb_frames,duration -of default=nw=1 $OUT
ffmpeg -hide_banner -i $OUT -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):" 
echo "$OUT"
