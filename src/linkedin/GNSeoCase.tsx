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
  STACK,
  STACK_LEN,
  SWAPS,
  SWAP_LEN,
  ZOOM,
  ZOOM_LEN,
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
//   2. page 1 fills up (Chris, 17 Dec: "make that page position even more pronounced ... AI, paid, potentially Google
//      Maps, a carousel"): sponsored results, the AI Overview, the map pack and a hotels carousel stack in above the
//      results, one a knock, pushing 3rd place off the first screen; the page draws back to its full length (taller,
//      so narrower in the same box) with the first screen's edge marked, the blocks catch three clicks in five and the
//      clicks counter runs quietly down to -40% (white, no red)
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
const OURS = 6; // the client's listing starts 7th (index 6)
const QUERY = "country house hotels uk";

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
    logo: { x: 72, y: 1040, w: 460 },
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
    logo: { x: 120, y: 770, w: 500 },
  },
};

/* Small parts */
const Caps: React.FC<{
  size: number;
  color?: string;
  children: React.ReactNode;
}> = ({ size, color = lime, children }) => (
  <div
    style={{
      fontFamily: sans,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: "0.06em",
      color,
    }}
  >
    {children}
  </div>
);

// where the client's listing sits (as a row index, 6 to 2) at frame f
const oursAt = (f: number) =>
  OURS - SWAPS.reduce((s, at) => s + ramp(f, at, SWAP_LEN, io), 0);
// the blocks that stack in above the results, top to bottom (each height includes the gap under it), in the order a
// real Google hotel search shows them (Scott, 18 Dec: "real google search"): ads, the Hotels pack with its map and
// prices, the AI Overview, a hotels carousel, then the organic results
const BLOCKS = [
  { key: "ads", h: 236 },
  { key: "map", h: 372 },
  { key: "ai", h: 314 },
  { key: "carousel", h: 284 },
] as const;
const STACK_TOP = RES_TOP - 10;
const opened = (f: number, k: number) => ramp(f, STACK[k], STACK_LEN, io);
// a block's top edge and its open height at frame f
const blockTop = (f: number, k: number) =>
  STACK_TOP + BLOCKS.slice(0, k).reduce((s, b, j) => s + b.h * opened(f, j), 0);
// the results' top edge: pushed down as each block opens
const resTop = (f: number) =>
  RES_TOP + BLOCKS.reduce((s, b, j) => s + b.h * opened(f, j), 0);
const rowY = (f: number, slot: number) => resTop(f) + slot * STEP;
// the page's full length once everything is in: down past the client's listing in 3rd
const LONG =
  RES_TOP + BLOCKS.reduce((s, b) => s + b.h, 0) + 2 * STEP + ROW_H + 40;
// the page draws back: it grows to its full length and scales to keep its height, so it narrows in the same box
const pageLen = (f: number) =>
  PAGE.h + (LONG - PAGE.h) * ramp(f, ZOOM, ZOOM_LEN, io);
// once the client's listing is pushed past the page's bottom edge, a lime tab pins there (Scott, 17 Dec: going off
// the bottom "seemed like a glitch"), so the push reads as meant; the clicks that get through land on it
const PIN_FROM_BOTTOM = 76;
const pinned = (f: number) =>
  interpolate(rowY(f, oursAt(f)) + ROW_H - pageLen(f), [24, 64], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) *
  (1 - ramp(f, ZOOM + 12, 10)); // away before the listing comes back up into view

/* Clicks: lime dots falling from the search box. Before the blocks every one lands on the listing; once they open,
   three in five land in one of them, so two in five get through (clicks down 40%). */
const DOTS = Array.from(
  { length: Math.floor((L3 - 6 - DOT_START) / DOT_EVERY) },
  (_, i) => {
    const t = DOT_START + i * DOT_EVERY;
    const land = t + DOT_FALL;
    const open = BLOCKS.map((_, k) => k).filter(
      (k) => land > STACK[k] + STACK_LEN - 4,
    );
    const caught = open.length > 0 && [0, 1, 3].includes(i % 5);
    const block = caught
      ? open[Math.floor(random(`seo-b-${i}`) * open.length)]
      : -1;
    return {
      t,
      block,
      x: 140 + random(`seo-x-${i}`) * 640,
      y: random(`seo-y-${i}`),
    };
  },
).filter((d) => d.t < L3 - 6);
const FALL = DOT_FALL;

