"""Inject a battle data JSON into template.html -> <name>.html"""
import json, sys, pathlib
here = pathlib.Path(__file__).parent
data = json.loads(pathlib.Path(sys.argv[1]).read_text())
out = pathlib.Path(sys.argv[2])
html = (here/'template.html').read_text().replace('/*DATA*/null', json.dumps(data, separators=(',',':')))
out.write_text(html); print('wrote', out)
