#!/usr/bin/env python3
"""Sound for the GN SEO case study animation (GNSeoCase.tsx; Scott, 16 Dec: "an animation with sound effects", then
"more premium and corporate, not arcade").

Understated and unpitched where it moves, warm underneath; no music, no whooshes, no chimes, nothing that steps up a
scale (the first version's rising tocks read as a game):
  - a warm pad under it all (a low D with a fifth and a ninth, slow detuned sines through a soft low pass), very quiet,
    breathing up as the AI Overview opens, swelling as +66.4% lands and resolving under the logo
  - soft electronic UI throughout (Scott: the felt taps and detents were "like knocking", "not gavel"): clean sines
    with a millisecond attack, each sound on one pitch
  - the climb: a short high digital tick on each place the listing moves up, the same each time
  - the clicks: a soft blip for every other dot; the ones the AI Overview catches lower and muffled
  - the AI Overview opening: a quiet scatter of tiny pips as it writes (processing), a soft UI pop as it lands
  - the clicks counter and the booking page views counter: the same ticks as they tick over
  - the channels: three soft pops
  - +66.4% landing: a short soft confirm (one fifth, 90 ms) over a sub sine
Timings come from src/linkedin/gn-seo-timing.ts through node, so they match the picture.
Writes public/campaigns/gn-seo/soundtrack.wav (48 kHz stereo), about -18 LUFS, peaks at most -1.5 dBFS.
Usage: python3 scripts/gn-seo-sfx.py
"""
import json
import os
import re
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
DUR = T["GN_SEO_FRAMES"] / FPS
N = int(DUR * SR)
tt = np.arange(N) / SR
rng = np.random.default_rng(16)
sec = lambda frame: frame / FPS


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def lp(x, hi, order=2):
    return sosfilt(butter(order, hi, "low", fs=SR, output="sos"), x)


# the sounds are soft electronic UI (Scott, 16 Dec: the felt taps and detents were "like knocking", "more subtle
# electronic ... not gavel"): short clean sines with a millisecond attack, one pitch each, nothing that rings on

def _env(n, dec, att=0.0008):
    t = np.arange(n) / SR
    return t, np.minimum(1, t / att) * np.exp(-t / dec)


# a digital tick: a very short high sine, the same each time
def tick(gain, f=2400, dec=0.006):
    n = int(0.04 * SR)
    t, e = _env(n, dec)
    return gain * np.sin(2 * np.pi * f * t) * e


# a soft blip: a rounder sine, a little lower; muffled (low passed and lower) when the AI Overview catches it
def blip(gain, muffled=False):
    n = int(0.06 * SR)
    f = 1100 if muffled else 1650
    t, e = _env(n, 0.012 if muffled else 0.009)
    x = np.sin(2 * np.pi * f * t) * e
    return gain * (lp(x, 1400) if muffled else x)


# a UI pop: a sine falling quickly in pitch, like a bubble on a screen
def pop(gain, f0=900, f1=520, dec=0.03):
    n = int(0.12 * SR)
    t, e = _env(n, dec, 0.0015)
    f = f1 + (f0 - f1) * np.exp(-t / 0.012)
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * e


# processing: a scatter of tiny high pips over `length`, quiet, rising and falling, as the AI writes its answer
def shimmer(length, gain, count=26):
    n = int(length * SR)
    x = np.zeros(n)
    for i in range(count):
        at = int((i + rng.random() * 0.8) / count * (n - int(0.03 * SR)))
        env = np.sin(np.pi * at / n) ** 1.5
        p = tick(1.0, f=2200 + rng.random() * 1800, dec=0.004)
        x[at:at + len(p)] += p[: n - at] * env * (0.5 + 0.5 * rng.random())
    return gain * x


# a soft confirm: a short fifth (one moment, not a melody) over a sub sine easing in and out
def confirm(gain):
    n = int(1.4 * SR)
    t, e = _env(n, 0.09, 0.002)
    tone = (np.sin(2 * np.pi * 880 * t) + 0.6 * np.sin(2 * np.pi * 1320 * t)) * e
    sub = np.sin(2 * np.pi * 55 * t) * (1 - np.exp(-t / 0.03)) * np.exp(-t / 0.45)
    return gain * (0.5 * tone + sub)


# a deep soft bloom: a sub sine easing in and out
def bloom(gain, length=1.6):
    n = int(length * SR)
    t = np.arange(n) / SR
    env = (1 - np.exp(-t / 0.03)) * np.exp(-t / 0.55)
    return gain * np.sin(2 * np.pi * 55 * t) * env