const Dots: React.FC<{ f: number }> = ({ f }) => (
  <>
    {DOTS.map((d, i) => {
      const p = ramp(f, d.t, FALL, Easing.in(Easing.quad));
      if (f < d.t || f > d.t + FALL + 12) return null;
      const land = d.t + FALL;
      const ty =
        d.block >= 0
          ? blockTop(land, d.block) + 50 + d.y * (BLOCKS[d.block].h - 110)
          : Math.min(
              rowY(land, oursAt(land)) + ROW_H / 2,
              pageLen(land) - PIN_FROM_BOTTOM + 24,
            );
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
  { siteW: 130, urlW: 170, title: "The best country house hotels in the UK" },
  { siteW: 150, urlW: 140, title: "Top 10 UK country house hotels for 2026" },
  { siteW: 110, urlW: 160, title: "Country house hotel deals and offers" },
  { siteW: 140, urlW: 130, title: "Compare UK country house hotel prices" },
  { siteW: 120, urlW: 175, title: "Romantic country house breaks in the UK" },
  { siteW: 100, urlW: 120, title: "UK country house hotels: book online" },
];
const CLIENT = { siteW: 170, urlW: 190, title: "Our country house hotel" };

const GMagnifier: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 26,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle
      cx={10}
      cy={10}
      r={6.5}
      stroke={color}
      strokeWidth={2.4}
      fill="none"
    />
    <line
      x1={15}
      y1={15}
      x2={21}
      y2={21}
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </svg>
);

const Result: React.FC<{ r: (typeof RESULTS)[number]; fav: string }> = ({
  r,
  fav,
}) => (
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
        <div
          style={{ width: 14, height: 14, borderRadius: 4, background: fav }}
        />
      </div>
      <div>
        <div
          style={{
            width: r.siteW,
            height: 12,
            borderRadius: 6,
            background: "rgba(32,33,36,0.45)",
          }}
        />
        <div
          style={{
            width: r.urlW,
            height: 9,
            borderRadius: 5,
            background: "rgba(32,33,36,0.2)",
            marginTop: 7,
          }}
        />
      </div>
    </div>
    <div
      style={{
        fontSize: 25,
        color: g.link,
        marginTop: 7,
        whiteSpace: "nowrap",
      }}
    >
      {r.title}
    </div>
  </div>
);

const FAVS = ["#7FA7C9", "#C98F7F", "#8FB08A", "#B9A06B", "#9C8FC0", "#7FB5B0"];
const TABS = ["All", "Images", "Maps", "News", "Videos", "More"];

/* The blocks above the results. Each is drawn at its full height and clipped as it opens. Photos are GN's own hotels
   (Scott, 17 Dec: "make that real photos"), none with a sign or name in shot, and no names beside them. */
const HOTEL_PHOTO = (name: string) =>
  staticFile(`campaigns/gn-key/hotels/${name}.jpg`);
const Bar: React.FC<{
  w: number;
  h?: number;
  a?: number;
  style?: React.CSSProperties;
}> = ({ w, h = 12, a = 0.2, style }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: h / 2,
      background: `rgba(32,33,36,${a})`,
      ...style,
    }}
  />
);
const Stars: React.FC<{ rating: string }> = ({ rating }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      fontFamily: g.font,
      fontSize: 17,
      color: g.grey,
    }}
  >
    <span>{rating}</span>
    <span style={{ color: "#FBBC04", letterSpacing: 1 }}>★★★★★</span>
  </div>
);

