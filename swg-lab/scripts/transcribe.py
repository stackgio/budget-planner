#!/usr/bin/env python3
"""Whisper QC for a voiceover: word timestamps + diff against the approved script.

Usage: python3 swg-lab/scripts/transcribe.py voice.mp3 [script.txt] > words.json
Flags missing/extra words and gaps > 0.6 s (unnatural pauses). faster-whisper, local, free.
"""
import sys, json, subprocess, tempfile, wave, re, difflib
import numpy as np
from faster_whisper import WhisperModel

audio = sys.argv[1]
tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", audio, "-ar", "16000", "-ac", "1", tmp], check=True)
w = wave.open(tmp)
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5)
words = [dict(w=x.word.strip(), s=round(x.start, 3), e=round(x.end, 3), p=round(x.probability, 3))
         for seg in segs for x in seg.words]
report = {"words": words, "gaps": [], "low_confidence": [], "diff": []}
for a_, b_ in zip(words, words[1:]):
    if b_["s"] - a_["e"] > 0.6:
        report["gaps"].append({"after": a_["w"], "gap_s": round(b_["s"] - a_["e"], 2), "at": a_["e"]})
report["low_confidence"] = [x for x in words if x["p"] < 0.5]
if len(sys.argv) > 2:
    norm = lambda t: re.findall(r"[a-z0-9']+", t.lower())
    ref = norm(open(sys.argv[2]).read())
    hyp = norm(" ".join(x["w"] for x in words))
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ref, hyp).get_opcodes():
        if op != "equal":
            report["diff"].append({"op": op, "script": " ".join(ref[i1:i2]), "heard": " ".join(hyp[j1:j2])})
json.dump(report, sys.stdout, indent=1)
