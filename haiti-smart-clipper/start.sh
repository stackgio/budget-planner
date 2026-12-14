#!/usr/bin/env bash
# Haiti Smart Clipper — local startup script.
# Creates the Python virtualenv and installs dependencies on first run,
# then starts the FastAPI backend (port 8000) and the Next.js dashboard (port 3000).
#
#   ./start.sh            development mode (hot reload)
#   ./start.sh --prod     production build of the dashboard (faster pages)
#
# Environment overrides: BACKEND_PORT, FRONTEND_PORT, HOST (bind address, default 127.0.0.1), PYTHON.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"
VENV="${VENV:-$BACKEND/.venv}"
PYTHON="${PYTHON:-python3}"
HOST="${HOST:-127.0.0.1}"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"
MODE="dev"
[[ "${1:-}" == "--prod" ]] && MODE="prod"

need() { command -v "$1" >/dev/null 2>&1 || { echo "ERROR: '$1' is not installed. $2" >&2; exit 1; }; }
need "$PYTHON" "Install Python 3.10+."
need node "Install Node.js 20+ (https://nodejs.org)."
need npm "Install Node.js 20+ (https://nodejs.org)."
need ffmpeg "Install FFmpeg: 'sudo apt install ffmpeg' / 'brew install ffmpeg' / https://ffmpeg.org/download.html"
need ffprobe "FFprobe ships with FFmpeg."

# ---- backend ----
if [[ ! -x "$VENV/bin/python" ]]; then
  echo ">> Creating Python virtualenv in $VENV"
  "$PYTHON" -m venv "$VENV"
fi
REQ_STAMP="$VENV/.requirements.sha"
REQ_HASH="$(sha256sum "$BACKEND/requirements.txt" | cut -d' ' -f1)"
if [[ ! -f "$REQ_STAMP" || "$(cat "$REQ_STAMP")" != "$REQ_HASH" ]]; then
  echo ">> Installing Python dependencies"
  "$VENV/bin/pip" install --upgrade pip >/dev/null
  "$VENV/bin/pip" install -r "$BACKEND/requirements.txt"
  echo "$REQ_HASH" > "$REQ_STAMP"
fi
[[ -f "$BACKEND/.env" ]] || { cp "$BACKEND/.env.example" "$BACKEND/.env"; chmod 600 "$BACKEND/.env"; echo ">> Created backend/.env from the example"; }

# ---- frontend ----
if [[ ! -d "$FRONTEND/node_modules" || "$FRONTEND/package.json" -nt "$FRONTEND/node_modules" ]]; then
  echo ">> Installing dashboard dependencies"
  (cd "$FRONTEND" && npm install --no-fund --no-audit && touch node_modules)
fi
export NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-http://$([[ "$HOST" == "0.0.0.0" ]] && echo localhost || echo "$HOST"):$BACKEND_PORT}"
export HSC_CORS_ORIGINS="${HSC_CORS_ORIGINS:-http://localhost:$FRONTEND_PORT,http://127.0.0.1:$FRONTEND_PORT}"

PIDS=()
cleanup() { echo; echo ">> Stopping"; for p in "${PIDS[@]}"; do kill "$p" 2>/dev/null || true; done; wait 2>/dev/null || true; }
trap cleanup EXIT INT TERM

echo ">> Backend:   http://$HOST:$BACKEND_PORT  (API docs at /docs)"
(cd "$BACKEND" && exec "$VENV/bin/python" -m uvicorn app.main:app --host "$HOST" --port "$BACKEND_PORT") &
PIDS+=($!)

echo ">> Dashboard: http://localhost:$FRONTEND_PORT"
if [[ "$MODE" == "prod" ]]; then
  (cd "$FRONTEND" && npm run build && exec npx next start -H "$HOST" -p "$FRONTEND_PORT") &
else
  (cd "$FRONTEND" && exec npx next dev -H "$HOST" -p "$FRONTEND_PORT") &
fi
PIDS+=($!)

wait -n "${PIDS[@]}"
