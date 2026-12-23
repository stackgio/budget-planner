#!/usr/bin/env python3
"""Caption spelling for the transcribed alignment (times are untouched; the audio is untouched).
Scribe writes "800 dollar" / "cashback" / "@stackwithgeo"; captions need "$800" / "cash back" / "@stackwithgio".
Run from video/ after `voice.py transcribe`."""
import json
p = "public/voice/credit-over-debit/alignment.json"
j = json.load(open(p)); out = []
for w in j["words"]:
    if not w["text"].strip(): continue
    t = w["text"]
    if t.lower().strip(".,") in ("dollar", "dollars") and out and out[-1]["text"][0].isdigit():
        out[-1]["text"] = "$" + out[-1]["text"]; out[-1]["end"] = w["end"]; continue
    if t.lower().startswith("cashback"):
        m = round((w["start"] + w["end"]) / 2, 3)
        out += [{**w, "text": "cash", "end": m}, {**w, "text": "back" + t[8:], "start": m}]; continue
    if "stackwithgeo" in t.lower(): w = {**w, "text": "@stackwithgio."}
    out.append(w)
j["words"] = out; json.dump(j, open(p, "w"), indent=1)
