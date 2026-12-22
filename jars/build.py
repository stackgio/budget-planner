"""spec.json + timeline.json -> jars.html (cue phrases resolved to seconds, fonts inlined)
usage: python3 build.py projects/<slug>"""
import base64, json, pathlib, re, sys
here = pathlib.Path(__file__).parent; proj = pathlib.Path(sys.argv[1])
spec, tl = json.loads((proj / "spec.json").read_text()), json.loads((proj / "timeline.json").read_text())
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("’", "'"))
labels = [it.get("label") or it["jar"] for it in spec["items"]]
if not 3 <= len(set(labels)) <= 6: sys.exit("use 3 to 6 jars")

def cue(i, phrase):
    sg = next(s for s in tl["segments"] if s["kind"] == "item" and s["i"] == i)
    ws = [w for w in tl["words"] if sg["s"] - .001 <= w["s"] and w["e"] <= sg["e"] + .001]
    want = [norm(x) for x in phrase.split()]
    for k in range(len(ws) - len(want) + 1):
        if [norm(w["w"]) for w in ws[k:k + len(want)]] == want: return ws[k]["s"]
    sys.exit(f'{labels[i]}: cue "{phrase}" is not in the spoken words: {" ".join(w["w"] for w in ws)}')

for i, it in enumerate(spec["items"]):
    for key in ("actions", "cards", "circle", "shots"):
        for x in it.get(key, []): x["t"] = cue(i, x["at"])
    if "reveal" in it: it["reveal"]["t"] = cue(i, it["reveal"]["at"])
    for a in it.get("actions", []):
        for f in a.get("from", []):
            if f not in labels[:i]: sys.exit(f"{labels[i]}: can only pour from an earlier jar, not {f}")
    for c in it.get("circle", []):
        if c["jar"] not in labels: sys.exit(f"circle: no jar called {c['jar']}")
studio = spec.get("look") == "studio"
html = (here / ("template-studio.html" if studio else "template.html")).read_text()
for f in ("anton", "gochi", "montserrat"):
    html = html.replace(f"%{f}%", base64.b64encode((here / f"fonts/{f}.woff2").read_bytes()).decode())
if studio:   # inline the ray-traced plates so the page is one self-contained file
    P = {f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() for f in sorted((here / "plates").glob("*.webp"))}
    html = html.replace("/*PLATES*/null", json.dumps(P))
data = json.dumps({"spec": spec, "tl": tl}, ensure_ascii=False).replace("</", "<\\/")
(proj / "jars.html").write_text(html.replace("/*DATA*/null", data)); print("wrote", proj / "jars.html")
