"""Make the hotel postcards for The Grand Tour: each hotel's own photo (or a frame of its own footage), cropped to
16:9, cut to 160 x 90 and reduced to a few colours, so the game can draw it at twice the size as pixel art.

Writes src/images/postcard-<hotel>.png. Run from anywhere: python3 scripts/grand-tour/make_postcards.py
"""
import os
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', '..', 'public')
OUT = os.path.join(HERE, 'src', 'images')

# hotel: (photo or clip in public/, crop centre x and y as a share of the picture, crop width as a share of it,
#         options). Each crop keeps the hotel in the middle band, clear of the postcard's top and bottom panels.
# options: t = the clip's frame in seconds; colours (48 unless given); punch = the bright, green, 16 colour 8-bit
# look for a photo that comes out muddy (Ilsington's spring aerial: olive trees, soft light); crisp = (contrast,
# saturation, brightness) for a hazy photo, sharpened, so it reads as flat blocks of colour
CARDS = {
    'ilsington': ('campaigns/departures/hotels/ilsington-aerial.mp4', 0.66, 0.635, 0.66,
                  {'t': 1.0, 'colours': 16, 'punch': True}),
    'hatherley-manor': ('hotels/hatherley-manor/stills/exterior-lawn.jpg', 0.52, 0.4, 0.62, {}),
    'low-wood-bay': ('itineraries/lake-district/low-wood-bay-aerial.jpg', 0.36, 0.64, 0.66,
                     {'colours': 20, 'crisp': (1.3, 1.15, 1.0)}),
    'atholl-palace': ('campaigns/journey-new/atholl-palace-mountains.webp', 0.36, 0.62, 0.85,
                      {'colours': 20, 'crisp': (1.2, 1.2, 1.08)}),
}


def load(path, t):
    """The photo, or the clip's frame at t seconds."""
    if not path.endswith('.mp4'):
        return Image.open(path).convert('RGB')
    with tempfile.TemporaryDirectory() as tmp:
        frame = os.path.join(tmp, 'frame.png')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', path, '-frames:v', '1', frame], check=True)
        return Image.open(frame).convert('RGB')


def punch(card):
    """More contrast, olive and yellow-green turned towards spring green, brighter, lifted mid tones, sharpened."""
    card = ImageEnhance.Contrast(card).enhance(1.25)
    hsv = np.array(card.convert('HSV')).astype(float)
    hue = hsv[..., 0] * 360 / 255
    olive = (hue > 25) & (hue < 75)
    hue[olive] += 22 * (1 - abs(hue[olive] - 50) / 25)
    hsv[..., 0] = (hue % 360) * 255 / 360
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.45, 0, 255)
    hsv[..., 2] = np.clip(hsv[..., 2] * 1.12, 0, 255)
    rgb = np.array(Image.fromarray(hsv.astype('uint8'), 'HSV').convert('RGB')).astype(float) / 255
    card = Image.fromarray((255 * rgb**0.8).astype('uint8'))
    return card.filter(ImageFilter.UnsharpMask(1, 60, 3))


def crisp(card, contrast, saturation, brightness):
    """More contrast and colour for a hazy photo, then sharpened."""
    card = ImageEnhance.Contrast(card).enhance(contrast)
    card = ImageEnhance.Color(card).enhance(saturation)
    card = ImageEnhance.Brightness(card).enhance(brightness)
    return card.filter(ImageFilter.UnsharpMask(1, 60, 3))


for name, (path, cx, cy, cw, opt) in CARDS.items():
    im = load(os.path.join(PUBLIC, path), opt.get('t', 0))
    w, h = im.size
    cw_px = w * cw
    ch_px = cw_px * 9 / 16
    if ch_px > h:
        ch_px = h
        cw_px = ch_px * 16 / 9
    x0 = min(max(0, cx * w - cw_px / 2), w - cw_px)
    y0 = min(max(0, cy * h - ch_px / 2), h - ch_px)
    card = im.crop((round(x0), round(y0), round(x0 + cw_px), round(y0 + ch_px))).resize((160, 90), Image.LANCZOS)
    if opt.get('punch'):
        card = punch(card)
    if opt.get('crisp'):
        card = crisp(card, *opt['crisp'])
    card = card.quantize(colors=opt.get('colours', 48), method=Image.Quantize.MAXCOVERAGE,
                         kmeans=4 if opt.get('punch') or opt.get('crisp') else 3, dither=Image.Dither.NONE)
    card.convert('RGB').save(os.path.join(OUT, 'postcard-' + name + '.png'), optimize=True)
    print('postcard-' + name + '.png')