// sponsored results: generic titles, no site
const ADS = [
  { siteW: 140, title: "Country house breaks from £129: book today" },
  { siteW: 120, title: "Country house weekends: save 20%" },
];
const Sponsored: React.FC = () => (
  <div style={{ position: "absolute", left: 30, right: 30, top: 6 }}>
    {ADS.map((r, i) => (
      <div key={i} style={{ marginBottom: 26, fontFamily: g.font }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: 16,
            color: g.text,
            marginBottom: 8,
          }}
        >
          Sponsored
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              background: g.wash,
              border: `1px solid ${g.line}`,
            }}
          />
          <div>
            <Bar w={r.siteW} a={0.45} />
            <Bar w={r.siteW + 40} h={9} style={{ marginTop: 7 }} />
          </div>
        </div>
        <div
          style={{
            fontSize: 25,
            color: g.link,
            marginTop: 7,
            whiteSpace: "nowrap",
          }}
        >
          {r.title}
        </div>
      </div>
    ))}
  </div>
);

const AIOverview: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <div
    style={{
      position: "absolute",
      left: 36,
      right: 36,
      top: 0,
      height: 290,
      borderRadius: 18,
      background: "#F0F4F9",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 26,
        top: 22,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <svg width={28} height={28} viewBox="0 0 24 24">
        <path
          d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z"
          fill={g.blue}
        />
      </svg>
      <span
        style={{
          fontFamily: g.font,
          fontWeight: 700,
          fontSize: 22,
          color: g.text,
        }}
      >
        AI Overview
      </span>
    </div>
    {/* its answer, then its sources */}
    {[1, 0.94, 0.86, 0.6].map((w, i) => (
      <Bar
        key={i}
        w={470 * w * ramp(f, at + 10 + i * 5, 14)}
        h={14}
        a={0.16}
        style={{ position: "absolute", left: 26, top: 80 + i * 32 }}
      />
    ))}
    <div
      style={{
        position: "absolute",
        right: 24,
        top: 70,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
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
            opacity: ramp(f, at + 18 + i * 4, 10),
          }}
        >
          <Img
            src={staticFile(
              [
                "campaigns/gn-contact/hotels/speech-house-reception.jpg",
                "campaigns/gn-key/hero-golf.jpg",
                "campaigns/gn-key/hero-hot-tub.jpg",
              ][i],
            )}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              objectFit: "cover",
            }}
          />
          <div>
            <Bar w={150} h={10} />
            <Bar w={100} h={8} a={0.1} style={{ marginTop: 7 }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// the map pack: a drawn map with price pins (no real place), then two listings
const PINS = [
  { x: 170, y: 70, price: "£189" },
  { x: 380, y: 118, price: "£145" },
  { x: 560, y: 52, price: "£212" },
  { x: 700, y: 128, price: "£169" },
];
const CHIPS_HOTEL = ["Fri 8 Jan", "Sat 9 Jan", "2 guests"];
const MapPack: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <div
    style={{
      position: "absolute",
      left: 36,
      right: 36,
      top: 0,
      height: 358,
      fontFamily: g.font,
    }}
  >
    {/* Google's Hotels pack: its heading, the dates and guests */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
      }}
    >
      <span style={{ fontSize: 23, color: g.text, marginRight: 6 }}>
        Hotels
      </span>
      {CHIPS_HOTEL.map((c) => (
        <span
          key={c}
          style={{
            fontSize: 16,
            color: g.text,
            padding: "5px 14px",
            borderRadius: 16,
            border: `1px solid ${g.line}`,
          }}
        >
          {c}
        </span>
      ))}
    </div>
    <div
      style={{
        position: "relative",
        height: 150,
        borderRadius: 16,
        overflow: "hidden",
        border: `1px solid ${g.line}`,
      }}
    >
      <svg
        width={828}
        height={150}
        viewBox="0 0 828 176"
        preserveAspectRatio="none"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <rect width={828} height={176} fill="#F2EFE9" />
        <path
          d="M0 130 C120 110 200 150 300 132 C380 118 420 160 520 176 L0 176 Z"
          fill="#AADAFF"
        />
        <rect x={600} y={20} width={150} height={80} rx={24} fill="#CDE6C7" />
        <rect x={40} y={14} width={120} height={60} rx={20} fill="#CDE6C7" />
        <path d="M0 60 L828 92" stroke="#FFFFFF" strokeWidth={10} />
        <path d="M250 0 L320 176" stroke="#FFFFFF" strokeWidth={8} />
        <path
          d="M480 0 C470 60 520 110 600 176"
          stroke="#FDE293"
          strokeWidth={12}
          fill="none"
        />
        <path d="M640 0 L700 176" stroke="#FFFFFF" strokeWidth={6} />
      </svg>
      {PINS.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x - 38,
            top: p.y * (150 / 176) - 18,
            padding: "6px 12px",
            borderRadius: 18,
            background: white,
            boxShadow: "0 2px 6px rgba(32,33,36,0.35)",
            fontSize: 17,
            fontWeight: 700,
            color: g.text,
            opacity: ramp(f, at + 8 + i * 3, 8),
            transform: `scale(${0.6 + 0.4 * ramp(f, at + 8 + i * 3, 10, Easing.out(Easing.back(2)))})`,
          }}
        >
          {p.price}
        </div>
      ))}
    </div>
    {[0, 1].map((i) => (
      <div
        key={i}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginTop: 14,
        }}
      >
        <Img
          src={HOTEL_PHOTO(i ? "speech-house" : "grand-swansea")}
          style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover" }}
        />
        <div style={{ flex: 1 }}>
          <Bar w={i ? 190 : 230} a={0.45} />
          <div style={{ marginTop: 6 }}>
            <Stars rating={i ? "4.5" : "4.7"} />
          </div>
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, color: g.text }}>
          {i ? "£145" : "£189"}
        </div>
      </div>
    ))}
    <div
      style={{
        marginTop: 14,
        height: 40,
        borderRadius: 20,
        background: "#F1F3F4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 17,
        color: g.text,
      }}
    >
      View more hotels
    </div>
  </div>
);

