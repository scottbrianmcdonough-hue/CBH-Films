import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { sans, serif } from "./GNStats";
import {
  AI_LEN,
  AI_OPEN,
  ATTRIB,
  BARS,
  CHIPS,
  CLICKS_FROM,
  CLICKS_LEN,
  DOT_EVERY,
  DOT_FALL,
  DOT_START,
  GROW,
  GROW_LEN,
  L2,
  L3,
  LAND,
  LOGO,
  QUOTE,
  QUOTE2,
  SWAPS,
  SWAP_LEN,
} from "./gn-seo-timing";

// "Page 1 isn't what it used to be": Chris Kenny's case study ("Google Page 1: Better SEO Doesn't Mean More Traffic",
// Great National Group, Dec 2026) as a LinkedIn animation. Scott: the still led with "clicks fell 40%", which looks
// like the SEO failed, so the story runs the other way round: GN moved the hotel up Google; AI now answers first, so
// fewer people click through; so GN judges search alongside every channel, and the hotel's booking page views rose
// 66.4% year on year (supported by paid activity: said on screen). Chris's own line closes it.
//
// One idea a beat, each named by a short white line over the page, as in "Be the hotel AI recommends":
//   1. the climb: a search results page, the client's listing moving up from 7th to 3rd on four ticks, clicks (lime
//      dots) dropping from the search box onto it; the average position counts 7.3 to 2.8
//   2. the AI Overview opens above the results, pushing them down, and catches three clicks in five; the clicks
//      counter runs quietly down to -40% (white, no red)
//   3. the page steps back, Search, Paid and Direct come in, and this year's booking page views bar grows past last
//      year's to +66.4%
//   4. "SEO is not becoming less important. Its role is evolving." Chris Kenny, Great National Group; the GN logo
// Only Chris's figures; the hotel stays anonymous; no Google logo or colours, just a results page. No rule under any
// title, no letter spaced caps beyond Lee's .06em, no hyphens or em dashes in the words.
// 4:5 for the feed and 16:9 (`wide`); sound from scripts/gn-seo-sfx.py (`sound`), the silent cut without.

/* Colours (GN's own) */
const navy = "#152C3D";
const ink = "#192B40";
const lime = "#AFBD37";
const white = "#FFFFFF";
const soft = "rgba(255,255,255,0.72)";
const limeA = (a: number) => `rgba(175,189,55,${a})`;

/* Motion */
const out = Easing.out(Easing.cubic);
const io = Easing.inOut(Easing.cubic);
const ramp = (f: number, start: number, len: number, ease = out) =>
  interpolate(f, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
const rise = (f: number, start: number, y = 24): React.CSSProperties => {
  const p = ramp(f, start, 18);
  return { opacity: p, transform: `translateY(${(1 - p) * y}px)` };
};

/* The results page, in its own coordinates (the same in both layouts) */
const PAGE = { w: 900, h: 820 };
const RES_TOP = 146; // first result, under the search box and tabs
const ROW_H = 86;
const STEP = 96;
const AI_H = 300;
const OURS = 6; // the client's listing starts 7th (index 6)
const QUERY = "country hotel spa break";

/* Layouts */
type Layout = {
  header: { x: number; y: number; badge: number; text: number };
  line: { x: number; y: number; size: number };
  page: { x: number; y: number; scale: number };
  stat: { x: number; y: number; label: number; value: number; note?: number };
  chips: { x: number; y: number };
  growth: {
    label: { x: number; y: number };
    value: { x: number; y: number; size: number };
    note: { x: number; y: number; w: number };
    bars: { x: number; base: number; w: number; gap: number; h: number };
  };
  quote: { x: number; y: number; size: number; w: number };
  logo: { x: number; y: number; w: number };
};

const LAYOUTS: Record<"tall" | "wide", Layout> = {
  tall: {
    header: { x: 72, y: 64, badge: 76, text: 36 },
    line: { x: 72, y: 196, size: 46 },
    page: { x: 90, y: 290, scale: 1 },
    stat: { x: 90, y: 1146, label: 26, value: 80 },
    chips: { x: 72, y: 300 },
    growth: {
      label: { x: 72, y: 500 },
      value: { x: 72, y: 540, size: 132 },
      note: { x: 72, y: 716, w: 430 },
      bars: { x: 560, base: 1170, w: 180, gap: 40, h: 640 },
    },
    quote: { x: 72, y: 460, size: 76, w: 936 },
    logo: { x: 72, y: 1040, w: 300 },
  },
  wide: {
    header: { x: 120, y: 64, badge: 76, text: 36 },
    line: { x: 120, y: 300, size: 50 },
    page: { x: 900, y: 120, scale: 1.02 },
    stat: { x: 120, y: 420, label: 26, value: 150, note: 600 },
    chips: { x: 120, y: 410 },
    growth: {
      label: { x: 120, y: 560 },
      value: { x: 120, y: 600, size: 150 },
      note: { x: 120, y: 790, w: 600 },
      bars: { x: 1020, base: 960, w: 240, gap: 70, h: 640 },
    },
    quote: { x: 120, y: 220, size: 92, w: 1400 },
    logo: { x: 120, y: 780, w: 320 },
  },
};

/* Small parts */
const Caps: React.FC<{ size: number; color?: string; children: React.ReactNode }> = ({
  size,
  color = lime,
  children,
}) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size, letterSpacing: "0.06em", color }}>{children}</div>
);

