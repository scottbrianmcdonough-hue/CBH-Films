"""Build The Grand Tour from its tidy source in src/ (index.html, style.css, game.js, images/).
The postcards in images/ come from make_postcards.py.

Writes:
  game.html                          one file for the Artifact page (and for mkrec.py's recording copy)
  out/grand-tour/the-grand-tour.html one standalone file to send round
  out/grand-tour/site/ + site.zip    the tidy folder as it is, for Lee to host
Run from anywhere: python3 scripts/grand-tour/build.py
"""
import base64
import os
import re
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
OUT = os.path.join(HERE, '..', '..', 'out', 'grand-tour')


def read(*p):
    with open(os.path.join(SRC, *p)) as f:
        return f.read()


html, css, js = read('index.html'), read('style.css'), read('game.js')

# the CB monogram goes inline in the single files, so they need nothing beside them
svg = read('images', 'cb-monogram.svg')
paths = ''.join(re.findall(r'<path[^>]*/>', svg))
mark = '<svg class="mark" viewBox="0 0 534.25 470" aria-hidden="true">' + paths + '</svg>'
single = re.sub(r'<img class="mark"[^>]*>', mark, html)
# the fonts go in as data URIs too
def inline_font(m):
    with open(os.path.join(SRC, m.group(1)), 'rb') as f:
        return 'url(data:font/woff2;base64,' + base64.b64encode(f.read()).decode() + ')'


css_single = re.sub(r'url\((fonts/[a-z0-9-]+\.woff2)\)', inline_font, css)
single = single.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css_single + '</style>')


# the hotels' photos go in as data URIs for the same reason
def inline_image(m):
    kind = 'jpeg' if m.group(1).endswith('.jpg') else 'png'
    with open(os.path.join(SRC, m.group(1)), 'rb') as f:
        return "'data:image/" + kind + ";base64," + base64.b64encode(f.read()).decode() + "'"


js_single = re.sub(r"'(images/(?:postcard|photo)-[a-z-]+\.(?:png|jpg))'", inline_image, js)
single = single.replace('<script src="game.js"></script>', '<script>\n' + js_single + '</script>')
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'the-grand-tour.html'), 'w') as f:
    f.write(single)

# a test copy for seeing the whole tour: no crashes count, N skips to the next stop (see TEST in game.js)
test = single.replace('<script>\n', '<script>\nwindow.GRAND_TOUR_TEST = { invincible: true };\n</script>\n<script>\n', 1)
test = test.replace('<div class="foot">', '<div class="foot">TEST COPY: crashes cost nothing, N skips ahead. ', 1)
with open(os.path.join(OUT, 'the-grand-tour-test.html'), 'w') as f:
    f.write(test)

# the Artifact page: its head and body without the document skeleton, which the host adds
desc = re.search(r'<meta name="description" content="([^"]*)">', single).group(1)
head = re.search(r'<head>(.*?)</head>', single, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', single, re.S).group(1)
head = re.sub(r'\s*<meta charset[^>]*>|\s*<meta name="viewport"[^>]*>', '', head)
head = head.replace('<meta name="description" content="' + desc + '">',
                    '<meta name="claude:search" content="' + desc + '">\n  <meta name="claude:viewport-fit-sides" content="cover">')
with open(os.path.join(HERE, 'game.html'), 'w') as f:
    f.write(head.strip() + '\n\n' + body.strip() + '\n')

# the tidy folders and their zips: site/ asks for a code (a private preview), site-open/ plays straight away;
# both are kept out of search engines while the game is a preview
GATE = 'GRANDTOUR'
for name, gate in (('site', GATE), ('site-open', '')):
    site = os.path.join(OUT, name)
    shutil.rmtree(site, ignore_errors=True)
    shutil.copytree(SRC, site)
    with open(os.path.join(site, 'index.html')) as f:
        page = f.read()
    page = page.replace('<link rel="stylesheet" href="style.css">',
                        '<meta name="robots" content="noindex, nofollow">\n  <link rel="stylesheet" href="style.css">', 1)
    if gate:
        page = page.replace('<script src="game.js"></script>',
                            "<script>window.GRAND_TOUR_GATE = '" + gate + "';</script>\n  <script src=\"game.js\"></script>", 1)
    with open(os.path.join(site, 'index.html'), 'w') as f:
        f.write(page)
    shutil.make_archive(os.path.join(OUT, 'the-grand-tour-' + name), 'zip', site)
print('built game.html, the-grand-tour.html, site/, site-open/ and their zips')
