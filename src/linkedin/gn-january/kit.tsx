import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Great National's January 2027 LinkedIn set (Scott, 22 Dec): one look across all six posts.
// White with a soft diagonal wash, navy type, lime only as the rule under a number or on one bar.
export const FPS = 30;
export const W = 1080;
export const H = 1350;
export const M = 72;
export const serif = "Cormorant Garamond";
export const sans = "Open Sans";
export const c = {
  navy: "#182b3c",
  lime: "#aabb17",
  soft: "#4d5d6b",
  bar: "#cfd6dc",
  pale: "#e6eaee",
  line: "#b9c3cb",
  white: "#ffffff",
};

loadFont({
  family: serif,
  url: staticFile("fonts/CormorantGaramond.woff2"),
  weight: "300 700",
});
loadFont({
  family: sans,
  url: staticFile("fonts/OpenSans.woff2"),
  weight: "300 800",
});

export const calm = Easing.inOut(Easing.cubic);
export const settle = Easing.out(Easing.cubic);
export const ramp = (
  f: number,
  start: number,
  length: number,
  easing = settle,
) =>
  interpolate(f, [start, start + length], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const Card: React.FC<{
  children?: React.ReactNode;
  logo?: number;
}> = ({ children, logo = 1 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(118deg, #ffffff 0%, #ffffff 38%, #edf1f4 66%, #f6f8f9 84%, #ffffff 100%)`,
      color: c.navy,
      fontFamily: sans,
      fontVariantNumeric: "lining-nums",
    }}
  >
    {children}
    <Img
      src={staticFile("brand/gn/gnh-badge.svg")}
      style={{
        position: "absolute",
        left: M,
        top: 64,
        width: 116,
        height: 116,
        opacity: logo,
      }}
    />
  </AbsoluteFill>
);

// Set lines, so nothing wraps on its own.
export const Lines: React.FC<{
  lines: string[];
  size: number;
  top: number;
  left?: number;
  family?: string;
  weight?: number;
  lh?: number;
  color?: string;
  p?: number;
  rise?: number;
}> = ({
  lines,
  size,
  top,
  left = M,
  family = sans,
  weight = 400,
  lh = 1.3,
  color = c.navy,
  p = 1,
  rise = 18,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      fontFamily: family,
      fontSize: size,
      fontWeight: weight,
      lineHeight: lh,
      color,
      whiteSpace: "pre",
      opacity: p,
      transform: `translateY(${(1 - p) * rise}px)`,
    }}
  >
    {lines.join("\n")}
  </div>
);

export const Source: React.FC<{ text: string }> = ({ text }) => (
  <Lines lines={[text]} size={36} top={1236} color={c.soft} weight={500} />
);

export const Search: React.FC<{
  lines: string[];
  typed: number;
  caret?: boolean;
  width?: number;
  size?: number;
}> = ({ lines, typed, caret = true, width = W - 2 * M, size = 52 }) => {
  const f = useCurrentFrame();
  const total = lines.join("").length;
  let left = Math.floor(typed);
  const shown = lines.map((l) => {
    const s = l.slice(0, Math.max(0, left));
    left -= l.length;
    return s;
  });
  let at = shown.findIndex((s, i) => s.length < lines[i].length);
  if (at < 0) at = lines.length - 1;
  if (at > 0 && shown[at] === "") at -= 1;
  const on = typed < total || Math.floor(f / 16) % 2 === 0;
  const lh = Math.round(size * 1.42);
  return (
    <div
      style={{
        width,
        boxSizing: "border-box",
        height: lines.length * lh + 72,
        borderRadius: lines.length > 1 ? 52 : (lh + 72) / 2,
        background: c.white,
        border: `2px solid ${c.line}`,
        boxShadow: "0 16px 44px rgba(24,43,60,0.12)",
        display: "flex",
        alignItems: "center",
        padding: "0 34px 0 38px",
        gap: 30,
      }}
    >
      <svg width={52} height={52} viewBox="0 0 52 52" style={{ flex: "none" }}>
        <circle
          cx={22}
          cy={22}
          r={16}
          fill="none"
          stroke={c.navy}
          strokeWidth={5}
        />
        <line
          x1={34}
          y1={34}
          x2={47}
          y2={47}
          stroke={c.navy}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </svg>
      <div>
        {shown.map((s, i) => (
          <div
            key={i}
            style={{
              fontSize: size,
              lineHeight: `${lh}px`,
              height: lh,
              whiteSpace: "pre",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
            }}
          >
            {s}
            {caret && i === at ? (
              <span
                style={{
                  width: 4,
                  height: size * 1.08,
                  marginLeft: 5,
                  background: c.navy,
                  opacity: on ? 1 : 0,
                }}
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Rule: React.FC<{
  top: number;
  left?: number;
  width: number;
  p: number;
}> = ({ top, left = M, width, p }) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      width: width * p,
      height: 12,
      background: c.lime,
    }}
  />
);

export const useF = useCurrentFrame;