// the hotels carousel: picture cards running off the right edge, real photos (Scott, 17 Dec: "make that real photos"):
// GN's own UK hotels (Scott, 18 Dec: Chris's client is a UK hotel, so a UK search), none with a sign or name in shot, and no names under them
const CARDS = [
  "dower-house",
  "elfordleigh",
  "langstone-cliff",
  "penmere-manor",
];
const Carousel: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <div
    style={{
      position: "absolute",
      left: 36,
      top: 0,
      height: 270,
      fontFamily: g.font,
    }}
  >
    <div style={{ fontSize: 23, color: g.text, marginBottom: 14 }}>
      Country house hotels
    </div>
    <div style={{ display: "flex", gap: 14 }}>
      {CARDS.map((c, i) => (
        <div
          key={i}
          style={{
            width: 220,
            flexShrink: 0,
            borderRadius: 14,
            border: `1px solid ${g.line}`,
            overflow: "hidden",
            background: white,
            opacity: ramp(f, at + 6 + i * 3, 10),
            transform: `translateX(${(1 - ramp(f, at + 6 + i * 3, 14)) * 40}px)`,
          }}
        >
          <Img
            src={HOTEL_PHOTO(c)}
            style={{
              display: "block",
              width: "100%",
              height: 112,
              objectFit: "cover",
            }}
          />
          <div style={{ padding: "12px 14px" }}>
            <Bar w={150 - i * 12} a={0.45} />
            <div style={{ marginTop: 8 }}>
              <Stars rating={["4.6", "4.4", "4.8", "4.5"][i]} />
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 18,
                fontWeight: 700,
                color: g.text,
              }}
            >
              {["£175", "£132", "£198", "£154"][i]}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const BLOCK_PARTS = {
  ads: Sponsored,
  ai: AIOverview,
  map: MapPack,
  carousel: Carousel,
};

// the wide cut labels the fold outside the page, to its left (Scott, 18 Dec, polish: inside, the label sat over the
// AI Overview's source cards): the dashed line runs on out of the page to a pill in the space beside it
const FoldOutside: React.FC<{ f: number }> = ({ f }) => {
  const fold = ramp(f, ZOOM + ZOOM_LEN - 4, 16);
  if (fold <= 0) return null;
  const sc = PAGE.h / pageLen(f);
  const left = (PAGE.w * (1 - sc)) / 2; // the page's left edge in the box
  const y = (PAGE.h - 2) * sc;
  const reach = 44; // how far the line runs out of the page to the pill
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: fold }}>
      <div
        style={{
          position: "absolute",
          left: left - reach * fold,
          top: y,
          width: reach * fold,
          height: 0,
          borderTop: `5px dashed ${white}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: left - reach - 12,
          top: y - 26,
          whiteSpace: "nowrap",
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 27,
          color: ink,
          background: white,
          padding: "8px 20px",
          borderRadius: 40,
          transform: `translateX(calc(-100% + ${(1 - fold) * 20}px))`,
        }}
      >
        First screen ends
      </div>
    </div>
  );
};

const Page: React.FC<{ f: number; foldOutside?: boolean }> = ({
  f,
  foldOutside = false,
}) => {
  const p = oursAt(f);
  const top = resTop(f);
  const len = pageLen(f);
  const s = PAGE.h / len; // keeps the page's height in the box as it lengthens
  const fold = ramp(f, ZOOM + ZOOM_LEN - 4, 16); // once the page has drawn back
  return (
    <div
      style={{
        position: "absolute",
        left: (PAGE.w * (1 - s)) / 2,
        top: 0,
        width: PAGE.w,
        height: len,
        transform: `scale(${s})`,
        transformOrigin: "0 0",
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
        <div
          style={{
            fontSize: 30,
            color: g.faint,
            lineHeight: 1,
            marginRight: 16,
          }}
        >
          ×
        </div>
        <div
          style={{ width: 1, height: 30, background: g.line, marginRight: 16 }}
        />
        <GMagnifier color={g.blue} />
      </div>
      {/* the tabs, All selected */}
      <div
        style={{
          position: "absolute",
          left: 50,
          top: 96,
          display: "flex",
          gap: 30,
          fontFamily: g.font,
          fontSize: 17,
        }}
      >
        {TABS.map((t, i) => (
          <div
            key={t}
            style={{
              color: i === 0 ? g.blue : g.grey,
              paddingBottom: 9,
              borderBottom:
                i === 0 ? `3px solid ${g.blue}` : "3px solid transparent",
            }}
          >
            {t}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 128,
          height: 1,
          background: g.line,
        }}
      />
      {/* the blocks, each opening above the results on its knock */}
      {BLOCKS.map((b, k) => {
        const o = opened(f, k);
        if (o <= 0) return null;
        const Part = BLOCK_PARTS[b.key];
        return (
          <div
            key={b.key}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: blockTop(f, k),
              height: (b.h - 14) * o,
              overflow: "hidden",
              opacity: Math.min(1, o * 3),
            }}
          >
            <Part f={f} at={STACK[k]} />
          </div>
        );
      })}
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
            style={{
              position: "absolute",
              left: 66,
              right: 36,
              top: top + slot * STEP,
              height: ROW_H,
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
            }}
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
        <div
          style={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 20 / Math.max(s, 0.6),
            color: ink,
            background: lime,
            padding: "5px 16px",
            borderRadius: 40,
          }}
        >
          Our client
        </div>
      </div>
      {/* the tab pinned to the bottom edge while the listing is off screen */}
      {pinned(f) > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 50,
            top: len - PIN_FROM_BOTTOM,
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 24,
            color: ink,
            background: lime,
            padding: "10px 22px",
            borderRadius: 30,
            boxShadow: "0 8px 22px rgba(25,43,64,0.3)",
            opacity: pinned(f),
            transform: `translateY(${(1 - pinned(f)) * 30}px)`,
          }}
        >
          Our client
          <svg width={20} height={22} viewBox="0 0 20 22">
            <path
              d="M10 2 V18 M3 11 L10 18 L17 11"
              stroke={ink}
              strokeWidth={3.2}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : null}
      {/* where the first screen ends, once the page has drawn back */}
      {fold > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: PAGE.h - 2,
            opacity: fold,
          }}
        >
          <div
            style={{
              height: 0,
              borderTop: `5px dashed ${ink}`,
              width: `${100 * fold}%`,
            }}
          />
          {foldOutside ? null : (
            <div
              style={{
                position: "absolute",
                right: 30,
                top: 14,
                fontFamily: sans,
                fontWeight: 700,
                fontSize: 40,
                color: white,
                background: ink,
                padding: "10px 26px",
                borderRadius: 40,
              }}
            >
              First screen ends
            </div>
          )}
        </div>
      ) : null}
      <Dots f={f} />
    </div>
  );
};

/* The line over each beat */
const LINES = [
  { from: 0, to: L2, text: "We moved a hotel up Google" },
  { from: L2, to: L3, text: "But page 1 has filled up" },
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
  // average position holds through the stacking and the beat on the full page (still 3rd); clicks take over just as
  // the counter starts, so a static "0%" never sits there reading as a value (Scott, 18 Dec: timings easy to read)
  const swap = ramp(f, CLICKS_FROM - 16, 14, io);
  const gone = ramp(f, L3, 14, io);
  // the wide cut has room for a line of context under each figure
  const item = (
    label: string,
    value: string,
    note: string,
    o: number,
    y: number,
  ) => (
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
        <div
          style={{
            fontFamily: sans,
            fontSize: 28,
            lineHeight: 1.4,
            color: soft,
            marginTop: 18,
            width: L.stat.note,
            whiteSpace: "pre-line",
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
  return (
    <>
      {item(
        "AVERAGE POSITION",
        pos.toFixed(1),
        "Across five generic search terms,\nyear on year",
        1 - swap,
        -20 * swap,
      )}
      {item(
        "ORGANIC CLICKS",
        clicks ? `−${clicks}%` : "0%",
        "Same five search terms,\nyear on year",
        swap,
        20 * (1 - swap),
      )}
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
      <div
        style={{
          position: "absolute",
          left: L.chips.x,
          top: L.chips.y,
          display: "flex",
          gap: 16,
        }}
      >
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
      <div
        style={{
          position: "absolute",
          left: g.label.x,
          top: g.label.y,
          ...rise(f, BARS, 18),
        }}
      >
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

// `thumb`: the LinkedIn thumbnail still, where the second line stands alone, so it drops its "But" (Scott, 18 Dec)
export const GNSeoCase: React.FC<{
  wide?: boolean;
  sound?: boolean;
  thumb?: boolean;
}> = ({ wide = false, sound = true, thumb = false }) => {
  const f = useCurrentFrame();
  const L = LAYOUTS[wide ? "wide" : "tall"];
  // the page steps back and fades for beat 3
  const back = ramp(f, L3, 18, io);
  // the wide cut's page grows as it draws back, so the full page isn't a thin strip (Scott, 18 Dec: "make the page on
  // the right wider"): it fills the frame's height
  const grow = wide ? 0.21 * ramp(f, ZOOM, ZOOM_LEN, io) : 0;
  const quote = ramp(f, QUOTE - 10, 14, io);
  return (
    <AbsoluteFill style={{ backgroundColor: navy }}>
      {sound ? (
        <Audio src={staticFile(`campaigns/gn-seo/soundtrack.wav`)} />
      ) : null}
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
        <Img
          src={staticFile("brand/gn-badge.png")}
          style={{ width: L.header.badge, height: L.header.badge }}
        />
        <span
          style={{
            fontFamily: sans,
            fontWeight: 600,
            fontSize: L.header.text,
            color: white,
          }}
        >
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
            {thumb ? b.text.replace(/^But p/, "P") : b.text}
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
            transform: `scale(${L.page.scale * (1 + grow) * (1 - 0.12 * back)}) translateY(${40 * back}px)`,
            opacity: 1 - back,
          }}
        >
          <Page f={f} foldOutside={wide} />
          {wide ? <FoldOutside f={f} /> : null}
        </div>
      ) : null}
      <Stat f={f} L={L} />
      {f >= L3 - 2 && f < QUOTE + 6 ? <Growth f={f} L={L} /> : null}
      {/* Chris's line */}
      <div
        style={{
          position: "absolute",
          left: L.quote.x,
          top: L.quote.y,
          width: L.quote.w,
        }}
      >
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
            {wide
              ? "Chief Marketing & Communications Officer, Great National Group"
              : "Chief Marketing & Communications Officer"}
          </div>
          {wide ? null : (
            <div style={{ fontWeight: 400 }}>Great National Group</div>
          )}
        </div>
      </div>
      <Img
        src={staticFile("brand/gn/gng-logo-horizontal-white.png")}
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
