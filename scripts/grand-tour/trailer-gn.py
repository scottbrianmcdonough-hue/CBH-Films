"""The Wild Atlantic Tour launch trailer (the Great National edition), 9:16 1080 x 1920, 30 fps, cut on the bars of the
game's own Kerry reel (132 BPM, a bar 1.818s; music-gn.js renders it to /dev/shm/gt-gn/music.wav).
Gameplay from the autopilot recording (node record.js gn: /dev/shm/gt-gn/frames + log.json), scaled 5x, nearest neighbour.
Fonts and the roundel in /dev/shm/gt-gn (see README). Writes raw rgb24 frames to stdout for ffmpeg, or stills:
python3 trailer-gn.py 100 500 (frame numbers) -> /dev/shm/gt-gn/tr-<n>.png"""
import json, sys
from PIL import Image, ImageDraw, ImageFont

G = '/dev/shm/gt-gn'
FONT = f'{G}/font/PressStart2P.ttf'
SERIF = f'{G}/font/SourceSerif4-Italic.ttf'
LIME, WHITE, DIM, RED = (175, 189, 55), (255, 255, 255), (138, 154, 166), (210, 70, 75)
NAVY, SHADOW, OFF = (15, 30, 43), (11, 24, 34), (40, 60, 78)
W, H, FPS = 1080, 1920, 30
BAR = 60 / 132 * 4  # seconds a bar of the reel
LOG = json.load(open(f'{G}/log.json'))
STAGES = ['KERRY', 'CLARE', 'GALWAY', 'MAYO']
LEGS = [30, 105, 35, 150]  # km a leg, as in gn-src/game.js
STAGE_LEN = 3900  # as in gn-src/game.js
F = {s: ImageFont.truetype(FONT, s) for s in (24, 28, 36, 44, 52, 60, 64, 72)}
SF = ImageFont.truetype(SERIF, 46)
ROUNDEL = Image.open(f'{G}/roundel.png').convert('RGBA')
BARS = 16  # the reel's sixteen bars; its last note rings on under the end card
TOTAL = round((BARS * BAR + 2.2) * FPS)  # music-gn.js adds 2.2s for the final note

# the edit: (first bar, bars, first game frame, caption lines); bar 0 presents, bar 15 on is the end card
CUTS = [
    (1, 1, 120, None),  # the title over the opening, dimmed
    (2, 2, 530, ['DODGE THE', 'LOCALS']),  # sheep on the road, Kerry
    (4, 1, 765, ['COLLECT THE', 'KEYS']),
    (5, 1, 1255, ['GO FOR A', 'GOLD RUN']),
    (6, 2, 1385, ['STOP OVER AT', 'REAL HOTELS']),  # Ballyroe Lodge
    (8, 2, 1975, ['MIND THE', 'TRACTORS']),  # the convoy, Clare
    (10, 2, 3600, ['HERE COMES', 'THE RAIN']),  # Galway
    (12, 2, 4385, ['CATTLE ON', 'THE ROAD']),  # Mayo by night
    (14, 1, 4955, ['MAKE IT TO', 'BALLINA']),  # Great National Hotel Ballina
]
GX, GY, SC = 15, 560, 5  # game window: 210 x 180 at 5x = 1050 x 900
HEART = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."]

def bar_at(n):
    """the bar frame n falls in, and the frames since that bar began (bars land on the music, not on whole frames)"""
    b = int(n / FPS / BAR)
    return b, n - round(b * BAR * FPS)

def heart(d, x, y, on, s=5):
    for j, row in enumerate(HEART):
        for i, ch in enumerate(row):
            if ch == 'r':
                d.rectangle([x + i * s, y + j * s, x + i * s + s - 1, y + j * s + s - 1], fill=RED if on else OFF)

