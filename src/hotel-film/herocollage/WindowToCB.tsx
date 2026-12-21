import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { colors, EASE_IN_OUT, EASE_OUT } from "../theme";
import { END_SCALE, geometry } from "../journey/LightsToCB";

// The collage's own ending (Scott, 21 Dec: the lights becoming the CB was borrowed from the
// map reel, "try it, make it cool"): the collection becomes the CB. The full wall of photos
// holds and pushes in; a beat after the lift it cuts on the half bar to the CB as a window,
// the wall carrying on inside the letters and black outside, a soft gold glow round their
// edges; over the next beat
// gold rises up through the letters from the bottom behind a bright edge and fills them
// exactly on the drop (the phrase's downbeat, three beats after the lift), flaring white
// hot and cooling to the solid gold; then it settles into the full logo and one shimmer,
// where LightsToCB's ending settles, so the line or the lockup comes up in the same place.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CB_SRC = staticFile("brand/cbh-logo-cb-only.svg");
const LOGO_SRC = staticFile("brand/cbh-logo-on-dark.svg");

export const WindowToCB: React.FC<{
  frame: number; // frames since the lift
  beat: number;
  W: number;
  H: number;
  children: React.ReactNode; // the wall of photos, full frame
}> = ({ frame, beat, W, H, children }) => {
  const { SVG, CB_CX, CB_CY, svgLeft, svgTop, END_Y } = geometry(W, H);
  const b = (n: number) => Math.round(n * beat);
  const OPEN = b(1); // the window cuts in (the half bar)
  const D = b(3); // the drop: the letters full of gold
  const FILL = b(2); // the gold starts rising

  // the letters' size about the CB's centre: they cut in at their size and hold, and the
  // one move is the settle into the logo (Scott: "two zooms too many at the end"; the
  // letters first closed in from huge, the CB kicked on the drop and the wall drew in)
  const settle = interpolate(frame, [D + b(0.6), b(6.2)], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT,
  });
  const WIN = 1.42; // the window's size once open, against the logo's CB
  const s = WIN - (WIN - END_SCALE) * settle;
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

  // the wall: the same slow push as every shot, carrying on inside the letters
  const wallScale = 1 + 0.012 * ((frame + b(4)) / 30);

  // the gold rising, quickening into the drop; the CB's letters run from the box's top
  // (its SVG frame holds the wordmark below them: the CB is 451.5 of its 655.69 height)
  const rise = interpolate(frame, [FILL, D], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const letters = 451.5 / 655.69;
  const edge = cb.top + cb.h * letters * (1 - rise); // the fill line, in frame pixels
  const flare =
    interpolate(frame, [D, D + 2], [0, 1], clamp) *
    interpolate(frame, [D + 2, D + b(1.5)], [1, 0], {
      ...clamp,
      easing: EASE_OUT,
    });
  const glow =
    interpolate(frame, [OPEN, OPEN + 4, OPEN + b(1.5)], [0, 0.9, 0.45], clamp) *
    (1 - interpolate(frame, [D, D + b(1)], [0, 1], clamp));
  const full = interpolate(frame, [b(5.8), b(6.8)], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT,
  });
  const shimmer = interpolate(frame, [b(7), b(8.6)], [-0.6, 1.6], clamp);

  if (frame < OPEN) {
    return (
      <AbsoluteFill
        style={{
          transform: `scale(${wallScale})`,
          transformOrigin: `${CB_CX}px ${CB_CY}px`,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      {/* a soft gold glow round the letters, outside them (the photos cover the inside) */}
      {glow > 0 ? (
        <Img
          src={CB_SRC}
          style={{ ...cbImg, opacity: glow, filter: "blur(14px)" }}
        />
      ) : null}
      {/* the collection through the letters */}
      {frame < D + 2 ? (
        <AbsoluteFill style={mask}>
          <AbsoluteFill
            style={{
              transform: `scale(${wallScale})`,
              transformOrigin: `${CB_CX}px ${CB_CY}px`,
            }}
          >
            {children}
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}
      {/* the gold rising through them, a bright edge on its line */}
      <Img
        src={CB_SRC}
        style={{
          ...cbImg,
          clipPath: `inset(${Math.max(0, edge - cb.top)}px 0 0 0)`,
          filter: `drop-shadow(0 0 ${24 + 16 * flare}px rgba(255,232,186,${0.3 + 0.4 * flare}))`,
        }}
      />
      {rise > 0 && rise < 1 ? (
        <AbsoluteFill
          style={{
            ...mask,
            background: `linear-gradient(to bottom, rgba(255,246,224,0) ${edge - 26}px, rgba(255,246,224,0.95) ${edge}px, rgba(255,232,186,0) ${edge + 34}px)`,
          }}
        />
      ) : null}
      {/* on the drop the full letters flare white hot and cool to gold */}
      <AbsoluteFill
        style={{
          ...mask,
          opacity: flare,
          background: `radial-gradient(circle at ${CB_CX}px ${CB_CY + y}px, #FFF8E6 0%, #F4DFAE 55%, ${colors.lightGold} 100%)`,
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
