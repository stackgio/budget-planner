#!/usr/bin/env python3
"""Synthesised, royalty-free sound kit for recap-2026 (48 kHz). Run from video/."""
import os, wave
import numpy as np
SR = 48000; OUT = "public/motion/recap-2026/sfx"; os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(26)
T = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)), len(x))
def save(n, x, db):
    x = x / np.max(np.abs(x)) * 10 ** (db / 20); k = int(SR * .004); x[:k] *= np.linspace(0, 1, k); x[-4 * k:] *= np.linspace(1, 0, 4 * k)
    w = wave.open(f"{OUT}/{n}.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def sweep(d, f0, f1, q=.5):          # moving band of noise, made by crossfading fixed bands
    n = int(SR * d); x = R.standard_normal(n); out = np.zeros(n); K = 14; p = np.linspace(0, K - 1, n)
    for i, f in enumerate(np.geomspace(f0, f1, K)): out += filt(x, f * (1 - q * .5), f * (1 + q)) * np.clip(1 - abs(p - i), 0, 1) * (f ** -.1)
    return out
bell = lambda f, d, k: sum(a * np.sin(2 * np.pi * f * m * T(d)) * np.exp(-T(d) * k * (1 + .6 * i)) for i, (m, a) in enumerate([(1, 1), (2.0, .35), (3.01, .16), (4.2, .07)]))
def at(parts, d):
    y = np.zeros(int(SR * d))
    for t, x in parts:
        i = int(t * SR); m = min(len(x), len(y) - i); y[i:i + m] += x[:m]
    return y
x = T(.9); save("sub", np.sin(2 * np.pi * np.cumsum(46 + 95 * np.exp(-x * 28)) / SR) * np.exp(-x * 5.5) + .25 * filt(R.standard_normal(len(x)), 60, 1800) * np.exp(-x * 45), -5)
n = lambda d, p=1.7, sk=.55: np.where(np.linspace(0, 1, int(SR * d)) < sk, np.linspace(0, 1, int(SR * d)) / sk, (1 - np.linspace(0, 1, int(SR * d))) / (1 - sk)) ** p
save("whoosh", sweep(.42, 350, 3800) * n(.42), -12); save("whoosh-low", sweep(.55, 160, 1300) * n(.55), -11)
save("riser", sweep(1.1, 300, 7000) * np.linspace(0, 1, int(SR * 1.1)) ** 2.4, -14)
x = T(.09); save("pop", np.sin(2 * np.pi * np.cumsum(300 + 620 * np.exp(-x * 55)) / SR) * np.exp(-x * 42), -11)
save("tick", filt(R.standard_normal(int(SR * .03)), 2600, 8000) * np.exp(-T(.03) * 230), -17)
save("ding", bell(1174.7, .9, 6), -14)
save("chime", at([(0, bell(783.99, .9, 5)), (.09, bell(1046.5, .9, 5)), (.18, bell(1568, 1.0, 5))], 1.25), -12)
save("coin", at([(0, bell(2093, .3, 16)), (.055, bell(2794, .4, 12))], .46), -15)
x = T(.4); save("stamp", np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-x * 40)) / SR) * np.exp(-x * 13) + .55 * filt(R.standard_normal(len(x)), 250, 3200) * np.exp(-x * 55), -6)
save("rec", np.sin(2 * np.pi * 1320 * T(.13)) * np.minimum(1, (0.13 - T(.13)) * 60), -17)
save("shutter", at([(0, filt(R.standard_normal(int(SR * .05)), 1500, 9000) * np.exp(-T(.05) * 90)), (.075, filt(R.standard_normal(int(SR * .06)), 900, 6000) * np.exp(-T(.06) * 70))], .16), -13)
d = 1.0; b = np.zeros(int(SR * d))
for t0 in np.sort(R.uniform(0, .8, 24)):
    x = T(.12); f = 300 + 500 * t0 + R.uniform(0, 160); b += at([(t0, np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * x)) / SR) * np.exp(-x * 34))], d)
save("liquid", b + .25 * filt(R.standard_normal(len(b)), 200, 900) * n(d, 1), -13)
save("wave", filt(R.standard_normal(int(SR * 1.7)), 180, 2300) * n(1.7, 1.5, .4), -15)
x = T(.75); save("horn", (sum(np.sin(2 * np.pi * f * x) * a for f, a in [(110, 1), (165, .8), (220, .5), (331, .25)])) * np.minimum(1, x * 14) * np.minimum(1, (.75 - x) * 5), -17)
save("lock", at([(0, filt(R.standard_normal(int(SR * .04)), 800, 5000) * np.exp(-T(.04) * 120)), (.06, bell(620, .2, 30) + filt(R.standard_normal(int(SR * .2)), 300, 2500) * np.exp(-T(.2) * 60))], .28), -11)
x = T(.4); save("flip", sweep(.24, 700, 4200) * n(.24, 1.3), -15)
save("tape", sweep(.9, 3200, 500, .3) * (0.55 + .45 * np.sign(np.sin(2 * np.pi * 21 * T(.9)))) * n(.9, .8), -17)
print(sorted(os.listdir(OUT)))