// where the client's listing sits (as a row index, 6 to 2) at frame f
const oursAt = (f: number) => OURS - SWAPS.reduce((s, at) => s + ramp(f, at, SWAP_LEN, io), 0);
// the results' top edge: pushed down as the AI Overview opens
const resTop = (f: number) => RES_TOP + AI_H * ramp(f, AI_OPEN, AI_LEN, io);
const rowY = (f: number, slot: number) => resTop(f) + slot * STEP;

/* Clicks: lime dots falling from the search box. Before the AI Overview every one lands on the listing; after it,
   three in five land in the AI Overview, so two in five get through (clicks down 40%). */
const DOTS = Array.from({ length: Math.floor((L3 - 6 - DOT_START) / DOT_EVERY) }, (_, i) => {
  const t = DOT_START + i * DOT_EVERY;
  const ai = t + DOT_FALL > AI_OPEN + 10 && [0, 1, 3].includes(i % 5);
  return { t, ai, x: 140 + random(`seo-x-${i}`) * 640, y: random(`seo-y-${i}`) };
}).filter((d) => d.t < L3 - 6);
const FALL = DOT_FALL;

const Dots: React.FC<{ f: number }> = ({ f }) => (
  <>
    {DOTS.map((d, i) => {
      const p = ramp(f, d.t, FALL, Easing.in(Easing.quad));
      if (f < d.t || f > d.t + FALL + 12) return null;
      const land = d.t + FALL;
      const ty = d.ai ? RES_TOP + 70 + d.y * (AI_H - 110) : rowY(land, oursAt(land)) + ROW_H / 2;
      const y = interpolate(p, [0, 1], [118, ty]);
      const ring = ramp(f, land, 12);
      return (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: d.x - 8,
              top: y - 8,
              width: 16,
              height: 16,
              borderRadius: 8,
              background: lime,
              boxShadow: `0 0 12px ${limeA(0.7)}`,
              opacity: f < land ? Math.min(1, (f - d.t) / 3) : 0,
            }}
          />
          {f >= land ? (
            <div
              style={{
                position: "absolute",
                left: d.x - 8 - 18 * ring,
                top: ty - 8 - 18 * ring,
                width: 16 + 36 * ring,
                height: 16 + 36 * ring,
                borderRadius: "50%",
                border: `3px solid ${limeA(0.9 * (1 - ring))}`,
              }}
            />
          ) : null}
        </React.Fragment>
      );
    })}
  </>
);

/* The results page, drawn like Google's (Scott, 16 Dec: "more like google look"): its type, colours, the tabs, the
   AI Overview and result layout, with no Google logo or brand marks. Only generic sites; the client stays anonymous. */
