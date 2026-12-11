import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../hotel-film/theme";

// "More guests book. Fewer cancel.": a Great National performance post for LinkedIn (Scott, 11 Dec), from GN's own
// year to date card: guest conversion rate 30% against the Access average of 21% (+43%), cancellations 18% against
// 21% (−14%). Only those figures, in GN's words. Landscape (Scott, 4 Dec: LinkedIn images are 1200 x 627):
// `gn-performance` is the still (its last frame), `gn-performance-video` the same layout animated, silent, 8s,
// set at 1.6x in a 1920 x 1080 frame (the navy fills the margin above and below).

/* Colours (GN's own) */
const navy = "#152C3D";
const lime = "#AFBD37";
const white = "#ffffff";
const soft = "rgba(255,255,255,0.72)";
const tile = "rgba(255,255,255,0.06)";
const track = "rgba(255,255,255,0.10)";
const average = "rgba(255,255,255,0.42)";

/* Motion */
const out = Easing.out(Easing.cubic);
const ramp = (f: number, start: number, len: number) =>
  interpolate(f, [start, start + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: out });

/* Timing (frames at 30fps). The headline is there on frame one (LinkedIn previews it); each tile fills in turn */
export const GN_PERFORMANCE_FRAMES = 240;
const T = { tiles: [8, 70], bars: 14, barLen: 40, chip: 58 };

/* The figures, from GN's card */
const STATS = [
  { label: "GUEST CONVERSION RATE", ours: 30, avg: 21, chip: "+43%" },
  { label: "CANCELLATION RATE", ours: 18, avg: 21, chip: "−14%" },
];
const SCALE = 34; // a bar's full width in percentage points, so 30% nearly fills it

/* Lime caps, Lee's style: Open Sans 700, tracking .06em */
const Caps: React.FC<{ size: number; color?: string; children: React.ReactNode }> = ({ size, color = lime, children }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size, letterSpacing: "0.06em", color }}>{children}</div>
);

/* One row: who, the figure counting up, the bar growing */
const Row: React.FC<{ name: string; value: number; p: number; color: string; strong?: boolean }> = ({ name, value, p, color, strong }) => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <div style={{ fontFamily: sans, fontSize: 17, fontWeight: strong ? 600 : 400, color: strong ? white : soft }}>{name}</div>
      <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 38, lineHeight: 1, color: strong ? white : soft, fontFeatureSettings: "'lnum' 1" }}>
        {Math.round(value * p)}%
      </div>
    </div>
    <div style={{ height: 10, borderRadius: 5, background: track, marginTop: 8, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${(value / SCALE) * 100 * p}%`, borderRadius: 5, background: color }} />
    </div>
  </div>
);

/* One stat tile: label and chip, then Great National over the Access average */
const Stat: React.FC<{ s: (typeof STATS)[number]; top: number; start: number; f: number }> = ({ s, top, start, f }) => {
  const shown = ramp(f, start, 16);
  const ours = ramp(f, start + T.bars, T.barLen);
  const avg = ramp(f, start + T.bars + 6, T.barLen);
  const chip = ramp(f, start + T.chip, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 640,
        width: 496,
        top,
        height: 236,
        background: tile,
        borderRadius: 10,
        padding: "26px 34px",
        boxSizing: "border-box",
        opacity: shown,
        transform: `translateY(${(1 - shown) * 20}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 30 }}>
        <Caps size={17}>{s.label}</Caps>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 17,
            color: navy,
            background: lime,
            borderRadius: 15,
            padding: "4px 12px",
            opacity: chip,
            transform: `scale(${0.85 + 0.15 * chip})`,
          }}
        >
          {s.chip}
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <Row name="Great National hotels" value={s.ours} p={ours} color={lime} strong />
      </div>
      <div style={{ marginTop: 16 }}>
        <Row name="Access average" value={s.avg} p={avg} color={average} />
      </div>
    </div>
  );
};

/* The 1200 x 627 card */
const OurCard: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "relative", width: 1200, height: 627, background: navy, overflow: "hidden" }}>
    {/* left: label, headline, what was measured */}
    <div style={{ position: "absolute", left: 64, top: 70, width: 520 }}>
      <Caps size={19}>YEAR TO DATE 2026</Caps>
      <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 70, lineHeight: 1.04, color: white, marginTop: 22 }}>
        More guests book.
        <br />
        Fewer cancel.
      </div>
      <div style={{ fontFamily: sans, fontSize: 20, lineHeight: 1.5, color: soft, marginTop: 26, width: 470 }}>
        Great National hotels against the Access average, 2026 so far.
      </div>
    </div>

    {/* right: the two figures */}
    <Stat s={STATS[0]} top={64} start={T.tiles[0]} f={f} />
    <Stat s={STATS[1]} top={322} start={T.tiles[1]} f={f} />

    {/* logo */}
    <Img
      src={staticFile("brand/gn/gnh-logo-white.svg")}
      style={{ position: "absolute", left: 40, top: 474, width: 186, height: 124, objectFit: "contain", objectPosition: "left center" }}
    />
  </div>
);

/* GN's own version (Scott, 11 Dec: "they want a reskin version"), in GN's card style. The big figures are the rates
   themselves, each with the Access average beside it on a bar (Scott: "+43%" and "-14%", relative changes, read as
   "weird math": 30% against 21% is 9 points, not 43). Lower is the good way for cancellations. */
