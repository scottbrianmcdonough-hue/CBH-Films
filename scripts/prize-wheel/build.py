#!/usr/bin/env python3
"""Prize wheel: build the files to hand over from the tidy source in this folder.

Writes to out/prize-wheel/:
  site/                  the page as a full HTML document (noindex) with its css, js, fonts and images
  prize-wheel-site.zip   that folder zipped, to drag onto Netlify
  CBH-Prize-Wheel.html   one self-contained file (css, js, fonts and the CB inlined) that opens in any browser

index.html here is an Artifact-style fragment (no <html>/<head>), published as it is with the Artifact tool.
"""
import base64
import re
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'out' / 'prize-wheel'

# ---------- the page as a full document ----------
def document(body_html):
    """Split the fragment into its head bits (title, meta, link) and the rest, and wrap them in a document."""
    head, rest = [], []
    for line in body_html.splitlines():
        (head if re.match(r'\s*<(title|meta|link)\b', line) else rest).append(line)
    return (
        '<!doctype html>\n<html lang="en">\n<head>\n'
        '  <meta charset="utf-8">\n'
        '  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '  <meta name="robots" content="noindex, nofollow">\n'
        + ''.join('  ' + h.strip() + '\n' for h in head)
        + '</head>\n<body>\n' + '\n'.join(rest).strip() + '\n</body>\n</html>\n'
    )


def b64(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()


def build():
    page = document((HERE / 'index.html').read_text())

    # ---------- the site folder and its zip ----------
    site = OUT / 'site'
    shutil.rmtree(site, ignore_errors=True)
    site.mkdir(parents=True)
    (site / 'index.html').write_text(page)
    for name in ('style.css', 'wheel.js'):
        shutil.copy(HERE / name, site / name)
    shutil.copytree(HERE / 'fonts', site / 'fonts')
    shutil.copytree(HERE / 'images', site / 'images')
    shutil.copytree(HERE / 'vendor', site / 'vendor')
    zip_path = OUT / 'prize-wheel-site.zip'
    zip_path.unlink(missing_ok=True)
    shutil.make_archive(str(zip_path.with_suffix('')), 'zip', site)

    # ---------- the single file ----------
    css = (HERE / 'style.css').read_text()
    for font in (HERE / 'fonts').glob('*.woff2'):
        css = css.replace('url(fonts/' + font.name + ')', 'url(' + b64(font, 'font/woff2') + ')')
    js = (HERE / 'wheel.js').read_text().replace(
        'images/cb-monogram.svg', b64(HERE / 'images' / 'cb-monogram.svg', 'image/svg+xml')
    )
    for svg in (HERE / 'images').glob('*.svg'):  # the page's own images (the logo), inlined too
        page = page.replace('src="images/' + svg.name + '"', 'src="' + b64(svg, 'image/svg+xml') + '"')
    single = page.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '</style>')
    single = single.replace('<script src="wheel.js"></script>', '<script>\n' + js + '</script>')
    qr = (HERE / 'vendor' / 'qrcode.js').read_text()
    single = single.replace('<script src="vendor/qrcode.js"></script>', '<script>\n' + qr + '</script>')
    assert 'href="style.css"' not in single and 'src="wheel.js"' not in single and 'src="vendor/' not in single
    (OUT / 'CBH-Prize-Wheel.html').write_text(single)
    print('built', site.relative_to(OUT.parents[1]), zip_path.name, 'and CBH-Prize-Wheel.html')


if __name__ == '__main__':
    build()