const g = {
  font: "Arial, 'Liberation Sans', Helvetica, sans-serif",
  text: "#202124",
  grey: "#4D5156",
  faint: "#70757A",
  link: "#1A0DAB",
  blue: "#1A73E8",
  line: "#DADCE0",
  wash: "#F1F3F4",
};
// no real site, hotel or URL (Scott, 16 Dec): the site name and URL are grey bars, the titles generic
const RESULTS = [
  { siteW: 130, urlW: 170, title: "The best country spa breaks for 2026" },
  { siteW: 150, urlW: 140, title: "Top 10 country house hotels with spas" },
  { siteW: 110, urlW: 160, title: "Country spa break deals and offers" },
  { siteW: 140, urlW: 130, title: "Compare spa hotel prices in the UK" },
  { siteW: 120, urlW: 175, title: "Romantic countryside spa weekends" },
  { siteW: 100, urlW: 120, title: "Spa hotels near you: book online" },
];
const CLIENT = { siteW: 170, urlW: 190, title: "Spa breaks at our country house hotel" };

const GMagnifier: React.FC<{ color: string; size?: number }> = ({ color, size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx={10} cy={10} r={6.5} stroke={color} strokeWidth={2.4} fill="none" />
    <line x1={15} y1={15} x2={21} y2={21} stroke={color} strokeWidth={2.4} strokeLinecap="round" />
  </svg>
);

const Result: React.FC<{ r: (typeof RESULTS)[number]; fav: string }> = ({ r, fav }) => (
  <div style={{ fontFamily: g.font }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          background: g.wash,
          border: `1px solid ${g.line}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <div style={{ width: 14, height: 14, borderRadius: 4, background: fav }} />
      </div>
      <div>
        <div style={{ width: r.siteW, height: 12, borderRadius: 6, background: "rgba(32,33,36,0.45)" }} />
        <div style={{ width: r.urlW, height: 9, borderRadius: 5, background: "rgba(32,33,36,0.2)", marginTop: 7 }} />
      </div>
    </div>
    <div style={{ fontSize: 25, color: g.link, marginTop: 7, whiteSpace: "nowrap" }}>{r.title}</div>
  </div>
);

const FAVS = ["#7FA7C9", "#C98F7F", "#8FB08A", "#B9A06B", "#9C8FC0", "#7FB5B0"];
const TABS = ["All", "Images", "Maps", "News", "Videos", "More"];

const Page: React.FC<{ f: number }> = ({ f }) => {
  const p = oursAt(f);
  const ai = ramp(f, AI_OPEN, AI_LEN, io);
  const top = resTop(f);
  return (
    <div
      style={{
        position: "absolute",
        width: PAGE.w,
        height: PAGE.h,
        borderRadius: 24,
        background: white,
        boxShadow: "0 40px 100px rgba(0,0,0,0.45), 0 6px 18px rgba(0,0,0,0.2)",
        overflow: "hidden",
      }}
    >
      {/* the search box: query, clear, divider, search */}
      <div
        style={{
          position: "absolute",
          left: 36,
          right: 36,
          top: 22,
          height: 62,
          borderRadius: 31,
          background: white,
          boxShadow: "0 1px 6px rgba(32,33,36,0.28)",
          display: "flex",
          alignItems: "center",
          padding: "0 22px 0 28px",
          fontFamily: g.font,
          fontSize: 24,
          color: g.text,
        }}
      >
        <div style={{ flex: 1 }}>{QUERY}</div>
        <div style={{ fontSize: 30, color: g.faint, lineHeight: 1, marginRight: 16 }}>×</div>
        <div style={{ width: 1, height: 30, background: g.line, marginRight: 16 }} />
        <GMagnifier color={g.blue} />
      </div>
      {/* the tabs, All selected */}
      <div style={{ position: "absolute", left: 50, top: 96, display: "flex", gap: 30, fontFamily: g.font, fontSize: 17 }}>
        {TABS.map((t, i) => (
          <div key={t} style={{ color: i === 0 ? g.blue : g.grey, paddingBottom: 9, borderBottom: i === 0 ? `3px solid ${g.blue}` : "3px solid transparent" }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 128, height: 1, background: g.line }} />
      {/* the AI Overview, opening above the results */}
      <div
        style={{
          position: "absolute",
          left: 36,
          right: 36,
          top: RES_TOP - 10,
          height: Math.max(0, AI_H - 22) * ai,
          borderRadius: 18,
          background: "#F0F4F9",
          overflow: "hidden",
          opacity: Math.min(1, ai * 3),
        }}
      >
        <div style={{ position: "absolute", left: 26, top: 22, display: "flex", alignItems: "center", gap: 12 }}>
          <svg width={28} height={28} viewBox="0 0 24 24">
            <path d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z" fill={g.blue} />
          </svg>
          <span style={{ fontFamily: g.font, fontWeight: 700, fontSize: 22, color: g.text }}>AI Overview</span>
        </div>
        {/* its answer, then its sources */}
        {[1, 0.94, 0.86, 0.6].map((w, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 26,
              top: 80 + i * 32,
              width: 470 * w * ramp(f, AI_OPEN + 10 + i * 5, 14),
              height: 14,
              borderRadius: 7,
              background: "rgba(32,33,36,0.16)",
            }}
          />
        ))}
        <div style={{ position: "absolute", right: 24, top: 70, display: "flex", flexDirection: "column", gap: 12 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 260,
                height: 52,
                borderRadius: 12,
                background: white,
                border: `1px solid ${g.line}`,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 10px",
                opacity: ramp(f, AI_OPEN + 22 + i * 4, 10),
              }}
            >
              <div style={{ width: 34, height: 34, borderRadius: 8, background: FAVS[i + 1], opacity: 0.55 }} />
              <div>
                <div style={{ width: 150, height: 10, borderRadius: 5, background: "rgba(32,33,36,0.2)" }} />
                <div style={{ width: 100, height: 8, borderRadius: 4, background: "rgba(32,33,36,0.1)", marginTop: 7 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* the positions down the side */}
      {Array.from({ length: 7 }, (_, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: 18,
            width: 36,
            top: top + k * STEP + ROW_H / 2 - 14,
            textAlign: "center",
            fontFamily: g.font,
            fontSize: 20,
            color: "rgba(32,33,36,0.3)",
          }}
        >
          {k + 1}
        </div>
      ))}
      {/* the other results: each drops a place as the listing passes it */}
      {RESULTS.map((r, k) => {
        const slot = k + Math.min(1, Math.max(0, k + 1 - p));
        return (
          <div
            key={k}
            style={{ position: "absolute", left: 66, right: 36, top: top + slot * STEP, height: ROW_H, display: "flex", alignItems: "center", padding: "0 16px" }}
          >
            <Result r={r} fav={FAVS[k]} />
          </div>
        );
      })}
      {/* the client's listing, marked in GN's lime */}
      <div
        style={{
          position: "absolute",
          left: 66,
          right: 36,
          top: top + p * STEP,
          height: ROW_H,
          borderRadius: 14,
          background: "#F7F9EA",
          border: `3px solid ${lime}`,
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          boxShadow: "0 10px 26px rgba(25,43,64,0.14)",
          transform: "scale(1.02)",
        }}
      >
        <div style={{ flex: 1 }}>
          <Result r={CLIENT} fav={navy} />
        </div>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 20, color: ink, background: lime, padding: "5px 16px", borderRadius: 20 }}>
          Our client
        </div>
      </div>
      <Dots f={f} />
    </div>
  );
};

/* The line over each beat */
const LINES = [
  { from: 0, to: L2, text: "We moved a hotel up Google" },
  { from: L2, to: L3, text: "But AI now answers first" },
  { from: L3, to: QUOTE - 8, text: "So we measure every channel" },
];

/* The stat under the page: average position, then organic clicks */
const Stat: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  const pos = interpolate(f, [SWAPS[0], SWAPS[3] + SWAP_LEN], [7.3, 2.8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: io,
  });
  const clicks = Math.round(40 * ramp(f, CLICKS_FROM, CLICKS_LEN, io));
  const swap = ramp(f, L2 + 4, 14, io);
  const gone = ramp(f, L3, 14, io);
  // the wide cut has room for a line of context under each figure
  const item = (label: string, value: string, note: string, o: number, y: number) => (
    <div
      style={{
        position: "absolute",
        left: L.stat.x,
        top: L.stat.y,
        opacity: o * (1 - gone),
        transform: `translateY(${y}px)`,
      }}
    >
      <Caps size={L.stat.label}>{label}</Caps>
      <div
        style={{
          fontFamily: serif,
          fontWeight: 600,
          fontSize: L.stat.value,
          lineHeight: 1.1,
          color: white,
          marginTop: 6,
          fontFeatureSettings: "'lnum' 1, 'tnum' 1",
        }}
      >
        {value}
      </div>
      {L.stat.note ? (
        <div style={{ fontFamily: sans, fontSize: 28, lineHeight: 1.4, color: soft, marginTop: 18, width: L.stat.note, whiteSpace: "pre-line" }}>
          {note}
        </div>
      ) : null}
    </div>
  );
  return (
    <>
      {item("AVERAGE POSITION", pos.toFixed(1), "Across five generic search terms,\nyear on year", 1 - swap, -20 * swap)}
      {item("ORGANIC CLICKS", clicks ? `−${clicks}%` : "0%", "Year on year, as AI Overviews\nanswer more searches", swap, 20 * (1 - swap))}
    </>
  );
};

/* Beat 3: the channels and the year on year bars */
const Growth: React.FC<{ f: number; L: Layout }> = ({ f, L }) => {
  const g = L.growth;
  const away = ramp(f, QUOTE - 14, 14, io);
  const grow = ramp(f, GROW, GROW_LEN, out);
  const last = ramp(f, BARS, 16, io);
  const value = 66.4 * grow;
  const landed = ramp(f, LAND, 10, Easing.out(Easing.back(2.2)));
  const base = g.bars.h / 1.664; // last year's bar, so this year's is 1.664 times it
  return (
    <AbsoluteFill style={{ opacity: 1 - away }}>
      {/* the channels */}
      <div style={{ position: "absolute", left: L.chips.x, top: L.chips.y, display: "flex", gap: 16 }}>
        {["Search", "Paid", "Direct"].map((name, i) => (
          <div
            key={name}
            style={{
              fontFamily: sans,
              fontWeight: 600,
              fontSize: 32,
              color: white,
              padding: "12px 30px",
              borderRadius: 34,
              border: `2px solid ${i === 0 ? lime : "rgba(255,255,255,0.4)"}`,
              background: i === 0 ? limeA(0.14) : "rgba(255,255,255,0.06)",
              ...rise(f, CHIPS[i], 18),
            }}
          >
            {name}
          </div>
        ))}
      </div>
      {/* the figure */}
      <div style={{ position: "absolute", left: g.label.x, top: g.label.y, ...rise(f, BARS, 18) }}>
        <Caps size={L.stat.label}>BOOKING PAGE VIEWS</Caps>
      </div>
      <div
        style={{
          position: "absolute",
          left: g.value.x,
          top: g.value.y,
          fontFamily: serif,
          fontWeight: 600,
          fontSize: g.value.size,
          lineHeight: 1.1,
          color: white,
          fontFeatureSettings: "'lnum' 1, 'tnum' 1",
          opacity: ramp(f, GROW - 6, 8),
          transform: `scale(${1 + 0.06 * landed * (1 - ramp(f, LAND + 10, 14))})`,
          transformOrigin: "left center",
        }}
      >
        +{value.toFixed(1)}%
      </div>
      <div
        style={{
          position: "absolute",
          left: g.note.x,
          top: g.note.y,
          width: g.note.w,
          fontFamily: sans,
          fontSize: 28,
          lineHeight: 1.45,
          color: soft,
          ...rise(f, LAND + 4, 14),
        }}
      >
        Year on year, across every channel, supported by paid activity
      </div>
      {/* the bars: last year, this year */}
      {[0, 1].map((k) => {
        const h = k === 0 ? base * last : base + (g.bars.h - base) * grow;
        const show = k === 0 ? last : ramp(f, BARS + 6, 12);
        return (
          <React.Fragment key={k}>
            <div
              style={{
                position: "absolute",
                left: g.bars.x + k * (g.bars.w + g.bars.gap),
                top: g.bars.base - (k === 1 ? Math.max(h, base * show) : h),
                width: g.bars.w,
                height: k === 1 ? Math.max(h, base * show) : h,
                borderRadius: "14px 14px 0 0",
                background: k === 0 ? "rgba(255,255,255,0.22)" : lime,
                opacity: show,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: g.bars.x + k * (g.bars.w + g.bars.gap),
                width: g.bars.w,
                top: g.bars.base + 18,
                textAlign: "center",
                fontFamily: sans,
                fontWeight: 600,
                fontSize: 28,
                color: k === 0 ? soft : white,
                opacity: show,
              }}
            >
              {k === 0 ? "Last year" : "This year"}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

export const GNSeoCase: React.FC<{ wide?: boolean; sound?: boolean }> = ({ wide = false, sound = true }) => {
  const f = useCurrentFrame();
  const L = LAYOUTS[wide ? "wide" : "tall"];
  // the page steps back and fades for beat 3
  const back = ramp(f, L3, 18, io);
  const quote = ramp(f, QUOTE - 10, 14, io);
  return (
    <AbsoluteFill style={{ backgroundColor: navy }}>
      {sound ? <Audio src={staticFile(`campaigns/gn-seo/soundtrack.wav`)} /> : null}
      {/* GN's badge and name, from frame one (LinkedIn's preview); away for the logo at the end */}
      <div
        style={{
          position: "absolute",
          left: L.header.x,
          top: L.header.y,
          display: "flex",
          alignItems: "center",
          gap: 22,
          opacity: 1 - quote,
        }}
      >
        <Img src={staticFile("brand/gn-badge.png")} style={{ width: L.header.badge, height: L.header.badge }} />
        <span style={{ fontFamily: sans, fontWeight: 600, fontSize: L.header.text, color: white }}>
          Great National Group
        </span>
      </div>
      {/* the line for each beat; the first is there on frame one */}
      {LINES.map((b) => {
        const inn = b.from === 0 ? 1 : ramp(f, b.from, 14);
        const o = inn * (1 - ramp(f, b.to - 8, 8));
        return (
          <div
            key={b.text}
            style={{
              position: "absolute",
              left: L.line.x,
              top: L.line.y,
              width: wide ? 760 : 940,
              fontFamily: sans,
              fontWeight: 600,
              fontSize: L.line.size,
              lineHeight: 1.2,
              color: white,
              opacity: o,
              transform: `translateY(${(1 - inn) * 16}px)`,
            }}
          >
            {b.text}
          </div>
        );
      })}
      {/* the results page */}
      {back < 1 ? (
        <div
          style={{
            position: "absolute",
            left: L.page.x,
            top: L.page.y,
            width: PAGE.w,
            height: PAGE.h,
            transformOrigin: "50% 50%",
            transform: `scale(${L.page.scale * (1 - 0.12 * back)}) translateY(${40 * back}px)`,
            opacity: 1 - back,
          }}
        >
          <Page f={f} />
        </div>
      ) : null}
      <Stat f={f} L={L} />
      {f >= L3 - 2 && f < QUOTE + 6 ? <Growth f={f} L={L} /> : null}
      {/* Chris's line */}
      <div style={{ position: "absolute", left: L.quote.x, top: L.quote.y, width: L.quote.w }}>
        <div
          style={{
            fontFamily: serif,
            fontWeight: 600,
            fontSize: L.quote.size,
            lineHeight: 1.12,
            color: white,
            ...rise(f, QUOTE, 26),
          }}
        >
          {"“SEO is not becoming"}
          <br />
          less important.
        </div>
        <div
          style={{
            fontFamily: serif,
            fontWeight: 600,
            fontSize: L.quote.size,
            lineHeight: 1.12,
            color: lime,
            marginTop: 10,
            ...rise(f, QUOTE2, 26),
          }}
        >
          {"Its role is evolving.”"}
        </div>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 600,
            fontSize: wide ? 34 : 32,
            color: soft,
            marginTop: 44,
            ...rise(f, ATTRIB, 16),
          }}
        >
          <div style={{ color: "#FFFFFF" }}>Christopher Kenny</div>
          {/* his title (Scott, 16 Dec); one line in the wide cut, the company on its own line in the 4:5 */}
          <div style={{ fontWeight: 400, marginTop: 6 }}>
            {wide ? "Chief Marketing & Communications Officer, Great National Group" : "Chief Marketing & Communications Officer"}
          </div>
          {wide ? null : <div style={{ fontWeight: 400 }}>Great National Group</div>}
        </div>
      </div>
      <Img
        src={staticFile("brand/gn/gnh-logo-white.svg")}
        style={{
          position: "absolute",
          left: L.logo.x,
          top: L.logo.y,
          width: L.logo.w,
          ...rise(f, LOGO, 20),
        }}
      />
    </AbsoluteFill>
  );
};
