import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { colors, EASE_IN_OUT, EASE_OUT } from "../theme";
import TARGETS_916 from "../pins/cb-targets.json";

// The journey's ending (Scott, 21 Oct: "the CBH lights from the map, not just the logo
// floating up"): the pins-to-cb finale on the journey's own map. Every lit pin (the 21
// stops and the 36 the burst lit) lifts off the map on the beat, flies trailing light into
// a point of the CB (the pins reel's targets, paired by band and order across so the
// flights don't cross more than they must), lands with a soft pulse; their light grows
// until the halos run into one glow in the CB's shape, the solid CB comes through it, and
// it settles into the full logo, centred, with one shimmer across the CB alone. Timed in
// beats from the lift, tighter than the pins reel (it ends a 48s film).

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// The CB, placed by the whole logo's SVG frame (534.25 x 655.69), the CB the box
// 58.4..476.4 x 0..451.5 inside it, 860 wide, centred at (540, 930), as the targets are.
// Landscape (1920 x 1080): 560 wide, centred in the frame, the targets scaled with it.
const CB_SRC = staticFile("brand/cbh-logo-cb-only.svg");
const LOGO_SRC = staticFile("brand/cbh-logo-on-dark.svg");
const END_SCALE = 0.5;
const geometry = (W: number, H: number) => {
  const wide = W > H;
  const CB_W = wide ? 560 : 860;
  const SC = CB_W / 418;
  const SVG = { w: 534.25 * SC, h: 655.69 * SC };
  const CB_CX = W / 2;
  const CB_CY = wide ? 520 : 930;
  const svgLeft = CB_CX - CB_W / 2 - 58.4 * SC;
  const svgTop = CB_CY - (451.5 * SC) / 2;
  // settled: the full logo at half size, its centre at y 900 (clear of the bottom safe
  // zone); wide, in the middle of the frame
  const LOGO_CY = wide ? H / 2 : 900;
  const END_Y = LOGO_CY - (svgTop + SVG.h / 2 - CB_CY) * END_SCALE - CB_CY; // the CB's own shift
  const k = CB_W / 860;
  const targets = (TARGETS_916 as [number, number][]).map(
    ([x, y]) =>
      [CB_CX + (x - 540) * k, CB_CY + (y - 930) * k] as [number, number],
  );
  return { SVG, CB_CX, CB_CY, svgLeft, svgTop, END_Y, band: 140 * k, targets };
};

const byBand = (band: number) => (a: [number, number], b: [number, number]) =>
  Math.round(a[1] / band) - Math.round(b[1] / band) || a[0] - b[0];

export const lightsLength = (beat: number) => Math.round(8.7 * beat);

