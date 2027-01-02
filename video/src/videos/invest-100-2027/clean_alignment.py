#!/usr/bin/env python3
"""Caption spelling only: "100 dollars" → "$100", "20 into VXUS" → "$20". Times and audio are untouched.
Run from video/ after `voice.py transcribe invest-100-2027`."""
import json, re
p = "public/voice/invest-100-2027/alignment.json"
j = json.load(open(p)); out = []
for w in j["words"]:
    t = w["text"]
    if t.strip(".,").lower() == "dollars" and out and re.fullmatch(r"\d+", out[-1]["text"]):
        out[-1].update(text="$" + out[-1]["text"], end=w["end"]); continue
    if t == "into" and out and out[-1]["text"] == "20": out[-1]["text"] = "$20"
    out.append(dict(w))
j["words"] = out; json.dump(j, open(p, "w"), indent=1)
