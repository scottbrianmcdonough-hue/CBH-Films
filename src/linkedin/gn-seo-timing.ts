// Timings for the GN SEO case study animation (GNSeoCase.tsx). Shared with scripts/gn-seo-sfx.py, which imports this
// file through node, so every tick and settle lands on the frame the picture moves. Plain TypeScript, no JSX.

export const GN_SEO_FPS = 30;

// Paced to read (Scott, 16 Dec: "too fast to read"): each beat holds about two seconds after its last move.

// the clicks: a lime dot drops from the search box every DOT_EVERY frames from DOT_START until beat 3, each falling
// DOT_FALL frames
export const DOT_START = 18;
export const DOT_EVERY = 6;
export const DOT_FALL = 16;

// beat 1, the climb: the hotel's listing moves up a place on each swap, 7th to 3rd
export const SWAPS = [45, 75, 105, 135];
export const SWAP_LEN = 16;
export const CLIMB_END = SWAPS[SWAPS.length - 1] + SWAP_LEN;

// beat 2, page 1 fills up (Chris Kenny, 17 Dec: "make that page position even more pronounced ... AI, paid, potentially
// Google Maps, a carousel"): ads, the AI Overview, the map pack and a hotels carousel stack in above the results, one on
// each knock, pushing 3rd place below the first screen; the page then draws back to show how far down it sits, and the
// clicks counter runs down to -40% as the blocks catch three clicks in five
export const L2 = 205; // the line changes
export const STACK = [222, 248, 274, 300]; // sponsored, AI Overview, map, carousel: each starts to open
export const STACK_LEN = 22;
export const ZOOM = 300; // the page draws back to its full length, as the carousel opens (it opens off screen otherwise)
export const ZOOM_LEN = 44;
export const CLICKS_FROM = 392; // a beat on the full page first // the clicks counter runs down to -40%
export const CLICKS_LEN = 50;
export const CLICK_TICKS = [0, 10, 20, 30, 40].map((p) => CLICKS_FROM + Math.round((p / 40) * CLICKS_LEN)); // 0, -10 ... -40

// beat 3, every channel: the page steps back, the channels come in, booking page views climb to +66.4%
export const L3 = 540; // -40% held about 3s (Scott, 17 Dec: "a lot going on on the right, then we have to look at the left")
export const CHIPS = [560, 572, 584]; // Search, Paid, Direct
export const BARS = 604; // last year's bar comes up
export const GROW = 620; // this year's bar grows and the counter climbs
export const GROW_LEN = 60;
export const LAND = GROW + GROW_LEN; // +66.4% lands

// beat 4, Chris's line (the booking page views screen holds about 3.5s before it: Scott, "too fast to read this screen")
export const QUOTE = 800;
export const QUOTE2 = 835; // "Its role is evolving."
export const ATTRIB = 870;
export const LOGO = 890;
export const GN_SEO_FRAMES = 1010; // the end held about 4s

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