const GN_STATS = [
  { label: "Guest conversion rate", ours: 30, avg: 21 },
  { label: "Cancellation rate", ours: 18, avg: 21 },
];
const BAR = 300; // a bar's full width, for 35%

const Figure: React.FC<{ s: (typeof GN_STATS)[number]; left: number; start: number; f: number }> = ({ s, left, start, f }) => {
  const shown = ramp(f, start, 16);
  const count = ramp(f, start + 8, 44);
  const bars = ramp(f, start + 20, 40);
  return (
    <div style={{ position: "absolute", left, top: 150, width: 460, textAlign: "center", opacity: shown, transform: `translateY(${(1 - shown) * 20}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, color: lime }}>{s.label}</div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 130, lineHeight: 1, letterSpacing: "-0.02em", color: white, marginTop: 14, fontFeatureSettings: "'tnum' 1" }}>
        {Math.round(s.ours * count)}%
      </div>
      {/* the two rates as bars: ours in lime, the industry average (Access Hospitality's benchmark, not named: Scott) in grey */}
      <div style={{ width: BAR + 170, margin: "22px auto 0", display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          ["GNH", s.ours, lime, white],
          ["Industry avg.", s.avg, average, soft],
        ].map(([who, rate, fill, ink]) => (
          <div key={who as string} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: sans }}>
            <div style={{ width: 150, textAlign: "right", whiteSpace: "nowrap", fontWeight: 700, fontSize: 17, color: ink as string }}>{who}</div>
            <div style={{ width: BAR, height: 14, borderRadius: 7, background: track }}>
              <div style={{ width: ((rate as number) / 35) * BAR * bars, height: 14, borderRadius: 7, background: fill as string }} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 18, color: ink as string, marginLeft: -4 }}>{rate as number}%</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* The same card with GN's relative figures, +43% and -14% (Scott, 11 Dec: "send me the +43% version too", for
   Chris to choose), each with the two rates it comes from named beneath it */
const GN_RELATIVE = [
  { label: ["Guest conversion rate", "vs industry avg."], value: 43, sign: "+", note: ["30%", "21%"] },
  { label: ["Cancellation rate", "vs industry avg."], value: 14, sign: "\u2212", note: ["18%", "21%"] },
];
const FigureRelative: React.FC<{ s: (typeof GN_RELATIVE)[number]; left: number; start: number; f: number }> = ({ s, left, start, f }) => {
  const shown = ramp(f, start, 16);
  const count = ramp(f, start + 8, 44);
  const note = ramp(f, start + 50, 16);
  return (
    <div style={{ position: "absolute", left, top: 150, width: 460, textAlign: "center", opacity: shown, transform: `translateY(${(1 - shown) * 20}px)` }}>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 24, lineHeight: 1.3, color: lime }}>
        {s.label[0]}
        <br />
        {s.label[1]}
      </div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 140, lineHeight: 1, letterSpacing: "-0.02em", color: white, marginTop: 16, fontFeatureSettings: "'tnum' 1" }}>
        {s.sign}
        {Math.round(s.value * count)}%
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 16, opacity: note }}>
        {[["GNH", s.note[0]], ["INDUSTRY AVG.", s.note[1]]].map(([who, rate]) => (
          <div key={who} style={{ fontFamily: sans, textAlign: "center" }}>
            <div style={{ fontWeight: 600, fontSize: 26, lineHeight: 1.1, color: white }}>{rate}</div>
            <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: "0.06em", color: soft, marginTop: 4 }}>{who}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const GNCard: React.FC<{ f: number; relative?: boolean }> = ({ f, relative = false }) => (
  <div style={{ position: "relative", width: 1200, height: 627, background: navy, overflow: "hidden" }}>
    {/* the card: a darker panel with rounded corners, as GN's */}
    <div style={{ position: "absolute", left: 40, top: 36, width: 1120, height: 440, borderRadius: 26, background: "rgba(0,0,0,0.22)" }} />
    <div style={{ position: "absolute", left: 0, width: 1200, top: 74, textAlign: "center", fontFamily: sans, fontWeight: 700, fontSize: 34, color: white }}>
      Year to date 2026
    </div>
    {/* the two figures, a thin rule between them */}
    {relative ? <FigureRelative s={GN_RELATIVE[0]} left={100} start={6} f={f} /> : <Figure s={GN_STATS[0]} left={100} start={6} f={f} />}
    <div style={{ position: "absolute", left: 599, top: 176, width: 2, height: 250, background: "rgba(255,255,255,0.16)", opacity: ramp(f, 4, 20) }} />
    {relative ? <FigureRelative s={GN_RELATIVE[1]} left={640} start={60} f={f} /> : <Figure s={GN_STATS[1]} left={640} start={60} f={f} />}
    {/* logo */}
    <Img src={staticFile("brand/gn/gnh-logo-white.svg")} style={{ position: "absolute", left: 500, width: 200, top: 496, height: 104, objectFit: "contain" }} />
  </div>
);

export const GNPerformance: React.FC<{ video?: boolean; look?: "ours" | "gn" | "gn-relative" }> = ({ video = false, look = "ours" }) => {
  const frame = useCurrentFrame();
  const Card: React.FC<{ f: number }> =
    look === "gn" ? GNCard : look === "gn-relative" ? ({ f }) => <GNCard f={f} relative /> : OurCard;
  if (!video) return <Card f={GN_PERFORMANCE_FRAMES} />;
  return (
    <AbsoluteFill style={{ background: navy, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: "scale(1.6)" }}>
        <Card f={frame} />
      </div>
    </AbsoluteFill>
  );
};
