// Sales round up carousel (CBH-172, LinkedIn Mon 21 Dec): photos only, the portrait shots paired two to a
// 1200 x 627 slide (Scott, 18 Dec: "full bleed or a collage"), the small CB bottom right over a soft shade.
// Usage: node scripts/sales-roundup-carousel.js out/sales-roundup [slides, e.g. 4]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..", "public");
const PH = `${ROOT}/campaigns/sales-roundup-dec`;
const OUT = process.argv[2];
const data = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString("base64")}`;

/* each slide is two cells; pos = object-position, chosen so no face or head is cut */
const SLIDES = [
  [{ img: "01.jpg", pos: "50% 82%" }, { img: "02.jpg", pos: "50% 50%" }], // Forest of Arden: lunch, plate
  [{ img: "03.jpg", pos: "50% 52%" }, { img: "04.jpg", pos: "50% 18%" }], // AIEA: screen, elves
  [{ img: "05.jpg", pos: "50% 75%" }, { img: "06.jpg", pos: "50% 40%" }], // AIEA: grotto, jumpers
  // Hayley's Amex GBT event in London (Bianca, 18 Dec): landscape 800 x 600, so the sides are cropped; the
  // selfie framed on both faces with room either side
  [{ img: "amex-hayley-silva-selfie.jpg", pos: "62% 50%" }, { img: "amex-event-room.jpg", pos: "45% 50%" }],
];
// optional slide numbers to build (e.g. "4"), so finished slides are left untouched
const ONLY = process.argv[3] ? process.argv[3].split(",").map(Number) : null;

const css = `
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 627px; background: #000; overflow: hidden; display: flex; gap: 6px; position: relative; }
.cell { flex: 1; height: 627px; overflow: hidden; }
.cell img { width: 100%; height: 100%; object-fit: cover; display: block; }
.shade { position: absolute; right: 0; bottom: 0; width: 220px; height: 160px;
  background: radial-gradient(ellipse at 100% 100%, rgba(0,0,0,.55), rgba(0,0,0,0) 70%); }
.cb { position: absolute; right: 24px; bottom: 20px; height: 30px; filter: drop-shadow(0 1px 3px rgba(0,0,0,.5)); }
`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 627 }, deviceScaleFactor: 1 });
  for (const [i, cells] of SLIDES.entries()) {
    if (ONLY && !ONLY.includes(i + 1)) continue;
    const html = `<html><head><style>${css}</style></head><body>${cells
      .map((c) => `<div class="cell"><img style="object-position:${c.pos}" src="${data(`${PH}/${c.img}`, "image/jpeg")}"></div>`)
      .join("")}<div class="shade"></div><img class="cb" src="${data(`${ROOT}/brand/cb-watermark-cream.png`, "image/png")}"></body></html>`;
    await p.setContent(html, { waitUntil: "load" });
    await p.screenshot({ path: path.join(OUT, `sales-roundup-${String(i + 1).padStart(2, "0")}.png`) });
  }
  await b.close();
})();
