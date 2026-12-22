#!/bin/bash
# plates/*.png -> plates/*.webp (what build.py inlines)
cd "$(dirname "$0")/plates" && python3 -c "
from PIL import Image; import glob
for f in glob.glob('*.png'):
    Image.open(f).save(f[:-3]+'webp', quality=92, method=6)"
