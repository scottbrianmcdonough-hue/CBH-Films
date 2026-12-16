#!/usr/bin/env python3
"""Sound for the GN SEO case study animation (GNSeoCase.tsx; Scott, 16 Dec: "an animation with sound effects").

UI sounds only, no music, no whooshes or chimes, in a small soft room:
  - the climb: a soft tock on each place the listing moves up, each a step higher (it is going up the page)
  - the clicks: a faint mouse click as each lime dot lands; the ones caught by the AI Overview duller and quieter
  - the AI Overview opening: a low breath of filtered noise and a soft settle as it lands
  - the clicks counter running down: four low ticks, each a step lower
  - the channels coming in: three small pops, rising
  - the booking page views climbing: a tick each 10 points, rising, then a warm low thump as +66.4% lands
  - the GN logo: a soft settle
Timings come from src/linkedin/gn-seo-timing.ts through node, so they match the picture.
Writes public/campaigns/gn-seo/soundtrack.wav (48 kHz stereo), peaks -1.5 dBFS.
Usage: python3 scripts/gn-seo-sfx.py
"""
import json
import os
import subprocess
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 30

js = """
import('./src/linkedin/gn-seo-timing.ts').then((m) => {
  const o = {};
  for (const [k, v] of Object.entries(m)) if (typeof v !== 'function') o[k] = v;
  o.GROW_TICKS = m.growTicks();
  console.log(JSON.stringify(o));
});
"""
T = json.loads(subprocess.run(["node", "--no-warnings", "--experimental-strip-types", "-e", js],
                              capture_output=True, text=True, check=True).stdout)
N = int(T["GN_SEO_FRAMES"] / FPS * SR)
rng = np.random.default_rng(16)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def lp(x, hi):
    return sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x)


# a soft wooden tock: a short sine with a pitch drop and a breath of noise
def tock(freq, gain, length=0.09):
    t = np.arange(int(length * SR)) / SR
    f = freq * (1 + 0.25 * np.exp(-t / 0.006))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.025)
    click = bp(rng.standard_normal(len(t)), 1500, 5000) * np.exp(-t / 0.0025) * 0.35
    return gain * (body + click)


# a mouse click: two tiny plastic clicks a few ms apart
def mouse(gain, bright=6000):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for dt, g in [(0, 1.0), (0.007, 0.5)]:
        i = int(dt * SR)
        k = n - i
        x[i:] += g * bp(rng.standard_normal(k), bright * 0.35, bright) * np.exp(-t[:k] / 0.0018)
    return gain * x


# a low breath: filtered noise swelling over `length`, then away
def breath(length, gain):
    n = int(length * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 2
    return gain * lp(bp(rng.standard_normal(n), 120, 1400), 900) * env


# a warm low thump: a soft sine at 70 Hz under a felt tap
def thump(gain):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.12)
    felt = lp(rng.standard_normal(n), 700) * np.exp(-t / 0.02) * 0.6
    return gain * (body + felt)


# a small room: decaying noise as the impulse response
def room(x, decay=0.35, wet=0.18):
    n = int(SR * decay * 2)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * decay / 6.9))
    ir = bp(ir, 250, 6000)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * np.convolve(x, ir)[: len(x)]


L = np.zeros(N)
R = np.zeros(N)


def put(x, frame, pan=0.0, dt=0.0):
    i = int((frame / FPS + dt) * SR)
    if i >= N:
        return
    x = x[: N - i]
    L[i:i + len(x)] += x * (1 - max(0, pan))
    R[i:i + len(x)] += x * (1 + min(0, pan))


semis = lambda base, k: base * 2 ** (k / 12)

# the climb: a tock on each swap, a step higher each time (a major pentatonic up from G4)
for k, at in enumerate(T["SWAPS"]):
    put(tock(semis(392, [0, 2, 4, 7][k]), 0.5), at + T["SWAP_LEN"] * 0.55)

# the clicks: the same dots as the picture (one every 5 frames from 18, landing 16 frames later; after the AI
# Overview opens, three in five are caught by it)
for i in range(44):
    t = 18 + i * 5
    if t >= T["L3"] - 6:
        break
    caught = t + 16 > T["AI_OPEN"] + 10 and i % 5 in (0, 1, 3)
    pan = (rng.random() - 0.5) * 0.6
    put(lp(mouse(0.12), 2200) if caught else mouse(0.2), t + 16, pan)

# the AI Overview: a breath as it opens, a soft settle as it lands
put(breath(T["AI_LEN"] / FPS + 0.2, 0.22), T["AI_OPEN"] - 3)
put(tock(150, 0.45, 0.2), T["AI_OPEN"] + T["AI_LEN"] - 2)

# the clicks counter: a tick on each 10 points down, a step lower each time
for k, at in enumerate(T["CLICK_TICKS"][1:]):
    put(tock(semis(330, [0, -2, -5, -7][k]), 0.28), at)

# the channels: three small pops, rising
for k, at in enumerate(T["CHIPS"]):
    put(tock(semis(523, [0, 4, 7][k]), 0.3, 0.07), at + 4)

# the booking page views: a tick each 10 points, rising, then the landing
for k, at in enumerate(T["GROW_TICKS"]):
    put(tock(semis(440, [0, 2, 4, 7, 9, 12][k]), 0.26, 0.07), at)
put(thump(0.75), T["LAND"])
put(tock(220, 0.3, 0.2), T["LAND"])

# the logo
put(thump(0.35), T["LOGO"] + 6)

mix = np.stack([room(L), room(R)], axis=1)
# soft limiting so the ticks come up and the thump doesn't stick out, then peaks at -1.5 dBFS (about -20 LUFS: sparse
# sounds, no bed under them)
mix *= 2.2 / np.max(np.abs(mix))
mix = np.tanh(mix)
mix *= 10 ** (-1.5 / 20) / np.max(np.abs(mix))

os.makedirs("public/campaigns/gn-seo", exist_ok=True)
out = "public/campaigns/gn-seo/soundtrack.wav"
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"wrote {out}, {T['GN_SEO_FRAMES']} frames")
