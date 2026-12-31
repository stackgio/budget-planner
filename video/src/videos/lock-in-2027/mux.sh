#!/usr/bin/env bash
# mux.sh <picture.mp4> <out.mp4>: voice at 0 dB + SFX bed, picture copied untouched.
set -euo pipefail
M=public/motion/lock-in-2027
read -r L V <<<"$(node -p 'const j=require("./'$M'/markers.json"); j.loopSec+" "+j.sfxVolume')"
ffmpeg -v error -n -i "$1" -i public/voice/lock-in-2027/voice.mp3 -i $M/sfx.wav -filter_complex \
  "[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[2:a]pan=stereo|c0=c0|c1=c0,volume=$V[s];[v][s]amix=inputs=2:normalize=0:duration=longest,apad,atrim=0:$L[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -movflags +faststart "$2"
