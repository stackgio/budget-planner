#!/usr/bin/env python3
"""Synthesised extra SFX (no samples): slash, glitch, riser, warn. Run from video/."""
import wave
import numpy as np
SR = 44100; rng = np.random.default_rng(4)
T = lambda d: np.arange(int(SR*d))/SR
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
    X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def save(n, x, db):
    x = x/np.max(np.abs(x))*10**(db/20); k = min(200, len(x)//4); x[-k:] *= np.linspace(1, 0, k)
    with wave.open(f"public/motion/four-etfs-2027/sfx/{n}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes())
x = T(.28); n = rng.standard_normal(len(x))
save("slash", bp(n, 2500, 9000)*np.exp(-((x-.06)/.045)**2) + .5*np.sin(2*np.pi*(2600-4000*x)*x)*np.exp(-x*22), -9)
x = T(.36); g = np.zeros(len(x))
for i in range(12):
    a = int(i*.03*SR); m = int(.026*SR); f = rng.choice([180, 320, 740, 1300, 2100])
    if rng.random() > .2: g[a:a+m] += np.sign(np.sin(2*np.pi*f*T(.026)[:m])) * rng.uniform(.4, 1)
save("glitch", bp(g, 150, 7000), -15)
x = T(.75); f = 180*np.exp(x*2.6)
save("riser", (np.sin(2*np.pi*np.cumsum(f)/SR)*.5 + bp(rng.standard_normal(len(x)), 800, 6000)*.6)*(x/.75)**2, -13)
x = T(.55); save("warn", np.tanh(2*np.sin(2*np.pi*np.where(x % .26 < .13, 440, 330)*x))*np.exp(-x*3), -12)
