import {
  L,
  type HeroCollageSpec,
  type Layout,
  type Rect,
  type Shot,
} from "../hotel-film/herocollage/HeroCollage";
import SHOTS from "../hotel-film/herocollage/shots-cbh.json";

// The New Year LinkedIn reel, recut as a collage of hero shots (Bianca, 21 Dec: "trim it
// down and make it snappier - please take out the individual hotels, instead showcase with a
// collage of hero shots inc meeting rooms, bedrooms, restaurants, food, spa, golf and some
// stunning exterior shots - finish with our logo with 'Powering quality independent
// hotels'"). Landscape for LinkedIn, no hotel names, no map. A theme a bar on the journey
// reel's track: exteriors (two bars, opening on the Forest of Arden drone shot), bedrooms,
// restaurants, food, spa, golf, meeting rooms; then over the breakdown the collection builds
// as a mosaic, its tiles fold into lights three beats before the drop and the lights burst
// into the CB on the drop (the journey reel's agreed ending), Bianca's line beneath.
// Hotels never named on screen. Photos are the CBH-site and hotel stills already used in
// earlier reels (file names say which hotel); Maids Head not used.
//
// Music: "Luxury" by Sub_Clair (Pixabay Content License), as on the journey reel: from its
// drop (file 10.2s) eight bars of groove, then the two-bar breakdown before the drop (file
// 6.04s) running into the same drop under the CB. A bar is 62.69 frames.

const BEAT = 62.69 / 4;
const shots = Object.fromEntries(
  Object.entries(SHOTS).map(([k, v]) => [
    k,
    { ...v, size: v.size as [number, number] } as Shot,
  ]),
) as Record<string, Shot>;
// where each photo's subject sits, for the crops
const FOCUS: Record<string, [number, number]> = {
  hythe: [0.5, 0.45],
  gisExt: [0.5, 0.4],
  oakleyDusk: [0.5, 0.55],
  ruthinCastle: [0.45, 0.5],
  holdsAerial: [0.55, 0.55],
  gisBed: [0.62, 0.55],
  dalBed: [0.75, 0.6],
  nailBed: [0.62, 0.55],
  ruthinBed: [0.45, 0.6],
  rowtonBed: [0.62, 0.55],
  kingFire: [0.3, 0.55],
  mountRest: [0.5, 0.55],
  ilsPlate: [0.65, 0.5],
  murPlate: [0.5, 0.45],
  wbPlate: [0.5, 0.45],
  ramTub: [0.6, 0.65],
  rowSpa: [0.45, 0.6],
  fairSpa: [0.35, 0.55],
  whitGolf: [0.3, 0.55],
  dalGolf: [0.45, 0.85], // below the faded sky
  hogGarden: [0.5, 0.6],
  hogDrawing: [0.45, 0.6],
};
Object.entries(FOCUS).forEach(([k, f]) => (shots[k] = { ...shots[k], focus: f }));

const lay = (beat: number, rects: Rect[], names: string[]): Layout => ({
  beat,
  tiles: names.map((shot, i) => ({ shot, rect: rects[i] })),
});

const layouts: Layout[] = [
  // exteriors
  lay(0, L.full(), ["arden"]),
  lay(2, L.halves(), ["hythe", "gisExt"]),
  lay(4, L.bigLeft(), ["oakleyDusk", "ruthinCastle", "holdsAerial"]),
  lay(6, L.thirds(), ["hintFacade", "frenshamDusk", "hatherley"]),
  // bedrooms
  lay(8, L.halves(), ["gisBed", "dalBed"]),
  lay(10, L.thirds(), ["nailBed", "ruthinBed", "rowtonBed"]),
  // restaurants
  lay(12, L.full(), ["hintRest"]),
  lay(14, L.bigRight(), ["mountRest", "kingFire", "birdcage"]),
  // food: a plate on every half beat
  {
    beat: 16,
    tiles: L.grid(2, 2).map((rect, i) => ({
      shot: ["ilsPlate", "shPlate", "murPlate", "wbPlate"][i],
      rect,
      at: 16 + i / 2,
    })),
  },
  lay(18, L.halves(), ["hardPlate", "rutPlate"]),
  // spa
  lay(20, L.full(), ["whitPoolRef"]),
  lay(22, L.thirds(), ["ramTub", "rowSpa", "fairSpa"]),
  // golf
  lay(24, L.full(), ["mountGolf"]),
  lay(26, L.halves(), ["whitGolf", "dalGolf"]),
  // meeting rooms
  lay(28, L.halves(), ["hayManor", "hogGarden"]),
  lay(30, L.bigLeft(), ["hayStone", "hayFitz", "hogDrawing"]),
];

const GROOVE_END = Math.round(32 * BEAT); // the eight bars of groove, then the breakdown
const DROP = GROOVE_END + Math.round((10.2 - 6.04) * 30);
const LIFT = DROP - Math.round(3 * BEAT);

export const cbhHeroCollage: HeroCollageSpec = {
  id: "cbh-hero-collage-wide",
  beat: BEAT,
  shots,
  layouts,
  // the whole collection, built over the breakdown, a tile every 2.5 frames
  mosaic: {
    beat: 32,
    cols: 6,
    rows: 4,
    build: 2.5,
    shots: [
      "hythe", "gisBed", "ilsPlate", "ramTub", "mountGolf", "hayManor",
      "kingFire", "ruthinCastle", "dalBed", "murPlate", "rowSpa", "hogGarden",
      "whitGolf", "hintRest", "oakleyDusk", "nailBed", "wbPlate", "whitPoolRef",
      "hayFitz", "rutPlate", "mountRest", "gisExt", "fairSpa", "holdsAerial",
    ],
  },
  lift: LIFT,
  line: "Powering quality independent hotels",
  durationInFrames: LIFT + 167,
  music: {
    src: "campaigns/showcase/luxury-outro.mp3",
    gain: 0.47,
    parts: [
      { at: 0, from: 10.2 },
      { at: GROOVE_END, from: 6.04 },
    ],
    fadeFrom: DROP + 70,
  },
};

// The same reel ending on CBH's 25 Years lockup in place of Bianca's line (Scott, 21 Dec).
// public/brand/cbh-25-years-lockup-wide.png is Scott's 1920 x 1080 file cropped to its own
// charcoal margin (1132 x 517, the lockup 1052 x 437 inside), unaltered.
export const cbhHeroCollage25: HeroCollageSpec = {
  ...cbhHeroCollage,
  id: "cbh-hero-collage-wide-25",
  lockup: {
    src: "brand/cbh-25-years-lockup-wide.png",
    width: 560,
    card: "#282924",
    top: 700,
    logoLift: 80,
  },
};
