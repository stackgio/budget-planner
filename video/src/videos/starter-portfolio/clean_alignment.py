#!/usr/bin/env python3
"""Caption spelling for the transcribed alignment (times and audio untouched): "40 dollars" -> "$40", "US" -> "U.S.".
Run from video/ after `voice.py transcribe`."""
import json
p = "public/voice/starter-portfolio/alignment.json"
j = json.load(open(p)); out = []
for w in j["words"]:
    t = w["text"]
    if not t.strip(): continue
    if t.lower().strip(".,?") == "dollars" and out and out[-1]["text"].isdigit():
        out[-1]["text"] = "$" + out[-1]["text"] + t[7:]; out[-1]["end"] = w["end"]; continue
    if t == "US,": w = {**w, "text": "U.S.,"}
    out.append(w)
j["words"] = out; json.dump(j, open(p, "w"), indent=1)
