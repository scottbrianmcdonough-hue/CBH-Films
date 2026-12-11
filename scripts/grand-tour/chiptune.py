"""An original 8-bit track for The Grand Tour trailer: 120 BPM, 15 bars of 2s (30s), Am F C G.
Bars 1-2 arpeggio only; band in on bar 3; a lift on bar 10 (it gets faster); a build on 13-14; a final chord on 15.
Writes a 48 kHz stereo WAV to argv[1]."""
import sys, numpy as np, wave

SR = 48000
BPM = 120
BEAT = 60 / BPM
BAR = BEAT * 4
BARS = 15
N = int(SR * BAR * BARS)
mix = np.zeros(N)

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def pulse(f, dur, duty=.25, vol=.2, decay=0.0):
    t = np.arange(int(SR * dur)) / SR
    w = np.where((t * f) % 1 < duty, 1.0, -1.0)
    env = np.minimum(1, t / .004) * np.exp(-t * decay) if decay else np.minimum(1, t / .004)
    env *= np.minimum(1, (dur - t) / .01).clip(0, 1)
    return w * env * vol

def tri(f, dur, vol=.3):
    t = np.arange(int(SR * dur)) / SR
    w = 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    env = np.minimum(1, (dur - t) / .01).clip(0, 1) * np.minimum(1, t / .003)
    return w * env * vol

rng = np.random.default_rng(3)
def noise(dur, vol=.15, decay=40, lp=False):
    n = int(SR * dur); t = np.arange(n) / SR
    w = rng.uniform(-1, 1, n)
    if lp: w = np.convolve(w, np.ones(6) / 6, 'same')
    return w * np.exp(-t * decay) * vol

def kick(vol=.5):
    dur = .16; t = np.arange(int(SR * dur)) / SR
    f = 150 * np.exp(-t * 30) + 45
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sign(np.sin(ph)) * np.exp(-t * 22) * vol

def put(sig, at):
    i = int(at * SR)
    if i >= N: return
    j = min(N, i + len(sig)); mix[i:j] += sig[:j - i]

# chords as midi roots and triads: Am F C G
CH = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]
# lead melody, two bars per phrase, (beat offset, midi, beats)
PHRASE_A = [(0, 76, .5), (.5, 72, .5), (1, 69, 1), (2, 72, .5), (2.5, 74, .5), (3, 76, 1),
            (4, 77, .5), (4.5, 76, .5), (5, 74, .5), (5.5, 72, .5), (6, 69, 1.5), (7.5, 72, .5)]
PHRASE_B = [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2, 79, 1), (3, 76, .5), (3.5, 74, .5),
            (4, 74, .5), (4.5, 76, .5), (5, 79, .5), (5.5, 81, .5), (6, 79, 2)]

for bar in range(BARS):
    t0 = bar * BAR
    root, tri_ = CH[bar % 4]
    last = bar == BARS - 1
    if last:
        # final chord: A minor to a bright A major stab, ringing out
        for k, m in enumerate([57, 61, 64, 69, 73, 76]):
            put(pulse(hz(m), 1.6, .5, .07, decay=1.6), t0 + k * .03)
        put(tri(hz(45), 1.6, .35) * np.exp(-np.arange(int(SR * 1.6)) / SR * 1.5), t0)
        put(kick(.5), t0); put(noise(1.2, .12, 3, lp=True), t0)
        continue
    # arpeggio: 16ths through the triad, an octave up
    arp = [m + 12 for m in tri_] + [tri_[1] + 24]
    vol = .06 if bar < 2 else .05
    for s in range(16):
        put(pulse(hz(arp[s % 4]), BEAT / 4 * .9, .125, vol), t0 + s * BEAT / 4)
    if bar < 2:
        continue
    # bass: root on 8ths, octave jumps
    for e in range(8):
        m = root - 12 + (12 if e % 2 else 0)
        put(tri(hz(m), BEAT / 2 * .85, .32), t0 + e * BEAT / 2)
    # drums: kick 1 and 3 (and the 'and' of 4 later on), snare 2 and 4, hats on 8ths
    fast = bar >= 9
    for b in range(4):
        if b in (0, 2): put(kick(), t0 + b * BEAT)
        if b in (1, 3): put(noise(.18, .2, 18, lp=True), t0 + b * BEAT)
    if fast: put(kick(.35), t0 + 3.5 * BEAT)
    for e in range(8 if not fast else 16):
        step = BEAT / 2 if not fast else BEAT / 4
        put(noise(.03, .05, 120), t0 + e * step)
    # build on bars 13-14: snare roll into the final bar
    if bar == 13:
        for s in range(16):
            put(noise(.06, .06 + .012 * s, 30, lp=True), t0 + s * BEAT / 4)
    # lead: phrase A on even pairs, B on odd, from bar 3
    pair = (bar - 2) // 2
    half = (bar - 2) % 2
    ph = PHRASE_A if pair % 2 == 0 else PHRASE_B
    for (o, m, d) in ph:
        o2 = o - half * 4
        if 0 <= o2 < 4:
            put(pulse(hz(m + (12 if bar >= 9 else 0) - (12 if bar >= 9 else 0)), d * BEAT * .92, .25 if bar < 9 else .5, .085, decay=1.5), t0 + o2 * BEAT)
            if bar >= 9:  # doubled an octave down when it lifts
                put(pulse(hz(m - 12), d * BEAT * .92, .25, .05, decay=1.5), t0 + o2 * BEAT)

# master: soft clip, a short room echo, normalise to -1 dBFS
mix = np.tanh(mix * 1.2)
d = int(SR * .09); echo = np.zeros_like(mix); echo[d:] = mix[:-d] * .18
L = mix + echo; R = mix + np.roll(echo, int(SR * .013))
st = np.stack([L, R], 1); st *= .89 / np.abs(st).max()
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1], N / SR, 's')
