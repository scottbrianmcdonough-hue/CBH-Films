#!/usr/bin/env node
// The map for the New Year collage's opening (Bianca, 21 Dec: "just put the map frame back
// in to start the reel with", after page 3 of Lee's sales brochure, the collection as gold
// dots on Britain and Ireland): both islands (Natural Earth 1:10m, via world-atlas) fitted
// into the left of the 1920x1080 frame, and the collection's hotels from the map reel
// (src/hotel-film/journey/stops-cbh.json and extras-cbh.json, placed by town) projected onto it,
// with Great National's hotels in Ireland (src/linkedin/gn-map/hotels.json, from
// greatnationalhotels.com/our-hotels): the brochure shows them too, both groups being under
// the CB Chain Code (Scott: "there're no dots over the Irish map like the brochure").
// Usage: node scripts/collection-map.mjs (writes src/hotel-film/herocollage/collection-map.json)
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoPath, geoTransverseMercator } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const world = require("world-atlas/countries-10m.json");
const dir = new URL("../src/hotel-film/journey/", import.meta.url);
const hotels = ["stops-cbh.json", "extras-cbh.json"]
  .flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")))
  .filter((h) => !h.ghost)
  .concat(
    JSON.parse(
      readFileSync(
        new URL("../src/linkedin/gn-map/hotels.json", import.meta.url),
        "utf8",
      ),
    )
      .filter((h) => h.country === "ie")
      .map((h) => ({ ...h, id: `gn-${h.id}` })),
  );
const outFile = new URL(
  "../src/hotel-film/herocollage/collection-map.json",
  import.meta.url,
);
const countries = feature(world, world.objects.countries).features;
const uk = countries.find((c) => c.properties.name === "United Kingdom");
const ireland = countries.find((c) => c.properties.name === "Ireland");

const bbox = {
  type: "MultiPoint",
  coordinates: [
    [-10.5, 49.95],
    [1.8, 49.95],
    [1.8, 58.65],
    [-10.5, 58.65],
  ],
};
const projection = geoTransverseMercator()
  .rotate([4.5, 0])
  .fitExtent(
    [
      [190, 70],
      [1000, 1010],
    ],
    bbox,
  );
const path = geoPath(projection);
const round = (d) => d.replace(/(\d+\.\d{1})\d+/g, "$1");
const out = {
  uk: round(path(uk)),
  ireland: round(path(ireland)),
  hotels: hotels.map((h) => {
    const [x, y] = projection([h.lon, h.lat]);
    return { id: h.id, x: +x.toFixed(1), y: +y.toFixed(1) };
  }),
};
writeFileSync(outFile, JSON.stringify(out));
console.log("wrote", outFile.pathname);
