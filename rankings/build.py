"""Inject spec.json + timeline.json into template.html -> ranking.html
usage: python3 build.py projects/<slug>"""
import json, sys, pathlib
here = pathlib.Path(__file__).parent
proj = pathlib.Path(sys.argv[1])
data = {"spec": json.loads((proj/"spec.json").read_text()), "tl": json.loads((proj/"timeline.json").read_text())}
tpl = "template-countdown.html" if data["spec"].get("layout") == "countdown" else "template.html"
html = (here/tpl).read_text().replace("/*MARCUS*/", (here/"host/marcus.js").read_text() if "countdown" in tpl and data["spec"].get("host") is not False else "").replace("/*DATA*/null", json.dumps(data, ensure_ascii=False, separators=(",", ":")))
(proj/"ranking.html").write_text(html); print("wrote", proj/"ranking.html")