export const LightsToCB: React.FC<{
  frame: number; // frames since the lift began
  beat: number; // frames per beat
  origins: { x: number; y: number }[]; // the pins on screen now
  W?: number;
  H?: number;
}> = ({ frame, beat, origins, W = 1080, H = 1920 }) => {
  const { SVG, CB_CX, CB_CY, svgLeft, svgTop, END_Y, band, targets } = geometry(
    W,
    H,
  );
  const TARGETS = targets.slice().sort(byBand(band));
  const b = (n: number) => n * beat;
  const flight = Math.round(b(1.6));
  // pair each pin with a target by band and order across
  const order = origins
    .map((_, i) => i)
    .sort((i, j) =>
      byBand(band)([origins[i].x, origins[i].y], [origins[j].x, origins[j].y]),
    );
  const lift = (i: number) => Math.round(rand(i + 41) * b(0.5));
  const place = (i: number, f: number) => {
    const p = origins[i];
    const target = TARGETS[order.indexOf(i) % TARGETS.length];
    const k = interpolate(f, [lift(i), lift(i) + flight], [0, 1], {
      ...clamp,
      easing: EASE_IN_OUT,
    });
    if (k <= 0) return { x: p.x, y: p.y, k };
    if (k >= 1) return { x: target[0], y: target[1], k };
    const mx = (p.x + target[0]) / 2;
    const my = (p.y + target[1]) / 2;
    const dx = mx - W / 2;
    const dy = my - H / 2;
    const len = Math.hypot(dx, dy) || 1;
    const bow = 160 + 120 * rand(i + 77);
    const cx = mx + (dx / len) * bow;
    const cy = my + (dy / len) * bow - 120;
    const u = 1 - k;
    return {
      x: u * u * p.x + 2 * u * k * cx + k * k * target[0],
      y: u * u * p.y + 2 * u * k * cy + k * k * target[1],
      k,
    };
  };
  const ease = (a: number, z: number) =>
    interpolate(frame, [b(a), b(z)], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  // The drop lands three beats after the lift (frame 1565 in the LinkedIn cut). Scott, 21
  // Dec: first "make sure it's smooth" (the bloom at the lift came on in 2 frames and the
  // halos snapped together), then "the CB needs more of that burst, right on the beat when
  // they turn to the logo, boom". So the build stays smooth (a soft bloom at the lift, the
  // halos growing steadily) and the hit is a burst: on the drop the solid CB comes through
  // in a few frames with a small punch, a gold bloom flares behind it, a ring of light runs
  // out, and every light throws a spark outward; all of it decays smoothly over a bar.
  const D = b(3);
  const bloom = interpolate(frame, [0, 10, 40], [0, 0.3, 0], {
    ...clamp,
    easing: EASE_IN_OUT,
  });
  const lightIn = interpolate(frame, [b(1.6), D], [0, 1], clamp);
  const solid = interpolate(frame, [D - 2, D + 3], [0, 1], clamp);
  const flare =
    interpolate(frame, [D - 1, D + 2], [0, 1], clamp) *
    interpolate(frame, [D + 2, D + b(3)], [1, 0], {
      ...clamp,
      easing: EASE_OUT,
    });
  const after = interpolate(frame, [D, D + b(2)], [0, 1], {
    ...clamp,
    easing: EASE_OUT,
  });
  const punch =
    1 +
    0.07 *
      interpolate(frame, [D - 2, D + 1, D + 16], [0, 1, 0], {
        ...clamp,
        easing: EASE_OUT,
      });
  const pinsOut = 1 - interpolate(frame, [D - 1, D + 5], [0, 1], clamp);
  const settle = ease(4.8, 6.2);
  const full = ease(5.8, 6.8);
  const shimmer = interpolate(frame, [b(7), b(8.6)], [-0.6, 1.6], clamp);
  const cbScale = (1 - (1 - END_SCALE) * settle) * punch;
  const cbY = END_Y * settle;
  const pinR = 7;
  const mask = {
    WebkitMaskImage: `url(${CB_SRC})`,
    maskImage: `url(${CB_SRC})`,
    WebkitMaskSize: `${SVG.w}px ${SVG.h}px`,
    maskSize: `${SVG.w}px ${SVG.h}px`,
    WebkitMaskPosition: `${svgLeft}px ${svgTop}px`,
    maskPosition: `${svgLeft}px ${svgTop}px`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  } as const;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${CB_CX}px ${CB_CY}px, rgba(195,158,85,${bloom}) 0%, rgba(195,158,85,0) 45%)`,
        }}
      />
      {/* the burst on the drop: a flare behind the CB, a ring running out, a spark from each light */}
      {frame >= D - 1 && frame <= D + b(4) ? (
        <AbsoluteFill>
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${CB_CX}px ${CB_CY}px, rgba(255,236,196,${0.55 * flare}) 0%, rgba(195,158,85,${0.4 * flare}) 22%, rgba(195,158,85,0) 60%)`,
            }}
          />
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: "absolute" }}
          >
            <circle
              cx={CB_CX}
              cy={CB_CY}
              r={SVG.w * (0.55 + 1.1 * after)}
              fill="none"
              stroke={colors.lightGold}
              strokeWidth={14 * (1 - after) + 2}
              opacity={0.35 * (1 - after) * Math.min(1, flare * 3)}
              style={{ filter: "blur(8px)" }}
            />
            {TARGETS.map(([tx, ty], i) => {
              const dx = tx - CB_CX;
              const dy = ty - CB_CY;
              const len = Math.hypot(dx, dy) || 1;
              const a = Math.atan2(dy, dx) + (rand(i + 5) - 0.5) * 0.5;
              const dist = (160 + 260 * rand(i + 13)) * (W > H ? 0.8 : 1);
              const kk = interpolate(frame, [D, D + b(2.4)], [0, 1], {
                ...clamp,
                easing: EASE_OUT,
              });
              const x0 = tx + (dx / len) * 10;
              const y0 = ty + (dy / len) * 10;
              const x = x0 + Math.cos(a) * dist * kk;
              const y = y0 + Math.sin(a) * dist * kk;
              const op = (1 - kk) * Math.min(1, (frame - D + 1) / 2);
              return (
                <g key={i} opacity={op}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => {
                    const kt = Math.max(0, kk - 0.022 * t);
                    return (
                      <circle
                        key={t}
                        cx={x0 + Math.cos(a) * dist * kt}
                        cy={y0 + Math.sin(a) * dist * kt}
                        r={3.2 * (1 - t / 10)}
                        fill={colors.lightGold}
                        opacity={0.55 * (1 - t / 9)}
                      />
                    );
                  })}
                  <circle
                    cx={x}
                    cy={y}
                    r={8}
                    fill={colors.lightGold}
                    opacity={0.18}
                  />
                  <circle cx={x} cy={y} r={3} fill="#FFF3D6" />
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      ) : null}
      {/* the lights in flight with trails, landed and growing into one glow; the second
          copy is clipped to the CB, so the grown light keeps its shape */}
      {[0, 1].map((clipped) => (
        <AbsoluteFill
          key={clipped}
          style={{
            transform: `translateY(${cbY}px) scale(${cbScale})`,
            transformOrigin: `${CB_CX}px ${CB_CY}px`,
            opacity: pinsOut * (clipped ? lightIn : 1 - lightIn),
            ...(clipped ? mask : {}),
          }}
        >
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <defs>
              <radialGradient id={`lightglow${clipped}`}>
                <stop offset="0" stopColor="#FFF3D6" stopOpacity={0.9} />
                <stop
                  offset="0.4"
                  stopColor={colors.lightGold}
                  stopOpacity={0.45}
                />
                <stop offset="1" stopColor={colors.gold} stopOpacity={0} />
              </radialGradient>
            </defs>
            {origins.map((_, i) => {
              const pos = place(i, frame);
              const landFlash = interpolate(
                frame,
                [
                  lift(i) + flight - 3,
                  lift(i) + flight + 3,
                  lift(i) + flight + 26,
                ],
                [0, 0.8, 0],
                clamp,
              );
              const glow = Math.max(0.35 * (1 - pos.k), landFlash, lightIn);
              const r = pinR;
              const halo = r * (3 + 3 * glow + 10 * lightIn);
              const trail: React.ReactNode[] = [];
              if (pos.k > 0 && pos.k < 1) {
                for (let k = 1; k <= 12; k++) {
                  const q = place(i, frame - 1.25 * k);
                  trail.push(
                    <circle
                      key={k}
                      cx={q.x}
                      cy={q.y}
                      r={r * (1 - k / 14)}
                      fill={colors.lightGold}
                      opacity={0.45 * (1 - k / 13)}
                    />,
                  );
                }
              }
              return (
                <g key={i}>
                  {trail}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={halo}
                    fill={`url(#lightglow${clipped})`}
                    opacity={Math.min(1, glow)}
                  />
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r * (1 + 0.6 * lightIn)}
                    fill={colors.gold}
                  />
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r * (0.45 + 0.4 * lightIn)}
                    fill="#FFF3D6"
                    opacity={0.7 + 0.3 * lightIn}
                  />
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      ))}
      {/* the solid CB through the light, then the full logo and one shimmer */}
      <AbsoluteFill
        style={{
          transform: `translateY(${cbY}px) scale(${cbScale})`,
          transformOrigin: `${CB_CX}px ${CB_CY}px`,
        }}
      >
        <Img
          src={CB_SRC}
          style={{
            position: "absolute",
            left: svgLeft,
            top: svgTop,
            width: SVG.w,
            height: SVG.h,
            opacity: solid,
            filter: `blur(${(1 - solid) * 6}px) drop-shadow(0 0 ${30 * solid + 40 * flare}px rgba(195,158,85,${0.35 + 0.45 * flare}))`,
          }}
        />
        <Img
          src={LOGO_SRC}
          style={{
            position: "absolute",
            left: svgLeft,
            top: svgTop,
            width: SVG.w,
            height: SVG.h,
            opacity: full,
          }}
        />
        <AbsoluteFill
          style={{
            ...mask,
            opacity: full,
            background: `linear-gradient(115deg, rgba(255,245,220,0) ${shimmer * 100 - 18}%, rgba(255,245,220,0.75) ${shimmer * 100}%, rgba(255,245,220,0) ${shimmer * 100 + 18}%)`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
