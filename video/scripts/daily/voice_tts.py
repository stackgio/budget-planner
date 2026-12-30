#!/usr/bin/env python3
"""Daily Money Motion narration: ElevenLabs TTS with the creator's saved voice, cached.

- Voice comes from daily-money-motion/config.json -> narrator.voice_id (the
  creator's own saved ElevenLabs voice). Never creates or clones a voice.
- Auth: ELEVENLABS_API_KEY from the environment. In this cloud environment the
  network proxy injects the real key for api.elevenlabs.io, so a placeholder is
  fine; the key is never written to disk or printed.
- Cache: key = sha256(voice_id, model, settings, text). Same inputs -> no API call.
- Output: public/daily/voice/<episode>/voice.mp3 (byte copy of the cached file)
  and words.json (word start/end seconds from the API's character alignment).

Usage: python3 scripts/daily/voice_tts.py <EPISODE_ID> "<script text>" [--force]
"""
import base64
import hashlib
import json
import os
import shutil
import sys
import urllib.error
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CFG = os.path.join(ROOT, "..", "daily-money-motion", "config.json")
CACHE = os.path.join(ROOT, "public", "daily", "voice", "_cache")


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    ep, text = sys.argv[1], sys.argv[2].strip()
    force = "--force" in sys.argv
    narr = json.load(open(CFG))["narrator"]
    voice, model, settings = narr["voice_id"], narr["model_id"], narr["voice_settings"]
    key = hashlib.sha256(json.dumps([voice, model, settings, text], sort_keys=True).encode()).hexdigest()[:20]
    os.makedirs(CACHE, exist_ok=True)
    mp3, meta = os.path.join(CACHE, key + ".mp3"), os.path.join(CACHE, key + ".json")
    if force or not (os.path.exists(mp3) and os.path.exists(meta)):
        body = json.dumps({"text": text, "model_id": model, "voice_settings": settings}).encode()
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
            data=body,
            headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected"), "Content-Type": "application/json"},
        )
        try:
            res = json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e:
            sys.exit(f"ElevenLabs error {e.code}: {e.read()[:300]!r}")
        open(mp3, "wb").write(base64.b64decode(res["audio_base64"]))
        al = res.get("normalized_alignment") or res["alignment"]
        json.dump({"voice_id": voice, "model_id": model, "settings": settings, "text": text, "alignment": al}, open(meta, "w"))
        print("generated (API call)", key)
    else:
        print("cache hit (no API call)", key)
    m = json.load(open(meta))
    al = m["alignment"]
    chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    words, cur = [], None
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur:
                words.append(cur)
                cur = None
            continue
        if cur is None:
            cur = {"text": c, "start": s, "end": e}
        else:
            cur["text"] += c
            cur["end"] = e
    if cur:
        words.append(cur)
    out = os.path.join(ROOT, "public", "daily", "voice", ep)
    os.makedirs(out, exist_ok=True)
    shutil.copyfile(mp3, os.path.join(out, "voice.mp3"))
    # v2 loudness (creator brief 2026-12-30): narration at -14 LUFS integrated, true peak <= -1.0 dBTP.
    # ElevenLabs output peaks near -1.4 dBTP, so a plain gain can't get there; a two-pass ffmpeg
    # loudnorm (linear gain when possible, gentle true-peak control otherwise) writes voice_norm.wav.
    # The original MP3 is kept untouched as the source; v2 episodes play voice_norm.wav unchanged.
    import re, subprocess
    def meas(path):
        eb = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", eb)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", eb)[-1])
    lufs, tp = meas(mp3)
    p1 = subprocess.run(["ffmpeg", "-nostats", "-i", mp3, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(p1[p1.rindex("{"):p1.rindex("}") + 1])
    norm = os.path.join(out, "voice_norm.wav")
    flt = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
           f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", flt, "-ar", "48000", norm], check=True)
    nl, ntp = meas(norm)
    loud = {"source_lufs": lufs, "source_true_peak": tp, "norm_file": "voice_norm.wav", "norm_lufs": nl, "norm_true_peak": ntp, "target_lufs": -14.0, "target_true_peak_max": -1.0}
    json.dump({"cache_key": key, "voice_id": voice, "model_id": model, "text": text, "loudness": loud, "words": words}, open(os.path.join(out, "words.json"), "w"), indent=1)
    print(f"loudness: source {lufs} LUFS / {tp} dBTP -> voice_norm.wav {nl} LUFS / {ntp} dBTP")
    print(f"{len(words)} words, {words[0]['start']:.2f}s -> {words[-1]['end']:.2f}s")
    for w in words:
        print(f"  {w['start']:6.2f} {w['end']:6.2f}  {w['text']}")


if __name__ == "__main__":
    main()
