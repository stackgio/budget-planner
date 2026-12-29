"""Inject spec.json + timeline.json into template.html -> ranking.html
usage: python3 build.py projects/<slug>"""
import base64, json, mimetypes, sys, pathlib
here = pathlib.Path(__file__).parent
proj = pathlib.Path(sys.argv[1])
data = {"spec": json.loads((proj/"spec.json").read_text()), "tl": json.loads((proj/"timeline.json").read_text())}
for it in data["spec"]["items"]:   # optional official logo: "logo": "logos/x.svg" (inlined)
    if it.get("logo"):
        f = proj/it["logo"]; it["logo"] = f"data:{mimetypes.guess_type(f.name)[0]};base64," + base64.b64encode(f.read_bytes()).decode()
html = (here/"template.html").read_text().replace("/*DATA*/null", json.dumps(data, ensure_ascii=False, separators=(",", ":")))
(proj/"ranking.html").write_text(html); print("wrote", proj/"ranking.html")
