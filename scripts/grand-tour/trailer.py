"""The Grand Tour trailer, 9:16 1080 x 1920, 30 fps, 15 bars of 2s cut to the 120 BPM chiptune.
Gameplay comes from the autopilot recording (/dev/shm/gt/frames + log.json), scaled 5x with nearest neighbour.
Writes raw frames to stdout for ffmpeg."""
import json, sys
from PIL import Image, ImageDraw, ImageFont

G = '/dev/shm/gt'
FONT = f'{G}/font/PressStart2P.ttf'
GOLD, PALE, DIM = (199, 171, 119), (242, 240, 240), (138, 131, 120)
W, H, FPS, BARF = 1080, 1920, 30, 60
LOG = json.load(open(f'{G}/log.json'))
STAGES = ['DARTMOOR', 'COTSWOLDS', 'LAKE DISTRICT', 'HIGHLANDS']
F = {s: ImageFont.truetype(FONT, s) for s in (24, 28, 36, 44, 52, 64, 84)}
CB = Image.open('/home/user/CBH-Films/public/brand/cb-watermark-gold.png').convert('RGBA')

# the edit: (first bar, bars, first game frame, caption lines)
CUTS = [
    (1, 1, 230, None),  # title over the opening, dimmed
    (2, 2, 100, ['DODGE THE', 'LOCALS']),
    (4, 1, 390, ['COLLECT THE', 'GOLD KEYS']),
    (5, 2, 785, ['STOP OVER AT', 'REAL HOTELS']),
    (7, 2, 980, ['MIND THE', 'TRACTOR']),
    (9, 2, 1725, ['IT ONLY GETS', 'FASTER']),
    (11, 1, 2589, ['HIGHLAND', 'COWS!']),
    (12, 2, 2842, ['MAKE IT TO', 'PITLOCHRY']),
]
GX, GY, SC = 15, 560, 5  # game window: 210 x 180 at 5x = 1050 x 900

STAGE_LEN = 3900  # as in src/game.js; the CUTS frames below were timed on the 2600 version, so re-time them after a new recording
HEART = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."]

def heart(d, x, y, on, s=5):
    for j, row in enumerate(HEART):
        for i, ch in enumerate(row):
            if ch == 'r':
                d.rectangle([x + i * s, y + j * s, x + i * s + s - 1, y + j * s + s - 1], fill=(160, 82, 114) if on else (60, 60, 60))

def centred(d, y, text, size, fill, shadow=True):
    f = F[size]; w = d.textlength(text, font=f)
    x = (W - w) / 2
    if shadow: d.text((x + size // 8, y + size // 8), text, font=f, fill=(58, 47, 28))
    d.text((x, y), text, font=f, fill=fill)

def typed(lines, t):
    """typewriter: two frames a character across the lines"""
    n = t // 2; out = []
    for l in lines:
        out.append(l[:max(0, n)]); n -= len(l)
    return out

def cabinet(img, d, gf, dim=1.0):
    s = LOG[min(gf, len(LOG) - 1)]
    game = Image.open(f'{G}/frames/f{min(gf, len(LOG) - 1):05d}.png').convert('RGB').resize((210 * SC, 180 * SC), Image.NEAREST)
    if dim < 1: game = Image.eval(game, lambda v: int(v * dim))
    d.rounded_rectangle([GX - 12, GY - 84, GX + 1050 + 11, GY + 900 + 84], 18, outline=GOLD, width=5)
    img.paste(game, (GX, GY))
    # HUD over the screen, under it the region and the miles to go
    d.text((GX + 8, GY - 58), 'SCORE', font=F[28], fill=GOLD)
    d.text((GX + 160, GY - 58), f"{s['score']:05d}", font=F[28], fill=PALE)
    d.text((GX + 440, GY - 58), 'KEYS', font=F[28], fill=GOLD)
    d.text((GX + 560, GY - 58), f"{s['keys']:02d}", font=F[28], fill=PALE)
    for k in range(3): heart(d, GX + 880 + k * 50, GY - 60, k < s['lives'])
    # real road miles a leg, as the game counts them (STAGE_LEN as in src/game.js)
    miles = round(sum(l * (1 - max(0, min(1, (s['x'] - k * STAGE_LEN) / STAGE_LEN))) for k, l in enumerate([20, 125, 200, 210])))
    d.text((GX + 8, GY + 900 + 30), STAGES[s['stage']], font=F[28], fill=GOLD)
    m = f'{miles} MI'; d.text((GX + 1042 - d.textlength(m, font=F[28]), GY + 900 + 30), m, font=F[28], fill=PALE)

def frame(n):
    img = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(img)
    bar, t = divmod(n, BARF)
    if bar == 0:  # presents
        cb = CB.resize((150, 162)); img.paste(cb, ((W - 150) // 2, 700), cb)
        lines = typed(['CLASSIC BRITISH HOTELS', 'PRESENTS'], t)
        centred(d, 930, lines[0], 36, GOLD); centred(d, 1000, lines[1], 28, PALE, False)
        return img
    if bar >= 14:  # end card
        cb = CB.resize((225, 243)); img.paste(cb, ((W - 225) // 2, 560), cb)
        centred(d, 880, 'THE GRAND', 84, GOLD); centred(d, 990, 'TOUR', 84, GOLD)
        centred(d, 1140, 'MOORS TO HIGHLANDS', 28, PALE, False)
        if (t // 15) % 2 == 0: centred(d, 1250, 'COMING SOON', 36, PALE, False)
        return img
    for (b0, nb, g0, cap) in CUTS:
        if b0 <= bar < b0 + nb:
            local = (bar - b0) * BARF + t
            if cap is None:  # the title, over the opening dimmed
                cabinet(img, d, g0 + local, dim=.35)
                centred(d, 820, 'THE GRAND', 84, GOLD); centred(d, 930, 'TOUR', 84, GOLD)
                centred(d, 1070, 'A ROAD TRIP ACROSS BRITAIN', 24, PALE, False)
            else:
                cabinet(img, d, g0 + local)
                for k, l in enumerate(typed(cap, local)):
                    if l: centred(d, 250 + k * 84, l, 64, GOLD if k == len(cap) - 1 else PALE)
            return img
    return img

if __name__ == '__main__':
    if len(sys.argv) > 1:  # stills for a check: frame numbers
        for a in sys.argv[1:]:
            frame(int(a)).save(f'{G}/tr-{a}.png')
    else:
        for n in range(15 * BARF):
            sys.stdout.buffer.write(frame(n).tobytes())
