// Sales round up carousel (CBH-172, LinkedIn Mon 21 Dec): six 1200 x 627 slides, each photo whole on the left beside a
// black text panel, the CB on black bottom right. Usage: node scripts/sales-roundup-carousel.js out/sales-roundup
const { chromium } = require("playwright");
const path = require("path");
const ROOT = "/home/user/CBH-Films/public";
const PH = `${ROOT}/campaigns/sales-roundup-dec`;
const OUT = process.argv[2];
const fs = require("fs");
const data = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString("base64")}`;
const SLIDES = [
  { img: "01.jpg", side: "left", pos: "50% 50%", caps: "Sales team round up",
    line: "December has been<br>a busy one", note: "A festive fam trip at Forest of Arden Hotel &amp; Country Club, and the AIEA Christmas event for The Rainbow Trust." },
  { img: "02.jpg", side: "left", caps: "Festive fam trip",
    line: "Christmas lunch at<br>Forest of Arden", note: "Thank you to Katharine Armstrong and her team." },
  { img: "03.jpg", side: "left", caps: "AIEA Christmas event",
    line: "In aid of<br>The Rainbow Trust" },
  { img: "04.jpg", side: "left", caps: "AIEA Christmas event",
    line: "The elves were<br>out in force" },
  { img: "05.jpg", side: "left", caps: "AIEA Christmas event",
    line: "Santa’s grotto<br>was open" },
  { img: "06.jpg", side: "left", caps: "Thank you, AIEA",
    line: "For bringing<br>everyone together", note: "Planning a meeting or event for the new year? Book a show round at Forest of Arden: Events@classicbritishhotels.com" },
];
const css = `
@font-face { font-family: Corm; src: url(${data(`${ROOT}/fonts/CormorantGaramond.woff2`, "font/woff2")}); }
@font-face { font-family: OS; src: url(${data(`${ROOT}/fonts/OpenSans.woff2`, "font/woff2")}); font-weight: 300 800; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 627px; background: #000; overflow: hidden; display: flex; }
.photo { height: 627px; flex: none; position: relative; }
.photo img { height: 627px; display: block; }
.panel { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 0 76px; position: relative; }
.caps { font: 700 22px OS; letter-spacing: .06em; text-transform: uppercase; color: #c7ab77; margin-bottom: 18px; }
.line { font: 500 54px/1.08 Corm; color: #F5EFE3; }
.note { font: 400 17px/1.5 OS; color: rgba(245,239,227,.72); margin-top: 26px; max-width: 520px; }
.cb { position: absolute; right: 26px; bottom: 22px; height: 30px; }
`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 627 }, deviceScaleFactor: 1 });
  for (const [i, s] of SLIDES.entries()) {
    const photo = `<div class="photo"><img src="${data(`${PH}/${s.img}`, "image/jpeg")}"></div>`;
    const panel = `<div class="panel"><div class="caps">${s.caps}</div><div class="line">${s.line}</div>${s.note ? `<div class="note">${s.note}</div>` : ""}</div>`;
    const html = `<html><head><style>${css}</style></head><body>${s.side === "left" ? photo + panel : panel + photo}<img class="cb" src="${data(`${ROOT}/brand/cb-watermark-cream.png`, "image/png")}"></body></html>`;
    await p.setContent(html, { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `sales-roundup-${String(i + 1).padStart(2, "0")}.png`) });
  }
  await b.close();
})();