# the pad: D2, A2, D3, E3 (a ninth over the octave), two slightly detuned sines each, softened
def pad():
    x = np.zeros(N)
    for f, g in [(73.42, 0.5), (110.0, 0.4), (146.83, 0.32), (164.81, 0.18), (220.0, 0.14)]:
        for d in (-0.6, 0.6):
            x += g * np.sin(2 * np.pi * (f + d) * tt + rng.random() * 6.28)
    x += 0.06 * lp(rng.standard_normal(N), 500)  # a little air in it
    return lp(x, 900, 4)


def level(points):
    """A smooth gain curve through (seconds, gain) points."""
    xs, ys = zip(*points)
    return np.interp(tt, xs, ys)


L = np.zeros(N)
R = np.zeros(N)


def put(x, at, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    x = x[: N - i]
    L[i:i + len(x)] += x * (1 - max(0, pan))
    R[i:i + len(x)] += x * (1 + min(0, pan))


# the pad, very quiet: in over the first second, up a little with the AI Overview, swelling into the landing, settling
# under the quote and resolving with the logo, out over the last second
bed = pad()
curve = level([
    (0, 0), (1.2, 0.05), (sec(T["AI_OPEN"]), 0.055), (sec(T["AI_OPEN"] + T["AI_LEN"]), 0.075),
    (sec(T["L3"]), 0.06), (sec(T["GROW"]), 0.07), (sec(T["LAND"]), 0.09), (sec(T["LAND"]) + 1.2, 0.08),
    (sec(T["QUOTE"]), 0.07), (sec(T["LOGO"]), 0.1), (DUR - 1.0, 0.08), (DUR, 0),
])
L += bed * curve
R += bed * curve

# the climb: a digital tick as each place is passed
for at in T["SWAPS"]:
    put(tick(0.22), sec(at + T["SWAP_LEN"] * 0.5))

# the clicks: every other dot, a soft blip; caught ones muffled
for i in range((T["L3"] - 6 - T["DOT_START"]) // T["DOT_EVERY"]):
    t = T["DOT_START"] + i * T["DOT_EVERY"]
    if i % 2:
        continue
    caught = t + T["DOT_FALL"] > T["AI_OPEN"] + 10 and i % 5 in (0, 1, 3)
    put(blip(0.05 if caught else 0.075, caught), sec(t + T["DOT_FALL"]), (rng.random() - 0.5) * 0.5)

# the AI Overview: a quiet processing shimmer as it opens, a soft pop as it lands
put(shimmer(sec(T["AI_LEN"]) + 0.3, 0.06), sec(T["AI_OPEN"]) - 0.05)
put(pop(0.2), sec(T["AI_OPEN"] + T["AI_LEN"]))

# the counters: ticks as they tick over
for at in T["CLICK_TICKS"][1:]:
    put(tick(0.13), sec(at))
for at in T["GROW_TICKS"]:
    put(tick(0.15), sec(at))

# the channels: three soft pops
for at in T["CHIPS"]:
    put(pop(0.16, 1000, 600), sec(at + 4))

# the landing: a soft confirm under the pad's swell
put(confirm(0.2), sec(T["LAND"]))

# the logo: a quieter bloom as the pad resolves
put(bloom(0.12, 2.0), sec(T["LOGO"] + 6))


# a small clean room: a short, open tail so the pips stay crisp
def room(x, decay=0.6, wet=0.14):
    n = int(SR * decay * 2)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * decay / 6.9))
    ir = bp(ir, 200, 7000)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * np.convolve(x, ir)[: len(x)]


mix = np.stack([room(L), room(R)], axis=1)
# gentle limiting only (the first version's tanh drive was part of what made it sound hard), peaks at -1.5 dBFS
mix *= 1.3 / np.max(np.abs(mix))
mix = np.tanh(mix)

os.makedirs("public/campaigns/gn-seo", exist_ok=True)
out = "public/campaigns/gn-seo/soundtrack.wav"


def write(x):
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def lufs():
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1])


# about -18 LUFS (quiet under the feed, a brand piece, not a track), peaks no higher than -1.5 dBFS
mix *= 0.5 / np.max(np.abs(mix))
write(mix)
mix *= 10 ** ((-18 - lufs()) / 20)
mix *= min(1.0, 10 ** (-1.5 / 20) / np.max(np.abs(mix)))
write(mix)
print(f"wrote {out}, {T['GN_SEO_FRAMES']} frames")
