#!/usr/bin/env python3
"""Raw phone takes -> public/voice/recap-2026/clean_2026.wav (48 kHz, -14 LUFS) + alignment.json (word times).

Only silence is trimmed: words are never cut, stretched or re-voiced. Word times are remapped through
every cut, so captions and scene cues stay exact. Run from video/:  python3 src/videos/recap-2026/build_voice.py

take_42 ("First, I finally started creating content.") was not supplied. Until takes/take_42.m4a exists, that line is a GHOST_SEC sound-designed beat."""
import json, os, re, subprocess, wave
import numpy as np

V = "public/voice/recap-2026"
SR = 48000
MAX_GAP, KEEP_GAP = 0.30, 0.24      # pauses longer than MAX_GAP shrink to KEEP_GAP
PRE, POST = 0.07, 0.10              # breathing room kept around words at take edges
GHOST = ["First,", "I", "finally", "started", "creating", "content."]
GHOST_SEC = 2.0
# (take, first word index, last word index exclusive, gap after the take)
EDL = [("41", 0, None, 0.16), ("42", 0, None, 0.20), ("43", 0, None, 0.26), ("44", 0, 37, 0.24),  # 44: false start after "people," dropped
       ("45", 0, None, 0.28), ("46", 0, None, 0.28), ("47", 0, None, 0.22), ("48", 0, None, 0.24), ("49", 0, None, 0.0)]

def sh(*a): return subprocess.run(a, check=True, capture_output=True, text=True)
def lufs(path):
    e = sh("ffmpeg", "-hide_banner", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-").stderr
    return json.loads(e[e.rindex("{"):])
def load(take):
    src, tmp = f"{V}/takes/take_{take}.m4a", f"/tmp/recap_{take}.wav"
    # even out take-to-take level first, then the same light clean-up on all of them
    gain = -20 - float(lufs(src)["input_i"])
    af = (f"volume={gain:.2f}dB,highpass=f=80,equalizer=f=260:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=1.1:g=2,"
          "deesser=i=0.25,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=1.5")
    sh("ffmpeg", "-y", "-i", src, "-af", af, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", tmp)
    w = wave.open(tmp); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
def fade(x, ms=6):
    n = min(len(x) // 2, int(SR * ms / 1000)); x = x.copy()
    x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x

audio, words, clock, log = [], [], 0.12, []
audio.append(np.zeros(int(clock * SR), np.float32)); pos = len(audio[0])
def push(x):
    global pos
    audio.append(x); pos += len(x)
for take, a, b, after in EDL:
    if not os.path.exists(f"{V}/takes/take_{take}.m4a"):
        assert take == "42", take
        # placed words so the beat captions itself for muted viewers; there is NO voice here
        t0, step = pos / SR + 0.10, (GHOST_SEC - 0.5) / len(GHOST)
        for i, g in enumerate(GHOST):
            words.append({"text": g, "start": round(t0 + i * step, 3), "end": round(t0 + (i + 0.85) * step, 3), "unspoken": True})
        push(np.zeros(int(GHOST_SEC * SR), np.float32)); continue
    if not os.path.exists(f"{V}/takes/take_{take}.json"):     # new take: get its word times once
        sh("curl", "-fsS", "-X", "POST", "https://api.elevenlabs.io/v1/speech-to-text", "-H", "xi-api-key: " + os.environ.get("ELEVENLABS_API_KEY", "proxy"),
           "-F", "model_id=scribe_v1", "-F", "language_code=en", "-F", "timestamps_granularity=word", "-F", "tag_audio_events=false",
           "-F", f"file=@{V}/takes/take_{take}.m4a", "-o", f"{V}/takes/take_{take}.json")
    x = load(take)
    ws = [w for w in json.load(open(f"{V}/takes/take_{take}.json"))["words"] if w["type"] == "word"][a:b]
    chunks, cur = [], [ws[0]]
    for p, w in zip(ws, ws[1:]):
        if w["start"] - p["end"] > MAX_GAP: chunks.append(cur); cur = []
        cur.append(w)
    chunks.append(cur)
    before = ws[-1]["end"] - ws[0]["start"]; p0 = pos
    for i, c in enumerate(chunks):
        pre = PRE if i == 0 else KEEP_GAP / 2
        post = POST if i == len(chunks) - 1 else KEEP_GAP / 2
        s, e = max(0, c[0]["start"] - pre), min(len(x) / SR, c[-1]["end"] + post)
        off = pos / SR - s
        for w in c: words.append({"text": w["text"], "start": round(w["start"] + off, 3), "end": round(w["end"] + off, 3)})
        push(fade(x[int(s * SR):int(e * SR)]))
    log.append(f"take {take}: {before:.2f}s -> {(pos - p0) / SR:.2f}s")
    push(np.zeros(int(after * SR), np.float32))

y = np.concatenate(audio); raw = "/tmp/recap_raw.wav"
w = wave.open(raw, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
# to -14 LUFS with a true-peak-safe limiter (4x oversampled), then one corrective gain pass
g = -14 - float(lufs(raw)["input_i"])
for _ in range(7):
    sh("ffmpeg", "-y", "-i", raw, "-af", f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=60:level=false:latency=true,aresample={SR}",
       "-c:a", "pcm_s16le", f"{V}/clean_2026.wav")
    m = lufs(f"{V}/clean_2026.wav"); err = -14 - float(m["input_i"])
    if abs(err) < 0.1: break
    g += err
# caption spelling only (times untouched)
out = []
for k in words:
    if k["text"].lower().strip(".,") == "dollars" and out[-1]["text"] == "10,000":
        out[-1].update(text="$10,000.", end=k["end"]); continue
    if k["text"] == "dividend": k["text"] = "dividends"
    out.append(k)
json.dump({"words": out}, open(f"{V}/alignment.json", "w"), indent=1)
json.dump({"voiceAudio": "voice/recap-2026/clean_2026.wav", "alignment": "voice/recap-2026/alignment.json"}, open(f"{V}/props.json", "w"), indent=1)
print("\n".join(log)); print(f"total {len(y)/SR:.2f}s  I={m['input_i']} LUFS  TP={m['input_tp']} dBTP")
