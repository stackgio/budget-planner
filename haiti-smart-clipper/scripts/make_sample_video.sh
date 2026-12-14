#!/usr/bin/env bash
# Builds a real test video with Haitian Creole speech (espeak-ng "ht" voice) for local testing.
# Usage: scripts/make_sample_video.sh [output.mp4]
set -euo pipefail
OUT="${1:-sample_kreyol_news.mp4}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
command -v espeak-ng >/dev/null || { echo "espeak-ng is required (apt install espeak-ng / brew install espeak-ng)"; exit 1; }

say() { espeak-ng -v ht -s 140 -w "$WORK/$1.wav" "$2"; ffmpeg -loglevel error -y -i "$WORK/$1.wav" -ar 48000 -ac 2 "$WORK/$1.n.wav"; }
silence() { ffmpeg -loglevel error -y -f lavfi -t "$2" -i anullsrc=r=48000:cl=stereo "$WORK/$1.n.wav"; }

say p1 "Bonjou tout moun, byenveni nan emisyon nouvèl la. Pa bliye abòne nan chèn nan epi klike sou kloch la."
silence g1 1.5
say p2 "Lapolis nasyonal la anonse jodi a ke li arete twa sispèk nan zafè kidnaping nan Pòtoprens. Pòtpawòl lapolis la di ke ankèt la ap kontinye e lòt arestasyon ka fèt nan semèn kap vini an."
silence g2 1.5
say p3 "Minis lasante a deklare ke gouvènman an pral louvri senk nouvo sant sante nan depatman Nò a avan fen mwa a. Li di ke chak sant pral gen doktè ak enfimyè disponib vennkatrè sou vennkat."
silence g3 6
say p4 "Yon temwen di li te wè machin lapolis yo rive bonè nan maten. Sepandan, enfòmasyon sa a poko verifye."
silence g4 1
say p5 "Mèsi paske nou te suiv nou. Pataje videyo a ak zanmi nou."

for part in p1 g1 p2 g2 p3 g3 p4 g4 p5; do echo "file '$WORK/$part.n.wav'"; done > "$WORK/list.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$WORK/list.txt" -c:a pcm_s16le "$WORK/speech.wav"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WORK/speech.wav")
ffmpeg -loglevel error -y -f lavfi -i "testsrc2=size=1280x720:rate=30:duration=${DUR}" -i "$WORK/speech.wav" \
  -vf "drawtext=font=Sans:text='HSC TEST %{pts\:hms}':fontsize=48:fontcolor=white:box=1:boxcolor=black@0.6:x=40:y=40" \
  -c:v libx264 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 128k -shortest "$OUT"
echo "Wrote $OUT ($(printf '%.1f' "$DUR") s)"
