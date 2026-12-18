import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { sans, serif } from "../hotel-film/theme";

// "Better rankings, fewer visitors": a LinkedIn still (1200 x 627) from Chris Kenny's case study "Google Page 1:
// Better SEO Doesn't Mean More Traffic" (Great National Group, Dec 2026), one version per brand (`brand`).
// One message: across five generic search terms for one UK hotel client (anonymous), the average ranking rose from
// 7.3 to 2.8 while organic clicks fell 40%, year on year. Only Chris's figures, in his words; no rules under titles.

/* Colours per brand */
const BRANDS = {
  gn: {
    bg: "#152C3D",
    tile: "rgba(255,255,255,0.06)",
    accent: "#AFBD37",
    text: "#ffffff",
    soft: "rgba(255,255,255,0.72)",
    logo: "brand/gn/gnh-logo-white.svg",
    logoBox: { left: 40, top: 474, width: 186, height: 124 },
    label: "DIGITAL GROWTH",
    source: "Source: Great National, year on year data for a UK hotel client",
  },
  cb: {
    bg: "#000000",
    tile: "rgba(199,171,119,0.09)",
    accent: "#c7ab77",
    text: "#F5EFE3",
    soft: "rgba(245,239,227,0.72)",
    logo: "brand/cbh-logo-on-dark.svg",
    logoBox: { left: 64, top: 476, width: 90, height: 110 },
    label: "SEARCH INSIGHT",
    source: "Source: Great National, year on year data for a UK hotel client",
  },
} as const;

/* Gold or lime caps, Lee's style: Open Sans 700, tracking .06em */
const Caps: React.FC<{ color: string; size: number; children: React.ReactNode }> = ({ color, size, children }) => (
  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: size, letterSpacing: "0.06em", color }}>{children}</div>
);

/* One stat tile: its caps label over the figure */
const Stat: React.FC<{ b: (typeof BRANDS)["gn"] | (typeof BRANDS)["cb"]; top: number; label: string; figure: React.ReactNode; note: string }> = ({
  b,
  top,
  label,
  figure,
  note,
}) => (
  <div style={{ position: "absolute", left: 640, width: 496, top, height: 200, background: b.tile, borderRadius: 10, padding: "26px 36px", boxSizing: "border-box" }}>
    <Caps color={b.accent} size={17}>
      {label}
    </Caps>
    <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 84, lineHeight: 1, color: b.text, marginTop: 18, fontFeatureSettings: "'lnum' 1" }}>{figure}</div>
    <div style={{ fontFamily: sans, fontSize: 17, color: b.soft, marginTop: 16 }}>{note}</div>
  </div>
);

export const SEOGap: React.FC<{ brand?: "gn" | "cb" }> = ({ brand = "gn" }) => {
  const b = BRANDS[brand];
  return (
    <AbsoluteFill style={{ background: b.bg }}>
      {/* left: label, headline, the line that says what was measured */}
      <div style={{ position: "absolute", left: 64, top: 70, width: 520 }}>
        <Caps color={b.accent} size={19}>
          {b.label}
        </Caps>
        <div style={{ fontFamily: serif, fontWeight: 500, fontSize: 68, lineHeight: 1.04, color: b.text, marginTop: 22 }}>
          Better rankings,
          <br />
          fewer visitors
        </div>
        <div style={{ fontFamily: sans, fontSize: 20, lineHeight: 1.5, color: b.soft, marginTop: 26, width: 470 }}>
          Five generic search terms for one UK hotel, year on year. The hotel moved up the page. Fewer people clicked through.
        </div>
      </div>

      {/* right: the two figures */}
      <Stat b={b} top={70} label="AVERAGE GOOGLE RANKING" figure={<>7.3 <span style={{ color: b.accent }}>→</span> 2.8</>} note="Up into the top three" />
      <Stat b={b} top={290} label="ORGANIC CLICKS" figure="−40%" note="Year on year" />

      {/* logo and source */}
      <Img src={staticFile(b.logo)} style={{ position: "absolute", ...b.logoBox, objectFit: "contain", objectPosition: "left center" }} />
      <div style={{ position: "absolute", left: 640, width: 496, top: 530, fontFamily: sans, fontSize: 14, lineHeight: 1.4, color: b.soft }}>{b.source}</div>
    </AbsoluteFill>
  );
};
