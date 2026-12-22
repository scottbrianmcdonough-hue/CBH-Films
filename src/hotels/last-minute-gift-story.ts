import type { UnwrapSpec } from "../hotel-film/unwrap/types";

// Last minute gift voucher Story (Scott, 22 Dec 2026: "do a story then", "like a reel"): three
// sleeps to Christmas, and CBH's gift vouchers arrive by email. The red bow on Hatherley Manor's
// tree carries the hook, the frame unwraps like gift paper into a stay (the fire, a drink, a bath,
// the bed), then unwraps again to CBH's own voucher artwork, with room under the words for the
// link sticker ("Send a stay", to classicbritishhotels.com/gift-vouchers/).
//
// Fact: instant email delivery, from CBH's corporate gifting post, fact checked 1 Dec 2026. Vouchers are for overnight stays only (Bianca,
// 1 Dec), so the line sells the night away, never a dinner or a treatment on its own.
//
// Hotels: Hatherley Manor (tree, bedroom), The Kingfisher (fireplace), Haycock Manor (cocktail),
// Ramside Hall's treehouse (copper bath). Not named on screen; mention them on the Story.
//
// The bow, the fireplace and the bath are steadied (scripts/steady-clip.py): the slowed bow stepped
// unevenly and the pans wobbled (Scott: "kinda juddery"). Render: scripts/render-unwrap-smooth.sh
// last-minute-gift-story <out.mp4> 61-131 278-348
//
// Music: "Happy Christmas Jazz (Jingle Bells)" by Art_Roseman (Pixabay 613249), its last sixteen
// seconds from beat 78 (46.31s), ~101 BPM, so the Story ends on the band's own last hit (61.54s).
// First peel on beat 84, cuts on the beat (87, 90, 92), the second peel on beat 96, where
// the bass drops out.
export const lastMinuteGiftStory: UnwrapSpec = {
  id: "last-minute-gift-story",
  music: {
    src: "music/festive/art_roseman-happy-christmas-jazz-jingle-bells-613249.mp3",
    trimmedSeconds: 63.6,
    startAt: 1389, // 46.31s
    gain: 0.5,
    fadeIn: 4,
    fadeFrom: 474, // after the last hit has rung out
  },
  durationInFrames: 490, // 16.3s
  ribbon: 24,
  peel: 44,
  smooth: true,
  push: 1.05,
  lands: [107, 324],
  opening: {
    foot: true,
    lines: ["Three sleeps left,", "one present short?"],
    still: {
      kind: "video",
      src: "campaigns/last-minute-gift/bow.mp4",
    },
  },
  sections: [
    {
      line: { text: ["Give them", "a night away"], until: 304 },
      shots: [
        {
          kind: "video",
          src: "campaigns/last-minute-gift/fireplace.mp4",
        },
        {
          kind: "video",
          src: "hotels/haycock-manor/clips/cocktail-smoke.mp4",
          from: 0.6,
        },
        {
          kind: "video",
          src: "campaigns/last-minute-gift/bath.mp4",
        },
        {
          kind: "video",
          src: "hotels/hatherley-manor/festive/bedroom.mp4",
          from: 0.5,
        },
      ],
      cuts: [160, 214, 250],
    },
  ],
  gift: {
    art: { src: "campaigns/black-friday/gift-vouchers.png", size: [1200, 909] },
    card: { eyebrow: "", title: [] },
    headline: "Gift vouchers", // no price (Scott)
    small: "Instant email delivery",
  },
  holdGift: true,
  endAt: 490,
  endCard: { lines: [], location: "" },
  watermark: {
    src: "brand/cb-watermark-cream.png",
    size: [100, 108],
    x: 920,
    y: 1452,
  },
};
