#!/usr/bin/env bash
# Run at the start of every scheduled session (containers are fresh).
set -e
ROOT="$(git rev-parse --show-toplevel)"
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper
[ -d "$ROOT/video/node_modules" ] || (cd "$ROOT/video" && npm install --no-audit --no-fund >/dev/null)
echo "export SWG_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
echo "# Remotion: pass --browser-executable=\$SWG_CHROME (it cannot download its own browser here)"
echo "setup ok"
