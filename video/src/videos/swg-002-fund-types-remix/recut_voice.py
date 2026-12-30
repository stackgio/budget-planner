#!/usr/bin/env python3
"""Re-order the approved trial-002 voice take for the remix (requested by the creator).
Only whole phrases are moved or dropped: no speed change, no generated speech.
  python3 src/videos/swg-002-fund-types-remix/recut_voice.py   (from video/)"""
import os
import wave
import numpy as np

D = os.path.join(os.path.dirname(__file__), '../../../public/voice/swg-002-fund-types-remix')
# (start, end, silence after) in seconds of original.wav
CUTS = [
    (4.715, 5.510, 0.07),   # Trick question.
    (14.262, 15.058, 0.0),  # VOO is            (from "So VOO is an index fund")
    (5.890, 6.400, 0.26),   # two of them.
    (6.700, 19.130, 0.16),  # ETF is the wrapper ... in a mutual fund wrapper?
    (21.120, 22.190, 0.30), # Priced once a day.   ("That's VFIAX" dropped)
    (22.530, 27.330, 0.28), # And a target-date fund ... gets closer.
    (28.830, 30.900, 0.24), # Ask: what's the wrapper, and what's the recipe?
    (0.0, 4.400, 0.0),      # Index fund. ETF. Mutual fund. Target-date fund. Which one is VOO?
]
with wave.open(f'{D}/original.wav') as w:
    sr = w.getframerate()
    assert (w.getnchannels(), w.getsampwidth()) == (1, 2)
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
fade = int(0.005 * sr)
out = []
t = 0.0
for s, e, gap in CUTS:
    c = a[int(s * sr):int(e * sr)].copy()
    r = np.linspace(0, 1, fade)
    c[:fade] *= r
    c[-fade:] *= r[::-1]
    print(f'{t:6.2f}s  <- {s:.2f}-{e:.2f}')
    out += [c, np.zeros(int(gap * sr))]
    t += e - s + gap
x = np.concatenate(out)
with wave.open(f'{D}/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(x.astype(np.int16).tobytes())
print(f'total {len(x) / sr:.2f}s')
