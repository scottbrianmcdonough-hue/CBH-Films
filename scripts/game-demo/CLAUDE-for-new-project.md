# CBH games

Games for Classic British Hotels events and sales stands. Read this file before every change and follow it.

## Brand

- Colours: black `#000000` background, gold `#c7ab77` for accents, caps and the wheel, cream `#f5efe3` for text.
  Pale `#f2f0f0` and light beige `#ebe8e4` only as neutrals. No other colours unless asked.
- Type: Cormorant Garamond (medium) for headings and prize names. Open Sans 700 for small caps labels, in gold,
  tracking .06em. The font files are in `brand/fonts/`: load them with @font-face, no font links.
- Logo: the CB monogram is `brand/cb-monogram.svg`, the full logo `brand/cbh-logo-on-dark.svg`. Never redraw them;
  recolour only to gold or white.
- Look: minimal and premium, plenty of black. Gold line icons, never emoji.

## Copy

- British English. Short, warm and confident.
- No hyphens in copy ("spin to win", not "spin-to-win").
- Never invent hotel names, places or offers. Prizes are placeholders until marketing confirms them, but their
  small print should read like real terms.

## Guardrails

- Phone first, then laptop and a big screen on a stand: nothing cut off or overlapping at 390, 1366 or 1920 pixels wide.
- No sign up, no personal data collected, nothing sent anywhere.
- Respect reduced motion. Playable from the keyboard (Space to spin).
- No external scripts or trackers.

## Code

- Plain HTML, CSS and JavaScript, no build step: `index.html`, `style.css`, `game.js`.
- Tidy: indented, commented by section, CSS in its own file grouped under headings, colours as named variables.
- After every change, check it against this file and say which rules you checked. Take phone and laptop
  screenshots before saying it is done.
- Commit each working version with a clear message.
- To ship: bundle everything into one self contained HTML file (fonts and logo inlined) that opens offline in any
  browser.
