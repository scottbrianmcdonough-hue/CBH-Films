"""Build The Grand Tour from its tidy source: the CBH edition from src/, the Great National edition from gn-src/
(index.html, style.css, game.js, images/, fonts/). The CBH hotel photos in images/ come from make_postcards.py.

Writes, for each edition (<name> is the-grand-tour or the-grand-tour-gn):
  out/grand-tour/<name>.html             one standalone file to send round
  out/grand-tour/<name>-test.html        the same with tour mode on
  out/grand-tour/<site>/ + zip           the tidy folder with a code screen (site, site-gn) and without (site-open,
                                         site-gn-open), for Netlify or Lee to host
and for the CBH edition, game.html: one file for the Artifact page (and for mkrec.py's recording copy).
Run from anywhere: python3 scripts/grand-tour/build.py
"""
import base64
import os
import re
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'out', 'grand-tour')
EDITIONS = [
    # source folder, file name, site folder name, its monogram, whether it makes the Artifact page, and the hosted
    # preview's code (each game its own; was GRANDTOUR for both until the CBH game became The Scenic Route, 15 Dec)
    dict(src='src', name='the-grand-tour', site='site', mark='cb-monogram.svg', page=True, gate='SCENIC'),
    dict(src='gn-src', name='the-grand-tour-gn', site='site-gn', mark='gn-roundel.svg', page=False, gate='WILDATLANTIC'),
]


def build(src, name, site, mark, page, gate):
    SRC = os.path.join(HERE, src)

    def read(*p):
        with open(os.path.join(SRC, *p)) as f:
            return f.read()

    html, css, js = read('index.html'), read('style.css'), read('game.js')

    # the monogram goes inline in the single files, so they need nothing beside them
    svg = read('images', mark)
    box = re.search(r'viewBox="([^"]*)"', svg).group(1)
    paths = ''.join(re.findall(r'<path[^>]*/>', svg))
    inline = '<svg class="mark" viewBox="' + box + '" aria-hidden="true">' + paths + '</svg>'
    single = re.sub(r'<img class="mark"[^>]*>', inline, html)
    # any other svg image (the CBH edition's full logo) goes in as a data URI
    single = re.sub(r'src="(images/[a-z0-9-]+\.svg)"',
                    lambda m: 'src="data:image/svg+xml;base64,' + base64.b64encode(read(m.group(1)).encode()).decode() + '"', single)

    # the fonts go in as data URIs too
    def inline_font(m):
        with open(os.path.join(SRC, m.group(1)), 'rb') as f:
            return 'url(data:font/woff2;base64,' + base64.b64encode(f.read()).decode() + ')'

    css_single = re.sub(r'url\((fonts/[a-z0-9-]+\.woff2)\)', inline_font, css)
    single = single.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css_single + '</style>')

    # the hotels' photos go in as data URIs for the same reason
    def inline_image(m):
        with open(os.path.join(SRC, m.group(1)), 'rb') as f:
            return "'data:image/jpeg;base64," + base64.b64encode(f.read()).decode() + "'"

    js_single = re.sub(r"'(images/photo-[a-z-]+\.jpg)'", inline_image, js)
    single = single.replace('<script src="game.js"></script>', '<script>\n' + js_single + '</script>')
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.html'), 'w') as f:
        f.write(single)

    # a stand copy for an event iPad: no links out to the hotels' pages (see LINKS in game.js)
    stand = single.replace('<script>\n', '<script>\nwindow.GRAND_TOUR_STAND = true;\n</script>\n<script>\n', 1)
    with open(os.path.join(OUT, name + '-stand.html'), 'w') as f:
        f.write(stand)

    # a test copy for seeing the whole tour: no crashes count, N skips to the next stop (see TEST in game.js)
    test = single.replace('<script>\n', '<script>\nwindow.GRAND_TOUR_TEST = { invincible: true };\n</script>\n<script>\n', 1)
    test = test.replace('<div class="foot">', '<div class="foot">TEST COPY: crashes cost nothing, N skips ahead. ', 1)
    with open(os.path.join(OUT, name + '-test.html'), 'w') as f:
        f.write(test)

    # the Artifact page: its head and body without the document skeleton, which the host adds
    if page:
        desc = re.search(r'<meta name="description" content="([^"]*)">', single).group(1)
        head = re.search(r'<head>(.*?)</head>', single, re.S).group(1)
        body = re.search(r'<body>(.*?)</body>', single, re.S).group(1)
        head = re.sub(r'\s*<meta charset[^>]*>|\s*<meta name="viewport"[^>]*>', '', head)
        head = head.replace('<meta name="description" content="' + desc + '">',
                            '<meta name="claude:search" content="' + desc + '">\n  <meta name="claude:viewport-fit-sides" content="cover">')
        with open(os.path.join(HERE, 'game.html'), 'w') as f:
            f.write(head.strip() + '\n\n' + body.strip() + '\n')

    # the tidy folders and their zips: one asks for a code (a private preview), the -open one plays straight away;
    # both are kept out of search engines while the game is a preview
    for folder, code in ((site, gate), (site + '-open', '')):
        path = os.path.join(OUT, folder)
        shutil.rmtree(path, ignore_errors=True)
        shutil.copytree(SRC, path)
        with open(os.path.join(path, 'index.html')) as f:
            text = f.read()
        text = text.replace('<link rel="stylesheet" href="style.css">',
                            '<meta name="robots" content="noindex, nofollow">\n  <link rel="stylesheet" href="style.css">', 1)
        if code:
            text = text.replace('<script src="game.js"></script>',
                                "<script>window.GRAND_TOUR_GATE = '" + code + "';</script>\n  <script src=\"game.js\"></script>", 1)
        with open(os.path.join(path, 'index.html'), 'w') as f:
            f.write(text)
        shutil.make_archive(os.path.join(OUT, 'the-grand-tour-' + folder), 'zip', path)
    print('built', name + '.html', 'and', site + '/, ' + site + '-open/ and their zips')


for e in EDITIONS:
    build(**e)
