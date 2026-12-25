#!/usr/bin/env python3
"""Caption spelling only (times and audio untouched): "15 dollars and 27 cents" -> "$15.27", "15 dollars" -> "$15".
Run from video/ after `voice.py transcribe`."""
import json
p = "public/voice/ryld-christmas-dividend/alignment.json"
j = json.load(open(p)); w = [x for x in j["words"] if x["text"].strip()]; out = []; i = 0
while i < len(w):
    t = [x["text"].lower() for x in w[i:i + 5]]
    if t == ["15", "dollars", "and", "27", "cents"]: out.append({**w[i], "text": "$15.27", "end": w[i + 4]["end"]}); i += 5
    elif t[:2] == ["15", "dollars"]: out.append({**w[i], "text": "$15", "end": w[i + 1]["end"]}); i += 2
    else: out.append({**w[i], "text": w[i]["text"].replace('"', "")}); i += 1
j["words"] = out; json.dump(j, open(p, "w"), indent=1)
