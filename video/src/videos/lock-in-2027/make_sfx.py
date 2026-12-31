#!/usr/bin/env python3
"""Synthesise the whole SFX bed (no samples) from markers.json.
Tails that run past the end wrap to the start, so the audio loops with the picture."""
import json, os, wave
import numpy as np
SR = 48000
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/motion/lock-in-2027")
J = json.load(open(f"{D}/markers.json"))
rng = np.random.default_rng(27)
T = lambda d: np.arange(int(SR * d)) / SR
def band(n, f0, f1, q=1.2):
    """noise through a sweeping band, built from overlapping FFT blocks"""
    x = rng.standard_normal(n + 2048); out = np.zeros(n + 2048); w = np.hanning(1024); fr = np.fft.rfftfreq(1024, 1 / SR) + 1
    for i in range(0, n + 1024, 256):
        fc = f0 * (f1 / f0) ** min(1, i / n)
        out[i:i+1024] += np.fft.irfft(np.fft.rfft(x[i:i+1024] * w) * np.exp(-(np.log2(fr / fc) * q) ** 2)) * w
    y = out[512:512+n]; return y / np.abs(y).max()
def dec(x, k, a=.002): return np.clip(x / a, 0, 1) * np.exp(-x * k)
def bell(d, c): x = T(d); return np.where(x < c, (x / c) ** 2, np.exp(-(x - c) * 9 / (d - c) * .9))
def sine(f, x): return np.sin(2 * np.pi * f * x)
# name -> (signal, anchor: seconds into the sound that lands on the marker, peak dB)
x = T(.5); impact = np.sin(2*np.pi*np.cumsum(46 + 110*np.exp(-x*32))/SR)*dec(x, 9) + .35*band(len(x), 2600, 500)*dec(x, 45)
x6 = T(.05); tick = (sine(2900, x6) + .5*sine(4700, x6))*dec(x6, 160, .0005)
xp = T(.12); pop = np.sin(2*np.pi*np.cumsum(300 + 700*np.exp(-xp*38))/SR)*dec(xp, 34)
xs = T(.34); sl = band(len(xs), 2500, 9500, 1.6)*bell(.34, .05)*1 + .25*sine(5200, xs)*dec(xs, 26)
xl = T(.28); lk = np.zeros(len(xl))
for o, f in ((0, 1150), (.055, 720)):
    k = int(o*SR); y = xl[:len(xl)-k]; lk[k:] += (sine(f, y)+.6*sine(f*2.71, y))*dec(y, 55, .0005) + .5*sine(110, y)*dec(y, 28)
xc = T(.9); ch = sum(a*sine(f, xc)*dec(xc, k, .004) for f, a, k in ((784, 1, 5), (1175, .6, 6), (1568, .35, 8)))
xk = T(.04); ck = (sine(1700, xk)+.4*band(len(xk), 4000, 4000))*dec(xk, 170, .0005)
xt = T(.03); ty = band(len(xt), 3200, 2400)*dec(xt, 190, .0005)
def riser(d): x = T(d); return (band(len(x), 300, 5200, 1.5) + .3*np.sin(2*np.pi*np.cumsum(120*(7 ** (x/d)))/SR))*(x/d)**2.4*np.clip((d-x)/.02, 0, 1)
KIT = {"impact": (impact, 0, -7), "whoosh": (band(int(SR*.42), 380, 3000)*bell(.42, .17), .15, -13), "tick": (tick, 0, -19), "pop": (pop, 0, -15),
       "slice": (sl, .04, -15), "lock": (lk, 0, -12), "chime": (ch, 0, -18), "click": (ck, 0, -15), "type": (ty, 0, -21), "sweep": (band(int(SR*.5), 900, 4200)*bell(.5, .3), .25, -19)}
n = int(round(J["loopSec"] * SR)); mix = np.zeros(n)
for m in J["markers"]:
    if m["sfx"] == "riser": s, a, db = riser(.5 if "loop" in m["label"] else 1.5), 0, -16
    else: s, a, db = KIT[m["sfx"]]
    s = s / np.abs(s).max() * 10 ** (db / 20) * m["gain"]
    np.add.at(mix, (np.arange(len(s)) + int(round((m["t"] - a) * SR))) % n, s)
mix = np.tanh(mix * 1.1) / 1.1
with wave.open(f"{D}/sfx.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print("sfx.wav", round(n / SR, 3), "s, peak", round(20*np.log10(np.abs(mix).max()), 1), "dB")
