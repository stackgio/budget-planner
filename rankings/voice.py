#!/usr/bin/env python3
"""Voiceover + word timeline for a /rankings video.

  python3 rankings/voice.py rankings/projects/<slug>/spec.json            # ElevenLabs TTS (Stack voice)
  python3 rankings/voice.py rankings/projects/<slug>/spec.json --audio my-take.mp3
                                         # creator's own recording: copied untouched, transcribed for timing

Writes next to spec.json:
  voice.mp3       the narration (generated, or a byte-identical copy of --audio)
  timeline.json   {duration, words:[{w,s,e}], segments:[{kind,i,s,e}], lands:[sec per item]}

The spoken script is spec.intro + every item's `say` + spec.outro.
Each item's `say` must contain "<TIER> tier" (e.g. "F tier"); the chip lands on that word.
1-10 boards (spec "layout": "countdown") use "number <n>" instead, e.g. "tier": 7 and "number seven".
Requests go to api.elevenlabs.io (key from ELEVENLABS_API_KEY, or injected by the session proxy).
TTS is cached: if voice.mp3 + timeline.json exist for the same text/voice, nothing is re-generated.
"""
import argparse, base64, difflib, hashlib, json, os, re, shutil, subprocess, sys, urllib.request, uuid

API = "https://api.elevenlabs.io/v1"
STACK_VOICE = "xwJCF4OpyrvnHPQlIyZD"  # "Stack voice" on the Stack With Gio ElevenLabs account
TIER_RE = re.compile(r"\b([SABCDF])[- ]tier\b", re.I)

RANK_RE = re.compile(r"\bnumber (one|two|three|four|five|six|seven|eight|nine|ten)\b", re.I)
RANKS = "one two three four five six seven eight nine ten".split()


def verdict(text, *span):
    """The spoken verdict: (match, tier). "F tier" -> "F", "number seven" -> "7"."""
    m = TIER_RE.search(text, *span)
    if m: return m, m.group(1).upper()
    m = RANK_RE.search(text, *span)
    return (m, str(RANKS.index(m.group(1).lower()) + 1)) if m else (None, None)


def key():
    return os.environ.get("ELEVENLABS_API_KEY") or "proxy-injected"


def post(url, body, ctype):
    req = urllib.request.Request(url, data=body, headers={"xi-api-key": key(), "Content-Type": ctype}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read()[:400]}")
    except urllib.error.URLError as e:
        sys.exit(f"ElevenLabs unreachable ({e.reason}). Allow api.elevenlabs.io or set ELEVENLABS_API_KEY.")


def segments(spec):
    segs = []
    if spec.get("intro"):
        segs.append(("intro", -1, spec["intro"].strip()))
    for i, it in enumerate(spec["items"]):
        m, tier = verdict(it["say"])
        if not m or tier != str(it["tier"]).upper():
            sys.exit(f"item {i} ({it['name']}): `say` must contain \"{it['tier']} tier\" (or \"number <n>\")")
        segs.append(("item", i, it["say"].strip()))
    if spec.get("outro"):
        segs.append(("outro", -1, spec["outro"].strip()))
    return segs


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode())


def words_from_chars(text, al):
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    if "".join(chars) != text:
        sys.exit("alignment text does not match the request text")
    out = []
    for m in re.finditer(r"\S+", text):
        out.append({"w": m.group(), "s": round(st[m.start()], 3), "e": round(en[m.end() - 1], 3), "c": m.start()})
    return out


def tts(spec, text, mp3):
    v = spec.get("voice", {})
    body = {"text": text, "model_id": v.get("model", "eleven_multilingual_v2"),
            "voice_settings": {"stability": v.get("stability", 0.45), "similarity_boost": v.get("similarity", 0.8),
                               "style": v.get("style", 0.25), "use_speaker_boost": True, "speed": v.get("speed", 1.05)}}
    res = post(f"{API}/text-to-speech/{v.get('id', STACK_VOICE)}/with-timestamps", json.dumps(body).encode(), "application/json")
    open(mp3, "wb").write(base64.b64decode(res["audio_base64"]))
    return words_from_chars(text, res["alignment"])


def upload(endpoint, field, value, src):
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"{field}\"\r\n\r\n{value}\r\n"
            f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{os.path.basename(src)}\"\r\n"
            f"Content-Type: application/octet-stream\r\n\r\n").encode() + open(src, "rb").read() + f"\r\n--{b}--\r\n".encode()
    return post(f"{API}/{endpoint}", body, f"multipart/form-data; boundary={b}")


def transcribe(src):
    res = upload("speech-to-text", "model_id", "scribe_v1", src)
    return [{"w": w["text"], "s": w["start"], "e": w["end"]} for w in res["words"] if w.get("type") == "word"]


def force_align(src, text):
    """Time every script word against the recording. Handles "eighty-one percent" vs "81%", which a transcript can't."""
    res = upload("forced-alignment", "text", " ".join(text.split()), src)
    return [{"w": w["text"], "s": round(w["start"], 3), "e": round(w["end"], 3)} for w in res["words"] if w["text"].strip()]


