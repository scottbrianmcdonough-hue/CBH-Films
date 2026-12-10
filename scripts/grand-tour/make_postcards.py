"""Make the hotel postcards for The Grand Tour: each hotel's own photo, cropped to 16:9, cut to 160 x 90 and
reduced to 48 colours, so the game can draw it at twice the size as pixel art.

Writes src/images/postcard-<hotel>.png. Run from anywhere: python3 scripts/grand-tour/make_postcards.py
"""
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', '..', 'public')
OUT = os.path.join(HERE, 'src', 'images')

# hotel: (photo in public/, crop centre x and y as a share of the photo, crop width as a share of the photo)
# each crop keeps the hotel in the middle band, clear of the postcard's top and bottom panels
CARDS = {
    'ilsington': ('campaigns/departures/posters/ilsington-aerial.jpg', 0.62, 0.6, 0.78),
    'hatherley-manor': ('hotels/hatherley-manor/stills/exterior-lawn.jpg', 0.52, 0.4, 0.62),
    'low-wood-bay': ('itineraries/lake-district/low-wood-bay-aerial.jpg', 0.36, 0.64, 0.66),
    'atholl-palace': ('campaigns/journey-new/atholl-palace-mountains.webp', 0.36, 0.62, 0.85),
}

for name, (path, cx, cy, cw) in CARDS.items():
    im = Image.open(os.path.join(PUBLIC, path)).convert('RGB')
    w, h = im.size
    cw_px = w * cw
    ch_px = cw_px * 9 / 16
    if ch_px > h:
        ch_px = h
        cw_px = ch_px * 16 / 9
    x0 = min(max(0, cx * w - cw_px / 2), w - cw_px)
    y0 = min(max(0, cy * h - ch_px / 2), h - ch_px)
    card = im.crop((round(x0), round(y0), round(x0 + cw_px), round(y0 + ch_px))).resize((160, 90), Image.LANCZOS)
    card = card.quantize(colors=48, method=Image.Quantize.MAXCOVERAGE, kmeans=3, dither=Image.Dither.NONE)
    card.convert('RGB').save(os.path.join(OUT, 'postcard-' + name + '.png'), optimize=True)
    print('postcard-' + name + '.png')
