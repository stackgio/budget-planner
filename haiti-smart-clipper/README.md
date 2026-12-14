# Haiti Smart Clipper

A local-first AI video clipping workstation for Haitian Creole news content: long interviews, press conferences, podcasts and livestream replays.

Upload a video or paste a YouTube, Facebook or TikTok link. The app then:

1. transcribes the video with **Faster-Whisper**, Haitian Creole first, keeping French, English and mixed speech as spoken (nothing is translated),
2. reads the transcript with **Claude or OpenAI** in two passes (discovery, then editorial refinement) to recommend complete, newsworthy clips,
3. lets you preview, edit, split, merge and reorder clips on a waveform timeline,
4. exports frame-accurate **MP4 packages** with **FFmpeg** (1920×1080, 30 fps, H.264/AAC 48 kHz), one per clip or combined into a single video.

Everything runs on your computer. Media, transcripts, the SQLite database and exports stay in a local folder. The app never publishes anything.

![Workspace](docs/screenshots/05-selection.png)

---

## Requirements

| | Version | Notes |
|---|---|---|
| Python | 3.10+ (tested on 3.13) | backend |
| Node.js | 20+ (tested on 22) | dashboard |
| FFmpeg + FFprobe | 5+ (built with libx264, libass) | `sudo apt install ffmpeg` · `brew install ffmpeg` · Windows: https://ffmpeg.org/download.html |
| Disk | a few GB | Whisper `large-v3` is about 3 GB and downloads automatically on first use |
| GPU (optional) | NVIDIA with CUDA 12 + cuDNN 9 | Transcription runs about 5–10× faster. CPU works too. |

## Quick start

```bash
cd haiti-smart-clipper
cp backend/.env.example backend/.env     # optional; start.sh does this for you
./start.sh                                # first run creates backend/.venv and installs everything
```

Open **http://localhost:3000**. The API runs on http://localhost:8000, with interactive docs at `/docs`.

`./start.sh --prod` builds the dashboard for production, which makes pages faster. You can override the ports with `BACKEND_PORT`, `FRONTEND_PORT` and `HOST`.

### Manual start (two terminals)

```bash
# terminal 1: backend
cd backend
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000

# terminal 2: dashboard
cd frontend
npm install
npm run dev            # or: npm run build && npm start
```

If the backend runs anywhere other than `http://<same host>:8000`, set `NEXT_PUBLIC_API_URL` for the dashboard. Also add the dashboard's origin to `HSC_CORS_ORIGINS` in `backend/.env`.

## Configuration

**API keys** live only in `backend/.env`, which git ignores. You can edit that file directly or paste a key in **Settings → AI analysis**; either way the key is stored in `backend/.env` with `chmod 600`. See [`backend/.env.example`](backend/.env.example) for every variable:

- `ANTHROPIC_API_KEY`: Claude (default provider, model `claude-opus-5-5`)
- `OPENAI_API_KEY`: OpenAI (model configurable)
- `HF_TOKEN`: optional, for speaker identification (see below)
- `HSC_DATA_DIR`: where media, cache, exports and `clipper.db` are stored (default `backend/data`)

**Everything else** is set in the dashboard's **Settings** page and stored in SQLite:

- AI provider, model and effort
- Whisper model, CPU/GPU and transcription language (default: *auto-detect, prefer Haitian Creole*)
- number of clips, minimum duration, optional maximum duration (**unlimited by default**) and importance threshold
- export preset (YouTube 1080p or original quality), bitrate (8–12 Mbps) and export folder
- subtitle size and position, logo, intro and outro videos
- storage limit

### Without an AI key

If no key is configured, the analysis falls back to a **local heuristic**. It scores keywords, numbers, names and pauses, and detects greetings, subscribe requests, ads and silence. Clips from this fallback are labelled "Heuristic" and "Not verified". The UI tells you clearly that no AI was used, and it never generates fake summaries or verification labels.

### GPU

Set **Settings → Processing device** to *Auto* or *GPU (CUDA)*. Faster-Whisper needs the CUDA 12 cuBLAS and cuDNN 9 libraries. One way to get them is `pip install nvidia-cublas-cu12 nvidia-cudnn-cu12==9.*`. The Settings page shows how many CUDA devices the backend can see.

### Speaker identification (optional)

1. `pip install pyannote.audio` inside the backend virtualenv.
2. Accept the terms for `pyannote/speaker-diarization-3.1` on Hugging Face.
3. Put a read token in `HF_TOKEN` in `backend/.env`.
4. Turn on **Settings → Speaker identification**.

If the token or the package is missing, transcription still works, and the job result says why speakers were skipped.

## How it works