def add_gaps(mp3, words, offs, gap):
    """Generated voice only: insert `gap` seconds of silence between segments so each verdict breathes."""
    if gap <= 0 or len(offs) < 2:
        return words
    cuts = []
    for (_, _, _, e0), (_, _, s1, _) in zip(offs, offs[1:]):
        last = [w for w in words if w["c"] < e0][-1]["e"]
        nxt = [w for w in words if w["c"] >= s1][0]["s"]
        cuts.append((last + nxt) / 2)
    tmp = mp3 + ".raw.mp3"; os.replace(mp3, tmp)
    edges = [0.0] + cuts + [None]
    parts, fl = [], []
    for k in range(len(edges) - 1):
        a, b = edges[k], edges[k + 1]
        fl.append(f"[0:a]atrim=start={a:.3f}" + (f":end={b:.3f}" if b is not None else "") + f",asetpts=PTS-STARTPTS[p{k}]")
        parts.append(f"[p{k}]")
        if b is not None:
            fl.append(f"aevalsrc=0:d={gap}:s=44100:c=mono[g{k}]"); parts.append(f"[g{k}]")
    fl.append("".join(parts) + f"concat=n={len(parts)}:v=0:a=1[out]")
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-filter_complex", ";".join(fl),
                           "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", mp3])
    os.remove(tmp)
    for w in words:
        shift = gap * sum(1 for c in cuts if w["s"] >= c)
        w["s"] = round(w["s"] + shift, 3); w["e"] = round(w["e"] + shift, 3)
    return words


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--audio", help="creator's own voiceover (used as-is)")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    spec = json.load(open(a.spec))
    d = os.path.dirname(os.path.abspath(a.spec))
    segs = segments(spec)
    text = "\n\n".join(s[2] for s in segs)
    mp3, tlp = os.path.join(d, "voice.mp3"), os.path.join(d, "timeline.json")
    sig = hashlib.sha256((text + json.dumps(spec.get("voice", {}), sort_keys=True) + (a.audio or "")).encode()).hexdigest()[:16]
    if not a.force and os.path.exists(tlp) and os.path.exists(mp3) and json.load(open(tlp)).get("sig") == sig:
        print("voice cached:", mp3); return

    # character offset of every segment inside the script text
    offs, c = [], 0
    for kind, i, t in segs:
        offs.append((kind, i, c, c + len(t))); c += len(t) + 2

    if a.audio:
        ext = os.path.splitext(a.audio)[1].lower()
        mp3 = os.path.join(d, "voice" + ext); shutil.copyfile(a.audio, mp3)
        heard = transcribe(mp3)
        spoken = {norm(w["w"]) for w in heard}
        # map script words onto spoken words so segments/lands still resolve
        sw = [{"w": m.group(), "c": m.start()} for m in re.finditer(r"\S+", text)]
        exact = force_align(mp3, text)
        if [w["w"] for w in exact] == [w["w"] for w in sw]:
            heard = exact   # same words, better times; the transcript stays as the check that the take matches the script
        sm = difflib.SequenceMatcher(a=[norm(w["w"]) for w in sw], b=[norm(w["w"]) for w in heard], autojunk=False)
        miss = 0
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                sw[blk.a + k].update(s=heard[blk.b + k]["s"], e=heard[blk.b + k]["e"])
        for k, w in enumerate(sw):  # unmatched script words inherit the previous word's time
            if "s" not in w:
                miss += 1; prev = sw[k - 1] if k else {"s": 0, "e": 0}; w.update(s=prev["e"], e=prev["e"])
        words = sw
        odd = [w["w"] for w in sw if norm(w["w"]) not in spoken]
        if odd: print("not in the transcript word for word (numbers are normal, other words mean the take differs):", " ".join(odd))
        print(f"alignment: {len(sw) - miss}/{len(sw)} script words matched the recording")
    else:
        words = tts(spec, text, mp3)
        words = add_gaps(mp3, words, offs, spec.get("voice", {}).get("gap", 0.35))

    dur = duration(mp3)
    seg_out = []
    for kind, i, s0, s1 in offs:
        ws = [w for w in words if s0 <= w["c"] < s1]
        seg_out.append({"kind": kind, "i": i, "s": ws[0]["s"], "e": ws[-1]["e"]})
    lands = []
    for kind, i, s0, s1 in offs:
        if kind != "item": continue
        m, _ = verdict(text, s0, s1)
        w = next(w for w in words if w["c"] >= m.start())
        lands.append(w["s"])
    tl = {"sig": sig, "duration": round(dur, 3), "words": [{k: w[k] for k in ("w", "s", "e")} for w in words],
          "segments": seg_out, "lands": lands, "voice": "own" if a.audio else "tts"}
    json.dump(tl, open(tlp, "w"), indent=1)
    print(f"wrote {mp3} ({dur:.1f}s) + timeline.json")
    for sgm in seg_out:
        name = spec["items"][sgm["i"]]["name"] if sgm["kind"] == "item" else sgm["kind"]
        land = f"  lands {lands[sgm['i']]:.2f}s" if sgm["kind"] == "item" else ""
        print(f"  {sgm['s']:6.2f}–{sgm['e']:6.2f}  {name}{land}")


if __name__ == "__main__":
    main()