def centred(d, y, text, size, fill, shadow=True):
    f = F[size]; w = d.textlength(text, font=f)
    x = (W - w) / 2
    if shadow: d.text((x + size // 8, y + size // 8), text, font=f, fill=SHADOW)
    d.text((x, y), text, font=f, fill=fill)

def serif(d, y, text, fill=WHITE):
    w = d.textlength(text, font=SF); d.text(((W - w) / 2, y), text, font=SF, fill=fill)

def typed(lines, t):
    """typewriter: two frames a character across the lines"""
    n = t // 2; out = []
    for l in lines:
        out.append(l[:max(0, n)]); n -= len(l)
    return out

def roundel(img, size, y):
    r = ROUNDEL.resize((size, size), Image.LANCZOS); img.paste(r, ((W - size) // 2, y), r)

def cabinet(img, d, gf, dim=1.0):
    gf = min(gf, len(LOG) - 1); s = LOG[gf]
    game = Image.open(f'{G}/frames/f{gf:05d}.png').convert('RGB').resize((210 * SC, 180 * SC), Image.NEAREST)
    if dim < 1: game = Image.eval(game, lambda v: int(v * dim))
    d.rounded_rectangle([GX - 12, GY - 84, GX + 1050 + 11, GY + 900 + 84], 18, fill=(21, 44, 61), outline=LIME, width=5)
    img.paste(game, (GX, GY))
    d.text((GX + 8, GY - 58), 'SCORE', font=F[28], fill=LIME)
    d.text((GX + 160, GY - 58), f"{s['score']:05d}", font=F[28], fill=WHITE)
    d.text((GX + 440, GY - 58), 'KEYS', font=F[28], fill=LIME)
    d.text((GX + 560, GY - 58), f"{s['keys']:02d}", font=F[28], fill=WHITE)
    for k in range(3): heart(d, GX + 880 + k * 50, GY - 60, k < s['lives'])
    km = round(sum(l * (1 - max(0, min(1, (s['x'] - k * STAGE_LEN) / STAGE_LEN))) for k, l in enumerate(LEGS)))
    d.text((GX + 8, GY + 900 + 30), STAGES[s['stage']], font=F[28], fill=LIME)
    m = f'{km} KM'; d.text((GX + 1042 - d.textlength(m, font=F[28]), GY + 900 + 30), m, font=F[28], fill=WHITE)

def frame(n):
    img = Image.new('RGB', (W, H), NAVY); d = ImageDraw.Draw(img)
    bar, t = bar_at(n)
    if bar == 0:  # presents
        roundel(img, 190, 660)
        lines = typed(['GREAT NATIONAL', 'HOTELS & RESORTS', 'PRESENTS'], t)
        centred(d, 910, lines[0], 44, LIME); centred(d, 975, lines[1], 36, LIME); centred(d, 1060, lines[2], 28, WHITE, False)
        return img
    if bar >= 15:  # end card: the launch
        roundel(img, 240, 470)
        centred(d, 800, 'THE WILD', 72, LIME); centred(d, 900, 'ATLANTIC', 72, LIME); centred(d, 1000, 'TOUR', 72, LIME)
        serif(d, 1120, 'Kerry to Mayo, one key at a time')
        if (t // 14) % 2 == 0: centred(d, 1260, 'PLAY NOW', 52, WHITE)
        return img
    for (b0, nb, g0, cap) in CUTS:
        if b0 <= bar < b0 + nb:
            local = n - round(b0 * BAR * FPS)
            if cap is None:  # the title over the opening, dimmed
                cabinet(img, d, g0 + local, dim=.35)
                roundel(img, 150, 640)
                centred(d, 830, 'THE WILD', 72, LIME); centred(d, 930, 'ATLANTIC TOUR', 72, LIME)
                centred(d, 1060, 'A ROAD TRIP UP THE', 24, WHITE, False); centred(d, 1100, 'WILD ATLANTIC WAY', 24, WHITE, False)
            else:
                cabinet(img, d, g0 + local)
                for k, l in enumerate(typed(cap, local)):
                    if l: centred(d, 250 + k * 84, l, 64, LIME if k == len(cap) - 1 else WHITE)
            return img
    return img

if __name__ == '__main__':
    if len(sys.argv) > 1:
        for a in sys.argv[1:]:
            frame(int(a)).save(f'{G}/tr-{a}.png')
    else:
        for n in range(TOTAL):
            sys.stdout.buffer.write(frame(n).tobytes())
