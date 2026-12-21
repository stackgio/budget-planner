"""Synthesise the two jar sounds (no samples, no licences): sfx/plip.wav, sfx/pour.wav"""
import numpy as np, wave, pathlib
R, rng = 48000, np.random.default_rng(4)
def save(n, x):
    x = (np.clip(x / np.abs(x).max() * .8, -1, 1) * 32767).astype("<i2")
    with wave.open(str(pathlib.Path(__file__).parent / "sfx" / n), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes(x.tobytes())
def blip(f0, f1, d):
    t = np.arange(int(R * d)) / R
    f = f0 + (f1 - f0) * (t / d) ** .6
    return np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t * 6 / d) * np.minimum(1, t / .002)
x = np.zeros(int(R * .45))
for at, a, b, d, v in [(0, 420, 1250, .13, 1), (.09, 700, 1700, .09, .45), (.17, 900, 1500, .07, .2)]:
    y = blip(a, b, d) * v; i = int(at * R); x[i:i + len(y)] += y
save("plip.wav", x)
n = int(R * 1.5); t = np.arange(n) / R
F = np.fft.rfft(rng.normal(size=n)); f = np.fft.rfftfreq(n, 1 / R)
x = np.fft.irfft(F * np.exp(-((np.log(f + 1) - np.log(900)) / .8) ** 2), n); x = x / np.abs(x).max() * .5
for _ in range(110):   # bubbles rise in pitch as the jar fills
    at = rng.uniform(.03, 1.3); y = blip(300 + 260 * at, 620 + 480 * at, rng.uniform(.03, .08)) * rng.uniform(.1, .4)
    i = int(at * R); y = y[:n - i]; x[i:i + len(y)] += y
save("pour.wav", x * np.minimum(1, t / .1) * np.minimum(1, (1.5 - t) / .35))