| Stage | What happens |
|---|---|
| **Ingest** | Uploads (MP4/MOV/MKV/WebM/M4V, several at once, several hours long) stream to disk and are hashed for duplicate detection. Public YouTube, Facebook and TikTok links are downloaded with `yt-dlp`, without cookies and without bypassing access controls. A link that fails shows a clear reason and an *Upload the file manually instead* button. Live streams that are still running are refused until a replay exists. |
| **Processing** | FFprobe metadata, a thumbnail, waveform peaks, and a 720p browser-preview proxy when the source codec can't play in a browser. |
| **Transcription** | Faster-Whisper with word timestamps and VAD. Long files are processed in 20-minute windows cut at the quietest moment. Sentences are built from words and are searchable, editable (the original text is kept) and exportable as SRT/TXT. Low-confidence passages are flagged for review. Transcripts are cached per file, model and language. |
| **Analysis** | The transcript is split into overlapping chunks. Each chunk goes through a **discovery** pass, a **global** pass links chunks, and an **editorial refinement** pass fixes boundaries, merges, removes duplicates and ranks the clips. The model refers to sentence IDs only. The backend turns IDs into Whisper timestamps and validates them against the video's duration, so the model can't invent timestamps. Clips start and end on whole sentences. |
| **Editing** | Waveform timeline with clip ranges and skip suggestions. A zoomed range editor has draggable handles that snap to sentence boundaries, and precise `HH:MM:SS.mmm` inputs. You can nudge by ±0.1 s or ±1 s, set a bound from the playhead, split at the playhead, merge, add custom clips (In/Out marks or "Set clip start/end" from the transcript), reorder, and preview the whole selection as a sequence. |
| **Export** | Requires **manual approval** and a **permission acknowledgement**. Uses frame-accurate re-encoding. Footage is padded, never stretched or cropped, and source watermarks are kept. Optional burned-in subtitles, logo, intro/outro and loudness normalization. Each clip package contains the MP4, `thumbnail.jpg`, `transcript.txt`, `subtitles.srt`, `metadata.json`, `youtube_title.txt`, `intro_ht.txt` and `credits.txt`. You can download files one by one or as a ZIP. |

### Analysis modes

- **Important Moments:** the most newsworthy moments in the whole video.
- **Let the Person Speak:** long, uninterrupted statements with minimal editing.
- **Topic Search:** every section about a person, event, subject or keyword.
- **Breaking News:** new announcements, urgent developments and revelations.

Each clip includes:

- Creole title, summary, YouTube title and intro
- importance score (0–100) and the reason for it
- news category and speakers
- **verification label**: confirmed fact, attributed claim, opinion, unverified allegation or mixed
- a context warning when something before or after the clip is needed to understand it

Irrelevant segments (greetings, subscribe requests, ads, sponsorships, music, silence, technical problems, repetition) are shown only as **skip suggestions**. Nothing is removed automatically.

### Source integrity

Each video records:

- its source URL or file name
- uploader and publication date
- attribution text, which is used in the credits
- permission status and notes

The export dialog repeats the reminder that **extracting footage does not grant the right to republish it**.

### Jobs

Downloads, processing, transcription, analysis and exports run as persistent background jobs in SQLite. Each job shows its progress and can be cancelled or retried. A job interrupted by a restart is re-queued automatically, up to its retry limit. Temporary files are cleaned up at startup.

## Tests

```bash
cd backend && . .venv/bin/activate
pytest                     # about 90 tests, about 1–2 minutes
```

The tests use real FFmpeg and real Faster-Whisper (`small` model) on a generated Haitian Creole speech video (`scripts/make_sample_video.sh`, which needs `espeak-ng`). They cover:

- uploads, duplicate detection, metadata and timestamp parsing
- transcript processing and search
- AI response validation, using the real Anthropic SDK with a mock HTTP transport: malformed output, out-of-range IDs, refusals and retries
- clip boundaries, splitting and merging
- frame-accurate trimming, 1080p padding, subtitles, logo, concatenation, intro and outro
- export packages and ZIPs
- the export approval requirement
- job cancel, retry and crash recovery
- URL error handling

The dashboard checks: `cd frontend && npm run typecheck && npm run build`.

## Project layout

```
backend/app/
  main.py, config.py, db.py, models.py, schemas.py, settings_store.py
  routers/     videos, transcripts, clips, exports, jobs, settings
  services/    media (FFmpeg), ingest (yt-dlp), transcribe (Whisper), transcript_utils,
               jobs (queue/runner), pipeline, export, storage
  services/analysis/  chunking, prompts, providers (Claude/OpenAI), validation,
                      heuristic, irrelevant, pipeline
backend/tests/          pytest suite
frontend/app/           dashboard, library, history, settings, videos/[id] workspace
frontend/components/    ui (shadcn-style), app, workspace (timeline, transcript, clips, export)
scripts/make_sample_video.sh   builds a real Creole speech test video
start.sh                       one-command local startup
```

## Limitations and notes

- Whisper's language detector rarely recognises Haitian Creole; it often guesses Latin, French or Spanish. The default *auto, prefer Haitian Creole* strategy handles this and records which language was detected and which was chosen. Set the language to *Haitian Creole only* for all-Kreyòl sources.
- Transcription accuracy depends heavily on the model. Use `large-v3` (the default) for real news content. Smaller models are much faster on CPU but make many more mistakes in Kreyòl.
- URL ingestion only works for publicly accessible videos that `yt-dlp` supports. Private, members-only, geo-blocked or DRM-protected videos must be uploaded manually by someone who has the right to use them.
- Speaker identification is optional and needs pyannote and a Hugging Face token.
