#!/usr/bin/env python3
"""Extra synthesised SFX for credit-over-debit (original, royalty-free). Run from video/."""
import os, wave
import numpy as np
SR = 44100
OUT = "public/motion/credit-over-debit/sfx"
rng = np.random.default_rng(11)
T = lambda d: np.arange(int(SR * d)) / SR
def ring(f, d, dec, partials):
    x = T(d); return sum(a * np.sin(2*np.pi*f*r*x) * np.exp(-x*dec*(1+.35*i)) for i, (r, a) in enumerate(partials))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
    return np.fft.irfft(X * np.exp(-((np.log(np.maximum(f, 1)/np.sqrt(lo*hi)))/(np.log(hi/lo)/2))**4), len(x))
def noise(d): return rng.standard_normal(int(SR*d))
def put(buf, x, at, g=1.0):
    i = int(at*SR); n = min(len(x), len(buf)-i); buf[i:i+n] += x[:n]*g
def save(name, x, db):
    n = int(SR*.004); x[:n] *= np.linspace(0,1,n); m = int(SR*.03); x[-m:] *= np.linspace(1,0,m)
    x = x/np.abs(x).max()*10**(db/20); os.makedirs(OUT, exist_ok=True)
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())
BELL = [(1,1),(2.01,.55),(2.76,.4),(5.4,.22),(8.9,.1)]
# cash register: key clack, drawer slide, two bright bell strikes, coin rattle
b = np.zeros(int(SR*1.5))
put(b, bp(noise(.04),900,4000)*np.exp(-T(.04)*90), 0, 2.2)
put(b, bp(noise(.05),300,1800)*np.exp(-T(.05)*70), .07, 2.6)
put(b, ring(2350,1.2,5.5,BELL), .10, .55); put(b, ring(2960,1.2,4.5,BELL), .20, .75)
put(b, bp(noise(.22),1500,6000)*np.sin(np.linspace(0,np.pi,int(SR*.22)))**2, .16, .5)
for i in range(9): put(b, ring(rng.uniform(3800,6200),.15,40,[(1,1),(1.47,.6)]), .3+i*.045+rng.uniform(0,.02), .16)
save("register", b, -9)
# bank alert: two urgent descending pings, repeated
b = np.zeros(int(SR*.8)); P = [(1,1),(2,.3),(3,.12)]
for at in (0,.22):
    put(b, ring(1318.5,.3,14,P), at); put(b, ring(987.8,.3,14,P), at+.09)
save("alert", b, -11)
# freeze: rising glassy shimmer with crackle grains
b = np.zeros(int(SR*1.1))
for i in range(70):
    at = (rng.random()**.8)*.75; put(b, bp(noise(.02),2500,11000)*np.exp(-T(.02)*260), at, rng.uniform(.5,2.2))
for i,f in enumerate((2093,2637,3136,4186,5274)): put(b, ring(f,.8,7,[(1,1),(2.7,.3)]), .06*i, .16)
save("freeze", b, -12)
# lock: double metal clunk
b = np.zeros(int(SR*.45))
for at,g,f in ((0,.6,520),(.085,1,340)):
    put(b, ring(f,.3,38,[(1,1),(2.37,.7),(3.9,.4)]), at, g); put(b, bp(noise(.03),700,5000)*np.exp(-T(.03)*150), at, g*2.2)
    x=T(.2); put(b, np.sin(2*np.pi*90*x)*np.exp(-x*28), at, g)
save("lock", b, -9)
# impact: sub drop + crack
x = T(1.3); f = 42+95*np.exp(-x*18)
b = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*4.2); b += .25*np.tanh(3*b)
put(b, bp(noise(.18),200,3500)*np.exp(-T(.18)*32), 0, 1.3)
save("impact", b, -6)
# knock: plastic slap
b = np.zeros(int(SR*.22)); put(b, bp(noise(.06),900,5200)*np.exp(-T(.06)*75), 0, 2.4); put(b, ring(310,.2,42,[(1,1),(2.2,.5),(3.6,.3)]), 0, .9)
save("knock", b, -8)
# drain: falling tone
x = T(.7); f = 620*np.exp(-x*2.4)+70
b = np.sin(2*np.pi*np.cumsum(f)/SR); b = np.tanh(1.6*b)*(1-x/.7)**.8*np.minimum(1,x*40)
save("drain", b, -15)
# poof
n = noise(.35); save("poof", bp(n,250,2200)*np.exp(-T(.35)*13)*np.minimum(1,T(.35)*70), -11)
