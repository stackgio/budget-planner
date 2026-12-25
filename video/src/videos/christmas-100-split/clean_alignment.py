#!/usr/bin/env python3
"""Caption spelling for the transcribed alignment. Times and audio are untouched.
Scribe writes "100 dollars" / "US"; captions need "$100" / "U.S.". Safe to run twice.
Run from video/ after `voice.py transcribe`."""
import json, re
p = "public/voice/christmas-100-split/alignment.json"
j = json.load(open(p)); out = []
ws = [w for w in j["words"] if w["text"].strip()]
for i, w in enumerate(ws):
    t = w["text"]; nxt = ws[i + 1]["text"] if i + 1 < len(ws) else ""
    m = re.fullmatch(r"dollars?([.,]?)", t.lower())
    if m and out and out[-1]["text"][0].isdigit():
        out[-1] = {**out[-1], "text": "$" + out[-1]["text"] + m[1], "end": w["end"]}; continue
    if t == "100" and nxt == "bucks":                       # spoken "a hundred bucks"
        mid = round(w["start"] + (w["end"] - w["start"]) * .2, 3)
        out += [{**w, "text": "a", "end": mid}, {**w, "text": "hundred", "start": mid}]; continue
    if t == "35,000": w = {**w, "text": "$35,000"}            # "the other thirty-five thousand"
    if t == "US": w = {**w, "text": "U.S."}
    if t == "turn" and nxt == "that": w = {**w, "text": "turned"}  # locked script; "turned that" elides
    out.append(w)
j["words"] = out; json.dump(j, open(p, "w"), indent=1)
