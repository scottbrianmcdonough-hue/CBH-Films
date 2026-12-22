import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { sans, serif } from "../hotel-film/theme";

// Great National Revenue Management (Scott, 27 Nov: next week's GN LinkedIn post, "While your team is busy with
// Christmas, someone can be getting January ready"). This take after Scott's notes on the rate table versions ("too
// fast to know what's going on", "don't make up the UI", "use the info"): nothing invented.
//   - The hook over GN's own hotels at dusk in a navy tint with a light snowfall, the Contact Centre video's look:
//     "December's busy." over a wall calendar filling up, the page turns, "January's quieter.", then "We set the
//     right price for every night." as January's dates tick off (dates only, no rates): the idea in plain words, for
//     someone outside hotels (Scott: "make it make sense to a newcomer or outsider, universal").
//   - Revanista as GN shows it, full bleed (Scott: not a "box thrown on top"): GN's own Revanista carousel cover cleared
//     of its text, logo and red decorations (scripts/revanista-devices-clean.py), the real rate screens on a laptop, a
//     monitor and a phone along the bottom of a white studio; "Powered by Revanista", the wording on GN's page.
//   - What the service gives a hotel, from GN's Revenue Management page, three points, 2.5 seconds apart, the list
//     building so each can be read: account manager, rate loading, price shopping
//     (Scott: "too fast", "maybe too much text").
//   - GN's white: "You look after Christmas. / We'll get January ready.", and the end card: the roundel travelling to
//     the middle, Great National Revenue Management, "Powered by" and Revanista's logo.
// No figures, no hyphens, em dashes or triads in the text. 4:5 and 16:9 (`wide`). Sound: scripts/gn-revenue-sfx.py
// (reads BEAT, END and T from here).

/* Colours */
const navy = "#182b3c";
const navyDeep = "#0f1e2b";
const lime = "#aabb17";
const white = "#ffffff";

/* Motion */
const out = Easing.out(Easing.cubic);
const io = Easing.inOut(Easing.cubic);
const RISE = 22;

