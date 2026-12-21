import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { EASE_IN_OUT, EASE_OUT } from "../theme";
import { END_SCALE, geometry } from "../journey/LightsToCB";

// The collage's own ending (Scott, 21 Dec: the lights becoming the CB was borrowed from the
// map reel, "try it, make it cool"): the full wall of the collection becomes the CB. From the
// lift the wall outside the letters fades to black over a beat, leaving the letters full of
// the collection; then the photos dissolve to gold, whole on the drop (the phrase's downbeat,
// three beats after the lift); it settles into the full logo and one shimmer where
// LightsToCB's ending settles, so the line or the lockup comes up in the same place. One
// zoom, the settle, and no burst (Scott: "keep the stage where the letters are full but
// don't do a double zoom or burst"): the wall's push eases to a stop as the letters form.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CB_SRC = staticFile("brand/cbh-logo-cb-only.svg");
const LOGO_SRC = staticFile("brand/cbh-logo-on-dark.svg");

export const WindowToCB: React.FC<{
  frame: number; // frames since the lift
  beat: number;
  W: number;
  H: number;
  openAt: number; // frames since the lift when the wall starts becoming the CB
  outside: React.ReactNode; // the wall, full frame
  children: React.ReactNode; // the wall again, seen inside the letters
}> = ({ frame, beat, W, H, openAt, outside, children }) => {
  const { SVG, CB_CX, CB_CY, svgLeft, svgTop, END_Y } = geometry(W, H);
  const b = (n: number) => Math.round(n * beat);
  const D = b(3); // the drop: the letters gold
  const ramp = (a: number, z: number) =>
    interpolate(frame, [a, z], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  // the wall outside the letters to black, over a beat and a half so the fade has no fast middle
  const out = ramp(openAt, openAt + b(1.6));
  // the photos turn to gold in the last half beat, landing on the drop (Scott: "get something
  // to land on beat"), quickening into it so the change is on the note itself
  const gold = interpolate(frame, [D - b(0.5), D], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const settle = ramp(D, b(5)); // ends on beat 42, as the line comes up
  const full = ramp(b(4.2), b(5.2));
  const shimmer = interpolate(frame, [b(5.6), b(7.2)], [-0.6, 1.6], clamp);
  const glow = 0.5 * out * (1 - ramp(D, D + b(1)));
  const WIN = 1.42; // the letters' size while the collage shows through, against the logo's CB
  // the pop as the letters land gold (Scott: "need that pop when it becomes the logo
  // gold"): a quick 5% kick and a flash of brighter gold inside the letters, over in a
  // quarter of a second; no light round them and no second zoom
  const pop = interpolate(frame, [D - 1, D + 1, D + 8], [0, 1, 0], {
    ...clamp,
    easing: EASE_OUT,
  });
  const s = (WIN - (WIN - END_SCALE) * settle) * (1 + 0.05 * pop);
  const y = END_Y * settle;
  // the CB's box at this size
  const cb = {
    left: CB_CX + (svgLeft - CB_CX) * s,
    top: CB_CY + y + (svgTop - CB_CY) * s,
    w: SVG.w * s,
    h: SVG.h * s,
  };
  const mask = {
    WebkitMaskImage: `url(${CB_SRC})`,
    maskImage: `url(${CB_SRC})`,
    WebkitMaskSize: `${cb.w}px ${cb.h}px`,
    maskSize: `${cb.w}px ${cb.h}px`,
    WebkitMaskPosition: `${cb.left}px ${cb.top}px`,
    maskPosition: `${cb.left}px ${cb.top}px`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  } as const;
  const cbImg: React.CSSProperties = {
    position: "absolute",
    left: cb.left,
    top: cb.top,
    width: cb.w,
    height: cb.h,
  };

  // one steady push from before the CB comes out to the drop
  const wallScale =
    1 +
    0.06 *
      interpolate(frame, [-b(5), openAt + b(1.2)], [0, 1], {
        ...clamp,
        easing: EASE_OUT,
      });
  // and a steady drift sideways from the wall's first tile to the gold, so the letters full
  // of photos never stand still (the render showed 1.3s without a moving pixel there) without
  // a second zoom
  const drift = -60 * interpolate(frame, [-b(5), D], [0, 1], clamp);
  // inside the letters the photos keep travelling, gathering pace into the gold (the last render
  // still had 1.2s without a moving pixel in the letters): 1.5 to 3px a frame, never shown
  // outside them, so the frame's edge can't open up
  const travel =
    -120 *
    interpolate(frame, [openAt, D], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.sin),
    });
  const push = (node: React.ReactNode, extra = 0) => (
    <AbsoluteFill
      style={{
        transform: `translateX(${drift + extra}px) scale(${wallScale})`,
        transformOrigin: `${CB_CX}px ${CB_CY}px`,
      }}
    >
      {node}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill>
      {/* the collage outside the letters, fading to black */}
      {out < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - out }}>
          {push(outside)}
        </AbsoluteFill>
      ) : null}
      {/* a soft gold glow round the letters as the outside goes dark */}
      {glow > 0 ? (
        <Img
          src={CB_SRC}
          style={{ ...cbImg, opacity: glow, filter: "blur(14px)" }}
        />
      ) : null}
      {/* the collection through the letters */}
      {gold < 1 ? (
        <AbsoluteFill style={mask}>{push(children, travel)}</AbsoluteFill>
      ) : null}
      {/* the photos dissolving to gold */}
      <Img
        src={CB_SRC}
        style={{
          ...cbImg,
          opacity: gold,
          filter: `brightness(${1 + 0.28 * pop}) drop-shadow(0 0 ${20 + 10 * pop}px rgba(255,232,186,${0.3 * gold + 0.25 * pop}))`,
        }}
      />
      {/* the full logo and one shimmer across the CB */}
      <Img src={LOGO_SRC} style={{ ...cbImg, opacity: full }} />
      <AbsoluteFill
        style={{
          ...mask,
          opacity: full,
          background: `linear-gradient(115deg, rgba(255,245,220,0) ${shimmer * 100 - 18}%, rgba(255,245,220,0.75) ${shimmer * 100}%, rgba(255,245,220,0) ${shimmer * 100 + 18}%)`,
        }}
      />
    </AbsoluteFill>
  );
};
