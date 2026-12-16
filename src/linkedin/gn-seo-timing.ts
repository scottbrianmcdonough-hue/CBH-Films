// Timings for the GN SEO case study animation (GNSeoCase.tsx). Shared with scripts/gn-seo-sfx.py, which imports this
// file through node, so every tick and settle lands on the frame the picture moves. Plain TypeScript, no JSX.

export const GN_SEO_FPS = 30;

// beat 1, the climb: the hotel's listing moves up a place on each swap, 7th to 3rd
export const SWAPS = [34, 54, 74, 94];
export const SWAP_LEN = 14;
export const CLIMB_END = SWAPS[SWAPS.length - 1] + SWAP_LEN;

// beat 2, AI answers first: the AI Overview opens above the results and catches most of the clicks
export const L2 = 128; // the line changes
export const AI_OPEN = 140; // the box starts to open
export const AI_LEN = 26;
export const CLICKS_FROM = 176; // the clicks counter runs down to -40%
export const CLICKS_LEN = 40;
export const CLICK_TICKS = [0, 10, 20, 30, 40].map((p) => CLICKS_FROM + Math.round((p / 40) * CLICKS_LEN)); // 0, -10 ... -40

// beat 3, every channel: the page steps back, the channels come in, booking page views climb to +66.4%
export const L3 = 246;
export const CHIPS = [262, 270, 278]; // Search, Paid, Direct
export const BARS = 292; // last year's bar comes up
export const GROW = 304; // this year's bar grows and the counter climbs
export const GROW_LEN = 48;
export const LAND = GROW + GROW_LEN; // +66.4% lands

// beat 4, Chris's line
export const QUOTE = 392;
export const QUOTE2 = 414; // "Its role is evolving."
export const ATTRIB = 436;
export const LOGO = 452;
export const GN_SEO_FRAMES = 540; // the end held about 2.5s

// the counter's ticks on the climb: one a step of 10 points, quickening as the bar grows (ease out)
export const growTicks = () => {
  const out: number[] = [];
  for (let v = 10; v <= 60; v += 10) {
    // invert the ease out cubic: p = 1 - (1 - t)^3
    const t = 1 - Math.cbrt(1 - v / 66.4);
    out.push(GROW + Math.round(t * GROW_LEN));
  }
  return out;
};
