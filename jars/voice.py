#!/usr/bin/env python3
"""Voiceover + word timeline for a /jars video (shares the ElevenLabs code in rankings/voice.py).

  python3 jars/voice.py jars/projects/<slug>/spec.json                  # Stack voice (TTS, cached)
  python3 jars/voice.py jars/projects/<slug>/spec.json --audio take.mp3 # creator's own take, copied untouched

Writes voice.mp3 + timeline.json {duration, words:[{w,s,e}], segments:[{kind,i,s,e}]}.
Write tickers letter-spaced ("V T I") in `say`; captions and cue phrases use the joined form ("VTI").
"""
import sys; sys.dont_write_bytecode = True
import argparse, difflib, hashlib, importlib.util, json, os, pathlib, re, shutil

_s = importlib.util.spec_from_file_location("rv", pathlib.Path(__file__).parent.parent / "rankings/voice.py")
rv = importlib.util.module_from_spec(_s); _s.loader.exec_module(rv)


def join_tickers(words):
    """V T I -> VTI (runs of 2+ single capitals), keeping the outer timings."""
    out, k = [], 0
    while k < len(words):
        j = k
        while j < len(words) and re.fullmatch(r"[A-Z][.,!?]?", words[j]["w"]):
            j += 1
            if words[j - 1]["w"][-1] in ".,!?": break
        if j - k >= 2:
            out.append({"w": "".join(w["w"] for w in words[k:j]), "s": words[k]["s"], "e": words[j - 1]["e"]}); k = j
        else:
            out.append({x: words[k][x] for x in ("w", "s", "e")}); k += 1
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec"); ap.add_argument("--audio"); ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    spec = json.load(open(a.spec)); d = os.path.dirname(os.path.abspath(a.spec))
    segs = [("item", i, it["say"].strip()) for i, it in enumerate(spec["items"])]
    if spec.get("intro"): segs.insert(0, ("intro", -1, spec["intro"].strip()))
    if spec.get("outro"): segs.append(("outro", -1, spec["outro"].strip()))
    text = "\n\n".join(s[2] for s in segs)
    offs, c = [], 0
    for kind, i, t in segs:
        offs.append((kind, i, c, c + len(t))); c += len(t) + 2
    tlp = os.path.join(d, "timeline.json")
    take = hashlib.sha256(open(a.audio, "rb").read()).hexdigest() if a.audio else ""
    sig = hashlib.sha256((text + json.dumps(spec.get("voice", {}), sort_keys=True) + take).encode()).hexdigest()[:16]
    if not a.force and os.path.exists(tlp):
        old = json.load(open(tlp))
        if old.get("sig") == sig and os.path.exists(os.path.join(d, old["file"])):
            print("voice cached"); return
    if a.audio:
        out = os.path.join(d, "voice" + os.path.splitext(a.audio)[1].lower())
        if os.path.abspath(a.audio) != out: shutil.copyfile(a.audio, out)
        heard = rv.transcribe(out)
        words = [{"w": m.group(), "c": m.start()} for m in re.finditer(r"\S+", text)]
        # compare letter by letter so "V T I" still matches a transcribed "VTI"
        A = [(k, ch) for k, w in enumerate(words) for ch in rv.norm(w["w"])]
        B = [(k, ch) for k, w in enumerate(heard) for ch in rv.norm(w["w"])]
        for blk in difflib.SequenceMatcher(None, [x[1] for x in A], [x[1] for x in B], autojunk=False).get_matching_blocks():
            for n in range(blk.size):
                w, h = words[A[blk.a + n][0]], heard[B[blk.b + n][0]]
                w["s"] = min(w.get("s", 1e9), h["s"]); w["e"] = max(w.get("e", 0), h["e"])
        miss = [w["w"] for w in words if "s" not in w]
        for k, w in enumerate(words):
            if "s" not in w: w["s"] = w["e"] = words[k - 1]["e"] if k else 0
        print(f"alignment: {len(words) - len(miss)}/{len(words)} script words matched. Not heard: {miss}")
    else:
        out = os.path.join(d, "voice.mp3")
        words = rv.add_gaps(out, rv.tts(spec, text, out), offs, spec.get("voice", {}).get("gap", 0.18))
    seg_out, allw = [], []
    for kind, i, s0, s1 in offs:
        ws = join_tickers([w for w in words if s0 <= w["c"] < s1])
        seg_out.append({"kind": kind, "i": i, "s": ws[0]["s"], "e": ws[-1]["e"]}); allw += ws
        print(f"  {ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  {(spec['items'][i].get('label') or spec['items'][i]['jar']) if kind == 'item' else kind}")
    json.dump({"sig": sig, "file": os.path.basename(out), "duration": round(rv.duration(out), 3), "words": allw, "segments": seg_out}, open(tlp, "w"), indent=1)


if __name__ == "__main__":
    main()
