// Award season (CBH-166, 2 Dec 2026): a 4:5 LinkedIn still for the members shortlisted for industry awards,
// after the Good Spa Guide winners graphic: labelled photo panels round a centre roundel. Coombe Abbey across the
// top (two shortlistings), Fairlawns and Hythe Imperial below; between them the roundel with Coombe Abbey's
// boardroom and Fairlawns' spa hot tubs either side (Bianca prefers life shots; 2 Dec, less busy: no half-hidden tiles). Photos from the CBH media library (Scott, 2 Dec).
// Caps in Lee's style (Open Sans 700, tracking .06em, #c7ab77); names in cream Cormorant; no place lines.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { sans, serif } from "../hotel-film/theme";

const A = "campaigns/award-season/";
const GOLD = "#c7ab77";
const CREAM = "#F5EFE3";
const CHARCOAL = "#282825";
const M = 24; // outer margin
const G = 16; // gutter

const Caps: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 28 }) => (
  <div
    style={{
      fontFamily: sans,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: "0.06em",
      lineHeight: 1.3,
      color: GOLD,
      textTransform: "uppercase",
      textShadow: "0 1px 8px rgba(0,0,0,.45)",
    }}
  >
    {children}
  </div>
);

const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  src: string;
  pos?: string;
  zoom?: number;
  awards?: string[];
  name?: string[];
  nameSize?: number;
}> = ({ x, y, w, h, src, pos = "50% 50%", zoom = 1, awards, name, nameSize = 60 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 6, overflow: "hidden" }}>
    <Img src={staticFile(A + src)} style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: pos,
        transform: `scale(${zoom})`,
        transformOrigin: pos,
      }} />
    {name ? (
      <>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0) 28%, rgba(0,0,0,.5) 55%, rgba(0,0,0,.88) 100%)",
          }}
        />
        <div style={{ position: "absolute", left: 36, right: 36, bottom: 34 }}>
          {awards!.map((a) => (
            <Caps key={a}>{a}</Caps>
          ))}
          <div
            style={{
              fontFamily: serif,
              fontWeight: 500,
              fontSize: nameSize,
              lineHeight: 1.04,
              color: CREAM,
              marginTop: 14,
              textShadow: "0 1px 10px rgba(0,0,0,.4)",
            }}
          >
            {name.map((l) => (
              <div key={l}>{l}</div>
            ))}
          </div>
        </div>
      </>
    ) : null}
  </div>
);

const W = 1080;
const TOP_H = 540;
const MID_Y = M + TOP_H + G;
const MID_H = 260;
const BOT_Y = MID_Y + MID_H + G;
const BOT_H = 1350 - M - BOT_Y;
const HALF_W = (W - 2 * M - G) / 2;
const R = 164; // roundel radius
const SIDE_W = W / 2 - R - G - M; // side tiles stop a gutter short of the roundel
const CY = MID_Y + MID_H / 2;

export const AwardSeason: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: CHARCOAL }}>
    <Panel
      x={M}
      y={M}
      w={W - 2 * M}
      h={TOP_H}
      src="coombe-house.jpg"
      pos="50% 38%"
      awards={["Collaboration Award", "Large Hotel of the Year"]}
      name={["Coombe Abbey Hotel"]}
      nameSize={66}
    />
    {/* two side tiles either side of the roundel: Coombe Abbey's boardroom, Fairlawns' spa (a life shot) */}
    <Panel x={M} y={MID_Y} w={SIDE_W} h={MID_H} src="coombe-harrington.jpg" pos="50% 50%" />
    <Panel x={W - M - SIDE_W} y={MID_Y} w={SIDE_W} h={MID_H} src="fairlawns-spa-hot-tubs.jpg" pos="78% 50%" />
    <Panel
      x={M}
      y={BOT_Y}
      w={HALF_W}
      h={BOT_H}
      src="fairlawns-exterior-dusk.jpg"
      pos="74% 100%"
      zoom={1.45}
      awards={["Large Hotel", "of the Year"]}
      name={["Fairlawns", "Hotel & Spa"]}
      nameSize={52}
    />
    <Panel
      x={M + HALF_W + G}
      y={BOT_Y}
      w={HALF_W}
      h={BOT_H}
      src="hythe-ballroom-dusk.jpg"
      pos="50% 100%"
      zoom={1.55}
      awards={["Business Events", "Venue of the Year"]}
      name={["Hythe Imperial", "Hotel, Golf & Spa"]}
      nameSize={52}
    />
    {/* the roundel */}
    <div
      style={{
        position: "absolute",
        left: W / 2 - R,
        top: CY - R,
        width: 2 * R,
        height: 2 * R,
        borderRadius: "50%",
        background: CHARCOAL,
        boxShadow: `0 0 0 6px ${CHARCOAL}, 0 10px 40px rgba(0,0,0,.5)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 12,
          borderRadius: "50%",
          border: `2px solid ${GOLD}`,
        }}
      />
      <div style={{ textAlign: "center", marginTop: -6 }}>
        <Img src={staticFile("brand/cb-watermark.png")} style={{ width: 70, opacity: 0.95 }} />
        <div style={{ marginTop: 18 }}>
          <Caps size={23}>Industry awards</Caps>
        </div>
        <div
          style={{
            fontFamily: serif,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 60,
            lineHeight: 1,
            color: CREAM,
            marginTop: 10,
          }}
        >
          Shortlisted
        </div>
      </div>
    </div>
  </AbsoluteFill>
);