const ramp = (f: number, start: number, len: number, ease = out) =>
  interpolate(f, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

const enter = (f: number, start: number, away: number, y = 36): React.CSSProperties => {
  const p = ramp(f, start, RISE);
  const g = ramp(f, away, 16, io);
  return { opacity: p * (1 - g), transform: `translateY(${(1 - p) * y - g * 24}px)` };
};

// a seeded random, so every render is the same
const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/* Timing (frames at 30fps), on the track's beat (120 BPM, 15 frames), counted back from END: the end card lands on the
   track's last hit */
export const BEAT = 15;
export const END = 690; // the Revanista stretch 2.5s shorter (feedback, 29 Nov: "trim the dead time"): everything before it moved 5 beats on
const beat = (n: number) => END - n * BEAT;
export const T = {
  HOOK1: beat(46), // "December's busy." over December filling up (in from the first frame: LinkedIn previews it)
  DEC: [-36, beat(41)] as [number, number], // December's dates fill in, a few already booked on frame one
  FLIP: beat(39), // the page turns to January
  HOOK2: beat(38), // "January's quieter.", held 3s on the empty month (Scott: "I didn't get to January's quieter, I was
  // busy looking at the calendar")
  HOOK3: beat(32), // "We set the right price for every night." (what revenue management is, in one line)
  JAN: [beat(31), beat(24)] as [number, number], // January's dates tick off as the line lands, over 3.5s (Scott: "too fast"),
  // staggered and not every day (JAN_AT)
  HOOK_OUT: beat(22),
  DEVICES: beat(21), // Revanista as GN shows it
  FEATURES: [beat(18), beat(15), beat(12)], // three points, in plain words, 1.5 seconds apart (was 2: tightened, 29 Nov)
  CLEAR: beat(9), // the studio clears to white
  A1: beat(8), // "You look after Christmas."
  A2: beat(6), // "We'll get January ready."
  A_OUT: beat(1) - 4,
  END,
};
export const GN_REVENUE_FRAMES = T.END + 150; // the end card held ~4s (Scott: "hold the end card a tad longer")

/* What the service gives a hotel, from GN's Revenue Management page */
const FEATURES = [
  "Your own revenue manager",
  "Rates set two years ahead",
  "We watch competitors' prices",
];

/* Layouts */
type Layout = {
  x: number;
  badge: { top: number; size: number };
  hook: { size: number; top: number; width: number };
  cal: { left: number; top: number; w: number; cell: number; gap: number; head: number; num: number };
  title: { left: number; top: number; size: number; width: number };
  list: { left: number; top: number; step: number; size: number; width: number };
  answer: { size: number; tops: [number, number] };
  end: { cx: number; badge: [number, number]; title: [number, number]; line: [number, number, number]; logo: [number, number] };
  tint: string;
};

const LAYOUTS: Record<"tall" | "wide", Layout> = {
  tall: {
    x: 80,
    badge: { top: 80, size: 120 },
    hook: { size: 80, top: 222, width: 920 },
    cal: { left: 80, top: 432, w: 920, cell: 88, gap: 10, head: 50, num: 26 },
    title: { left: 80, top: 250, size: 60, width: 920 },
    list: { left: 80, top: 370, step: 80, size: 40, width: 920 },
    answer: { size: 84, tops: [510, 616] },
    end: { cx: 540, badge: [370, 190], title: [600, 84], line: [840, 24, 960], logo: [880, 220] },
    tint: "linear-gradient(180deg, rgba(24,43,60,0.80) 0%, rgba(24,43,60,0.70) 50%, rgba(24,43,60,0.84) 100%)",
  },
  wide: {
    x: 120,
    badge: { top: 70, size: 110 },
    hook: { size: 88, top: 440, width: 860 },
    cal: { left: 1000, top: 170, w: 800, cell: 76, gap: 9, head: 46, num: 24 },
    title: { left: 120, top: 220, size: 60, width: 760 },
    list: { left: 120, top: 340, step: 82, size: 38, width: 900 },
    answer: { size: 92, tops: [380, 490] },
    end: { cx: 960, badge: [170, 170], title: [380, 84], line: [610, 24, 900], logo: [650, 200] },
    tint: "linear-gradient(90deg, rgba(24,43,60,0.88) 0%, rgba(24,43,60,0.76) 45%, rgba(24,43,60,0.62) 100%)",
  },
};

/* Light snow over the navy: the only festive touch */
const Snow: React.FC<{ f: number; w: number; h: number }> = ({ f, w, h }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    {Array.from({ length: 70 }, (_, i) => {
      const speed = 0.7 + rand(i + 1) * 1.2;
      const size = 2 + rand(i + 2) * 4;
      const y = ((rand(i + 4) * (h + 60) + f * speed) % (h + 60)) - 30;
      const x = rand(i + 3) * w + Math.sin(f / 45 + i) * 14;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: "50%",
            background: white,
            opacity: 0.18 + rand(i + 5) * 0.3,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/* GN's own hotels behind, tinted GN navy, one at dusk held under the hook
   (Scott: "a weird flicker before each transition": the cuts between dark tinted photos read as flickers). Photos from GN's Our Hotels page (gn-key/hotels) */
const SHOTS: { src: string; tall: string; from: number }[] = [
  { src: "newtown-park", tall: "40% 50%", from: 0 },
];

const Hotels: React.FC<{ f: number; L: Layout; wide: boolean }> = ({ f, L, wide }) => {
  const i = SHOTS.reduce((acc, s, k) => (f >= s.from ? k : acc), 0);
  const shot = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].from : T.CLEAR + 20;
  const push = 1.06 + 0.05 * Math.min(1, (f - shot.from) / Math.max(1, end - shot.from));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(`campaigns/gn-key/hotels/${shot.src}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: wide ? "50% 50%" : shot.tall,
          filter: "blur(3px) saturate(0.9)",
          transform: `scale(${push})`,
        }}
      />
      <AbsoluteFill style={{ background: L.tint }} />
    </AbsoluteFill>
  );
};

/* A simple wall calendar, dates only (Scott: "add the calendar bit in the first part"; no rates, nothing invented):
   December fills up busy, the page turns, and January's dates are set, staggered (JAN_AT) */
const MONTHS = { dec: { name: "December 2026", offset: 1 }, jan: { name: "January 2027", offset: 4 } };
const SCATTER = (() => {
  const o = Array.from({ length: 31 }, (_, i) => i);
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(rand(i + 40) * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  const at: number[] = [];
  o.forEach((d, k) => (at[d] = k));
  return at;
})();

/* January doesn't tick off 1 to 31 in a row (feedback, 29 Nov: it read as ticking into the future all at once): the dates
   are set in a staggered order, the early weeks and the weekends first, and a few midweek nights late in the month are
   still open when the line leaves. The sound script mirrors this order. */
const JAN_OPEN = [19, 20, 26, 27, 28];
const NEVER = 1e9;
const JAN_AT = (() => {
  const off = MONTHS.jan.offset; // January 2027 starts on a Friday
  const days = Array.from({ length: 31 }, (_, d) => d).filter((d) => !JAN_OPEN.includes(d + 1));
  const key = (d: number) => Math.floor((d + off) / 7) + rand(d + 101) * 1.4 - ((d + off) % 7 >= 4 ? 1 : 0);
  const order = [...days].sort((a, b) => key(a) - key(b));
  const gaps = order.map((_, k) => 0.4 + rand(k + 201));
  const total = gaps.reduce((a, g) => a + g, 0);
  const at: number[] = Array(31).fill(NEVER);
  let cum = 0;
  order.forEach((d, k) => {
    at[d] = T.JAN[0] + (cum / total) * (T.JAN[1] - T.JAN[0]);
    cum += gaps[k];
  });
  return at;
})();

const Month: React.FC<{ f: number; m: "dec" | "jan"; c: Layout["cal"] }> = ({ f, m, c }) => {
  const { name, offset } = MONTHS[m];
  const pad = 40;
  return (
    <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", padding: pad, background: white, borderRadius: 26 }}>
      <div style={{ fontFamily: serif, fontWeight: 500, fontSize: c.head, color: navy, lineHeight: 1.1, marginBottom: 20 }}>{name}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: c.gap, marginBottom: 10 }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} style={{ fontFamily: sans, fontSize: c.num * 0.8, color: "#6b7b8a", textAlign: "center" }}>
            {d}
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridAutoRows: c.cell, gap: c.gap }}>
        {Array.from({ length: offset }, (_, i) => (
          <div key={`e${i}`} />
        ))}
        {Array.from({ length: 31 }, (_, d) => {
          const at = m === "dec" ? T.DEC[0] + (SCATTER[d] / 30) * (T.DEC[1] - T.DEC[0]) : JAN_AT[d];
          const p = ramp(f, at, 8);
          const filled = p > 0.5;
          return (
            <div
              key={d}
              style={{
                position: "relative",
                borderRadius: 12,
                // December books in navy; January's days turn a soft lime as each is set (the polish pass: the ticks alone
                // were too faint on a phone)
                background: m === "dec" ? (filled ? navy : "#eef1f4") : interpolate(p, [0, 1], [0, 1]) > 0.5 ? "#e6ecc2" : "#eef1f4",
                transform: `scale(${1 - 0.08 * Math.sin(Math.PI * p)})`,
                boxSizing: "border-box",
                padding: "8px 10px",
              }}
            >
              <span style={{ fontFamily: sans, fontSize: c.num, fontWeight: 600, color: m === "dec" && filled ? white : navy }}>{d + 1}</span>
              {m === "jan" ? (
                <svg width={c.cell * 0.42} height={c.cell * 0.42} viewBox="0 0 24 24" style={{ position: "absolute", right: 6, bottom: 4 }}>
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    fill="none"
                    stroke="#6f7d10"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={24}
                    strokeDashoffset={24 * (1 - p)}
                  />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Calendar: React.FC<{ f: number; c: Layout["cal"] }> = ({ f, c }) => {
  const turn = ramp(f, T.FLIP, 22, Easing.inOut(Easing.cubic));
  const angle = turn * 180;
  const away = ramp(f, T.HOOK_OUT, 16, io);
  const h = 40 * 2 + c.head * 1.1 + 20 + c.num + 10 + 5 * c.cell + 4 * c.gap;
  return (
    <div
      style={{
        position: "absolute",
        left: c.left,
        top: c.top,
        width: c.w,
        height: h,
        perspective: 2400,
        opacity: 1 - away,
        transform: `translateY(${-away * 24}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 26,
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          transform: `rotateY(${angle < 90 ? angle : angle - 180}deg)`,
        }}
      >
        <Month f={f} m={angle < 90 ? "dec" : "jan"} c={c} />
      </div>
    </div>
  );
};

/* A point of the service: a lime tick in a ring, the words beside it */
const Feature: React.FC<{ f: number; at: number; next?: number; text: string; top: number; L: Layout["list"]; away: number }> = ({
  f,
  at,
  next,
  text,
  top,
  L,
  away,
}) => {
  const dim = next === undefined ? 0 : ramp(f, next, 14) * 0.5; // dims once the next point arrives
  const p = ramp(f, at, 16);
  const tick = ramp(f, at + 4, 12);
  const g = ramp(f, away, 16, io);
  const ring = Math.round(L.size * 1.35);
  return (
    <div
      style={{
        position: "absolute",
        left: L.left,
        top,
        width: L.width,
        display: "flex",
        alignItems: "center",
        gap: 20,
        opacity: p * (1 - g) * (1 - dim),
        transform: `translateX(${(1 - p) * -30}px)`,
      }}
    >
      <svg width={ring} height={ring} viewBox="0 0 24 24" style={{ flex: "none" }}>
        <circle cx="12" cy="12" r="11" fill={navy} />
        <path
          d="M7 12.5l3.2 3.2L17 9"
          fill="none"
          stroke={lime}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={16}
          strokeDashoffset={16 * (1 - tick)}
        />
      </svg>
      <span style={{ fontFamily: sans, fontSize: L.size, color: navy, lineHeight: 1.25 }}>{text}</span>
    </div>
  );
};

/* The film */
export const GNRevenue: React.FC<{ wide?: boolean; sound?: boolean }> = ({ wide = false, sound = true }) => {
  const f = useCurrentFrame();
  const L = LAYOUTS[wide ? "wide" : "tall"];
  const W = wide ? 1920 : 1080;
  const H = wide ? 1080 : 1350;

  const cleared = ramp(f, T.CLEAR, 20, io);
  const dev = ramp(f, T.DEVICES, 16, io);

  const E = L.end;
  const travel = ramp(f, T.A_OUT, 34, io); // the roundel heads for the middle as the answer leaves
  const title = ramp(f, T.END + 12, 24);
  const title2 = ramp(f, T.END + 20, 24);
  const line = ramp(f, T.END + 46, 24);
  const logo = ramp(f, T.END + 56, 24);
  const badgeSize = interpolate(travel, [0, 1], [L.badge.size, E.badge[1]]);
  const badgeLeft = interpolate(travel, [0, 1], [L.x, E.cx - E.badge[1] / 2]);
  const badgeTop = interpolate(travel, [0, 1], [L.badge.top, E.badge[0]]);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #ffffff 0%, #ffffff 36%, #eef1f4 100%)" }}>
      {/* the track and a soft tap as each point lands (scripts/gn-revenue-sfx.py) */}
      {sound ? <Audio src={staticFile("campaigns/gn-revenue/soundtrack.wav")} /> : null}

      {/* GN's hotels in GN navy with a light snowfall, clearing to white */}
      {cleared < 1 ? (
        <AbsoluteFill style={{ opacity: (1 - dev) * (1 - cleared) }}> {/* gone once the studio is in, so it never shows through as the studio clears (Scott: "leftover image") */}
          <AbsoluteFill style={{ background: navyDeep }} />
          <Hotels f={f} L={L} wide={wide} />
          <Snow f={f} w={W} h={H} />
        </AbsoluteFill>
      ) : null}

      {/* the studio, full bleed (Scott: no "box thrown on top"): GN's own carousel cover cleared of its text and logo,
          the real devices along the bottom */}
      <AbsoluteFill style={{ opacity: dev * (1 - cleared), overflow: "hidden" }}>
        {/* a slow, cinematic push (Scott: the depth move went "off the page", "slower, cinematic Ken Burns style"):
            eased over the whole stretch, anchored low so the devices stay in frame */}
        <Img
          src={staticFile(`campaigns/gn-revenue/revanista-plate-${wide ? "wide" : "tall"}.jpg`)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            // a push you can see (Scott: "Ken Burns can't notice"), pivoting on the laptop's left corner so nothing
            // leaves the frame (Scott: at 1.16 with a drift the laptop went "off the screen")
            // one smooth push (Scott: no step "nudge" on each point, "keep it smooth")
            transform: `scale(${1 + 0.1 * ramp(f, T.DEVICES, T.CLEAR + 20 - T.DEVICES, Easing.inOut(Easing.sin))})`,
            transformOrigin: wide ? "46% 90%" : "4% 92%",
          }}
        />
      </AbsoluteFill>

      {/* GN roundel, travelling to the middle for the end card */}
      <Img
        src={staticFile("brand/gn/gnh-badge.svg")}
        style={{ position: "absolute", left: badgeLeft, top: badgeTop, width: badgeSize, height: badgeSize }}
      />

      {/* the hook: a line at a time in the same place, the calendar under it */}
      {[
        { text: "December’s busy.", start: T.HOOK1 - RISE, away: T.FLIP - 4 }, // already in on frame one (LinkedIn's preview)
        { text: "January’s quieter.", start: T.HOOK2, away: T.HOOK3 - 4 },
        { text: "We set the right price for every night.", start: T.HOOK3, away: T.HOOK_OUT },
      ].map((l) => (
        <div
          key={l.text}
          style={{
            position: "absolute",
            left: L.x,
            top: L.hook.top,
            width: L.hook.width,
            fontFamily: serif,
            fontWeight: 500,
            fontSize: L.hook.size,
            lineHeight: 1.1,
            color: white,
            ...enter(f, l.start, l.away),
          }}
        >
          {l.text}
        </div>
      ))}
      <Calendar f={f} c={L.cal} />

      {/* Revanista, in the words of GN's own page */}
      <div
        style={{
          position: "absolute",
          left: L.title.left,
          top: L.title.top,
          width: L.title.width,
          fontFamily: serif,
          fontWeight: 500,
          fontSize: L.title.size,
          lineHeight: 1.15,
          color: navy,
          ...enter(f, T.DEVICES + 6, T.CLEAR),
        }}
      >
        Powered by Revanista
      </div>
      {/* what the service gives a hotel, the list building a point at a time */}
      {FEATURES.map((text, i) => (
        <Feature key={text} f={f} at={T.FEATURES[i]} next={T.FEATURES[i + 1]} text={text} top={L.list.top + i * L.list.step} L={L.list} away={T.CLEAR} />
      ))}

      {/* the answer, navy on white */}
      {[
        { text: "You look after Christmas.", start: T.A1, top: L.answer.tops[0] },
        { text: "We’ll get January ready.", start: T.A2, top: L.answer.tops[1] },
      ].map((l) => (
        <div
          key={l.text}
          style={{
            position: "absolute",
            left: L.x,
            top: l.top,
            fontFamily: serif,
            fontWeight: 500,
            fontSize: L.answer.size,
            lineHeight: 1.1,
            color: navy,
            whiteSpace: "nowrap",
            ...enter(f, l.start, T.A_OUT),
          }}
        >
          {l.text}
        </div>
      ))}

      {/* end card: the roundel, the service, "Powered by" and Revanista's logo */}
      <div style={{ position: "absolute", left: 0, width: W, top: E.title[0], textAlign: "center", color: navy }}>
        <div style={{ fontFamily: serif, fontWeight: 500, fontSize: E.title[1], lineHeight: 1.08, opacity: title, transform: `translateY(${(1 - title) * 30}px)` }}>
          Great National
        </div>
        <div style={{ fontFamily: serif, fontWeight: 500, fontSize: E.title[1], lineHeight: 1.08, opacity: title2, transform: `translateY(${(1 - title2) * 30}px)` }}>
          Revenue Management
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: E.cx - E.line[2] / 2,
          width: E.line[2],
          top: E.line[0],
          textAlign: "center",
          fontFamily: sans,
          fontSize: E.line[1],
          lineHeight: 1.5,
          color: navy,
          opacity: line,
          transform: `translateY(${(1 - line) * 20}px)`,
        }}
      >
        Powered by
      </div>
      <Img
        src={staticFile("brand/revanista-logo-navy.png")}
        style={{
          position: "absolute",
          left: E.cx - E.logo[1] / 2,
          top: E.logo[0],
          width: E.logo[1],
          opacity: logo,
          transform: `translateY(${(1 - logo) * 20}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
