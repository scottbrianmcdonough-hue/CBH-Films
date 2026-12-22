#!/usr/bin/env python3
"""Sound for the GN SEO case study animation (GNSeoCase.tsx; Scott, 16 Dec: "an animation with sound effects", then
"more premium and corporate, not arcade").

Understated and unpitched where it moves (Scott, 16 Dec: the knocks, more subtle; soft electronic pips were tried and
were "annoying"), so every knock is quieter and softer than the first pass, warm underneath; no music, no whooshes, no chimes, nothing that steps up a
scale (the first version's rising tocks read as a game):
  - no pad (Scott, 17 Dec: "what's that weird hum": the low D pad's detuned sines beat about once a second and read as a
    hum on a phone); it still sets the level, so the knocks sit exactly where they did with it under them
  - the climb: a fine detent on each place the listing moves up, like a good dial: a tiny dry click, the same each time
  - the clicks: a soft trackpad tap for every other dot, far down; the ones the blocks catch muffled
  - page 1 filling (Chris Kenny, 17 Dec): a felt knock as each block (sponsored, Hotels pack, AI Overview, carousel) settles,
    a soft air under each opening; a longer, quieter air as the page draws back to its full length
  - the clicks counter and the booking page views counter: the same fine detents as they tick over
  - the channels: three low felt taps
  - +66.4% landing: a deep soft bloom (a sub sine under the pad's swell)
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


# a fine detent: a tiny dry click with a whisper of body, unpitched, the same every time
def detent(gain):
    n = int(0.025 * SR)
    t = np.arange(n) / SR
    tick = bp(rng.standard_normal(n), 2000, 6000) * np.exp(-t / 0.0008)
    body = lp(rng.standard_normal(n), 700) * np.exp(-t / 0.003) * 0.35
    return gain * (tick + body)


# a trackpad tap: softer and rounder than a mouse
def tap(gain, muffled=False):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 800, 4000 if not muffled else 1600) * np.exp(-t / 0.0025)
    return gain * x


# a low felt tap: damped, no pitch to speak of
def felt(gain):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = lp(rng.standard_normal(n), 380, 4) * np.exp(-t / 0.012)
    return gain * x / (np.max(np.abs(x)) + 1e-9)


# a soft air swell: band limited noise rising and falling over `length`
def air(length, gain):
    n = int(length * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 2
    x = bp(rng.standard_normal(n), 300, 3200, 3)
    return gain * x * env / np.max(np.abs(x))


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
    (0, 0), (1.2, 0.05), (sec(T["STACK"][0]), 0.055), (sec(T["ZOOM"] + T["ZOOM_LEN"]), 0.075),
    (sec(T["L3"]), 0.06), (sec(T["GROW"]), 0.07), (sec(T["LAND"]), 0.09), (sec(T["LAND"]) + 1.2, 0.08),
    (sec(T["QUOTE"]), 0.07), (sec(T["LOGO"]), 0.1), (DUR - 1.0, 0.08), (DUR, 0),
])
PAD = bed * curve  # used only to set the level below, never heard

# the climb: a detent as each place is passed
for at in T["SWAPS"]:
    put(detent(0.17), sec(at + T["SWAP_LEN"] * 0.5))

# the clicks: every other dot, a soft tap far down; caught ones muffled
for i in range((T["L3"] - 6 - T["DOT_START"]) // T["DOT_EVERY"]):
    t = T["DOT_START"] + i * T["DOT_EVERY"]
    if i % 2:
        continue
    caught = t + T["DOT_FALL"] > T["STACK"][0] + T["STACK_LEN"] - 4 and i % 5 in (0, 1, 3)
    put(tap(0.04 if caught else 0.055, caught), sec(t + T["DOT_FALL"]), (rng.random() - 0.5) * 0.5)

# page 1 filling: air as each block opens, a felt knock as it settles; air under the draw back
for at in T["STACK"]:
    put(air(sec(T["STACK_LEN"]) + 0.2, 0.05), sec(at) - 0.08)
    put(felt(0.14), sec(at + T["STACK_LEN"]))
put(air(sec(T["ZOOM_LEN"]) + 0.3, 0.06), sec(T["ZOOM"]) - 0.1)

# the counters: detents as they tick over
for at in T["CLICK_TICKS"][1:]:
    put(detent(0.11), sec(at))
for at in T["GROW_TICKS"]:
    put(detent(0.13), sec(at))

# the channels: three felt taps
for at in T["CHIPS"]:
    put(felt(0.12), sec(at + 4))

# the landing: the bloom under the pad's swell
put(bloom(0.16), sec(T["LAND"]))
put(felt(0.13), sec(T["LAND"]))

# the logo: a quieter bloom as the pad resolves
put(bloom(0.12, 2.0), sec(T["LOGO"] + 6))


# a larger, softer room than the first version: a longer tail, darker
def room(x, decay=0.9, wet=0.22):
    n = int(SR * decay * 2)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * decay / 6.9))
    ir = bp(ir, 150, 4500)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * np.convolve(x, ir)[: len(x)]


# the level is set on the mix with the pad, as it was approved, then the same gains go on the knocks alone
mix = np.stack([room(L + PAD), room(R + PAD)], axis=1)
knocks = np.stack([room(L), room(R)], axis=1)
# gentle limiting only (the first version's tanh drive was part of what made it sound hard), peaks at -1.5 dBFS
g1 = 1.3 / np.max(np.abs(mix))
mix = np.tanh(mix * g1)
knocks = np.tanh(knocks * g1)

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
g2 = 0.5 / np.max(np.abs(mix))
mix *= g2
write(mix)
g3 = 10 ** ((-18 - lufs()) / 20)
mix *= g3
g4 = min(1.0, 10 ** (-1.5 / 20) / np.max(np.abs(mix)))
write(knocks * g2 * g3 * g4)
print(f"wrote {out}, {T['GN_SEO_FRAMES']} frames")
