#!/usr/bin/env python3
"""DMM-020 audio: SUBTLE SOUND EFFECTS ONLY. No music, no pads, no drones.

Series default (config.json -> audio): Stack voice narration + very subtle SFX,
NO background music. Fixed gain (never peak-normalised), ducked 6 dB under the voice.
No impacts, no repetitive ticks (the 12 monthly envelopes share ONE soft rustle).
Events: coworkers (soft tink), A's block (soft low chime), company gold block (chime), B's block
falls away (soft low swell), years 2-10 (ONE gentle swell, no ticks), year 10 (chime), headline, CTA.
Usage: python3 scripts/daily/make_dmm020_sfx.py timing.json out.wav
"""

import json, sys, wave
import numpy as np

SR, FPS = 48000, 30
T = json.load(open(sys.argv[1])); dst = sys.argv[2]
DUR = T["end"] / FPS  # v2: natural length (episode FRAMES)
T.setdefault("voEnd", T["end"] - 12)
N = int(SR * DUR)
GAIN = 0.705 * 10 ** (-13 / 20)  # same fixed master level as DMM-003 v03/v04
VO_DUCK = 10 ** (-6 / 20)
VO_OFFSET = 6

rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
fr = lambda f: f / FPS
tt = lambda d: np.arange(int(SR * d)) / SR


def place(sig, at, pan=0.0, g=1.0):
    i = int(at * SR)
    if i >= N: return
    if i < 0: sig, i = sig[-i:], 0
    j = min(N, i + len(sig)); s = sig[: j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))


def onepole(x, c):
    a = np.exp(-2 * np.pi * c / SR); y = np.empty_like(x); acc = 0.0
    for k in range(len(x)):
        acc = (1 - a) * x[k] + a * acc; y[k] = acc
    return y


def band(d, lo, hi):
    n = rng.standard_normal(int(SR * d)); return onepole(n, hi) - onepole(n, lo)


def chime(level, f0, dur=1.4, att=0.01):
    t = tt(dur)
    s = sum(np.sin(2 * np.pi * f0 * m * t) * np.exp(-t * (3.2 + 2.5 * m)) / m for m in (1, 2.0, 3.01))
    return level * s * np.minimum(1, t / att)


def swell(d, level, lo=200, hi=1600, rise=True):
    n = band(d, lo, hi); n /= np.max(np.abs(n)) + 1e-9
    t = tt(d)
    env = (t / d) ** 1.6 if rise else np.sin(np.pi * t / d) ** 2
    env *= np.minimum(1, (d - t) / 0.35)  # always a soft tail
    return level * n * env

place(chime(0.045, 880, dur=0.6), fr(T["labelA"] + 2), pan=-0.3)            # A · CLASSIC
place(chime(0.045, 990, dur=0.6), fr(T["labelB"] + 2), pan=0.3)             # B · REVERSE
place(chime(0.055, 1320, dur=0.8), fr(T["total"] + 4))                      # BOTH SAVE $1,378
place(swell(0.9, 0.03, 300, 1400), fr(T["sweepA"]), pan=-0.3)               # light climbs A
place(swell(0.9, 0.03, 1400, 300, rise=False), fr(T["sweepB"]), pan=0.3)    # light steps down B
place(swell((T["fill1End"] - T["halfway"]) / FPS, 0.04, 250, 1500), fr(T["halfway"]))  # weeks 1 → 26 fill
place(chime(0.05, 880, dur=0.7), fr(T["a351"] + 2), pan=-0.3)               # $351
place(chime(0.065, 1760, dur=0.9), fr(T["b1027"] + 2), pan=0.3)             # $1,027
place(swell((T["fill2End"] - T["same"]) / FPS, 0.035, 250, 1300), fr(T["same"]))       # weeks 27 → 52 fill
place(chime(0.05, 1980, dur=0.6), fr(T["motivated"] + 2), pan=0.3)          # WHILE MOTIVATED
place(chime(0.06, 2640, dur=0.8), fr(T["headline"] + 2))                    # the aha frame lands
place(chime(0.045, 1760, dur=0.7), fr(T["cta"] + 3))                        # CTA card appears
gain = np.full(N, GAIN)
v0, v1 = int(fr(VO_OFFSET) * SR), int((fr(T["voEnd"]) + 0.15) * SR)
duck = np.ones(N); duck[v0:v1] = VO_DUCK
k = int(0.08 * SR); duck = np.convolve(duck, np.ones(k) / k, mode="same")
L *= gain * duck; R *= gain * duck

fade = int(0.5 * SR)
for ch in (L, R): ch[-fade:] *= np.linspace(1, 0, fade) ** 1.5
pcm = (np.clip(np.stack([L, R], axis=1), -1, 1) * 32767).astype(np.int16)
with wave.open(dst, "wb") as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes(pcm.tobytes())
print("wrote", dst, "peak dBFS %.1f" % (20 * np.log10(max(np.max(np.abs(L)), np.max(np.abs(R))) + 1e-12)))
