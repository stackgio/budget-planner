#!/usr/bin/env python3
"""Caption spelling for the transcribed alignment (times and audio untouched):
"16 dollars and 66 cents" -> "$16.66", "19 dollars" -> "$19". Run from video/ after voice.py transcribe."""
import json, re
p = "public/voice/roth-dividends/alignment.json"
j = json.load(open(p)); w = [x for x in j["words"] if x["text"].strip()]; out = []; i = 0
n = lambda k: re.sub(r"[^a-z0-9]", "", w[k]["text"].lower()) if k < len(w) else ""
while i < len(w):
    if n(i).isdigit() and n(i + 1) == "dollars":
        if n(i + 2) == "and" and n(i + 3).isdigit() and n(i + 4) == "cents":
            tail = re.sub(r"\w", "", w[i + 4]["text"])
            out.append({"text": f"${n(i)}.{n(i+3)}{tail}", "start": w[i]["start"], "end": w[i + 4]["end"]}); i += 5; continue
        out.append({"text": f"${n(i)}", "start": w[i]["start"], "end": w[i + 1]["end"]}); i += 2; continue
    out.append(w[i]); i += 1
j["words"] = out; json.dump(j, open(p, "w"), indent=1)
print(" ".join(x["text"] for x in out))
