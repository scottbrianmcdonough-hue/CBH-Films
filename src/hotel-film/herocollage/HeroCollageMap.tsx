import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { colors, EASE_IN_OUT, EASE_OUT, serif } from "../theme";
import { HeroCollage, Tile, type HeroCollageSpec } from "./HeroCollage";
import MAP from "./collection-map.json";

// The collage with the map in front (Bianca, 21 Dec, after page 3 of Lee's sales brochure:
// "just put the map frame back in to start the reel with, then we're G2G"). Two bars before
// the collage: Britain and Ireland come up in the map reel's gold coastline, the collection's
// hotels light up south to north (the map reel's 56, placed by town), the brochure's own
// heading beside them in cream like the closing line, with Great National's hotels lit across Ireland as in the
// brochure (Scott) (its white copy left off, as Bianca asked); then the camera
// pushes into the Forest of Arden's light and the collage's first shot, Arden from the air,
// opens out of it, full frame on the collage's first beat. The track runs on from two bars
// earlier in the file, so everything after lands where it did.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const W = 1920;
const H = 1080;
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: rand(i * 3 + 1) * W,
  y: rand(i * 3 + 2) * H,
  r: 0.6 + rand(i * 3 + 3) * 1.1,
  o: 0.12 + rand(i * 5 + 4) * 0.25,
}));
// south to north, as the map reel lit them
const ORDER = MAP.hotels
  .map((h, i) => ({ ...h, i }))
  .sort((a, b) => b.y - a.y || a.x - b.x);
const ARDEN = MAP.hotels.find((h) => h.id === "forest-of-arden")!;


export const HeroCollageMap: React.FC<{ film: HeroCollageSpec }> = ({
  film,
}) => {
  const frame = useCurrentFrame();
  const b = (n: number) => Math.round(n * film.beat);
  const open = b(8); // the collage's first beat
  const R = b(1.5); // the first shot opening out of the light
  const total = film.durationInFrames + open;
  const first = film.layouts[0].tiles[0];

  // up from frame one (LinkedIn previews the first frame), brightening over a beat
  const mapIn = interpolate(frame, [0, b(1.2)], [0.55, 1], {
    ...clamp,
    easing: EASE_OUT,
  });
  const lightAt = (rank: number) => b(0.8) + (rank * b(3.4)) / ORDER.length;
  const line = (n: number) =>
    interpolate(frame, [b(1.4 + n * 0.5), b(2.6 + n * 0.5)], [0, 1], {
      ...clamp,
      easing: EASE_OUT,
    });
  const textOut = interpolate(frame, [b(5), b(6)], [1, 0], clamp);
  // the push into Arden's light: slow, then quickening into the opening
  const p = interpolate(frame, [b(4.6), open], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const z = Math.exp(Math.log(16) * p);
  const ax = ARDEN.x + (W / 2 - ARDEN.x) * EASE_IN_OUT(Math.min(1, p * 1.6));
  const ay = ARDEN.y + (H / 2 - ARDEN.y) * EASE_IN_OUT(Math.min(1, p * 1.6));
  // one slow push into Arden from the first frame, so the map never stands still, carried
  // on by the dive
  const drift = 1 + 0.12 * interpolate(frame, [0, open], [0, 1], clamp);
  const zz = z * drift;
  const reveal = interpolate(frame, [open - R, open], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const radius = 8 + reveal * Math.hypot(W, H) * 0.56;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.black }}>
      <Audio
        src={staticFile(film.music.src)}
        trimBefore={Math.round(film.music.parts[0].from * 30) - open}
        volume={(f) =>
          film.music.gain *
          interpolate(f, [0, 8], [0, 1], clamp) *
          interpolate(f, [film.music.fadeFrom + open, total], [1, 0], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          })
        }
      />
      <Sequence from={open}>
        <HeroCollage
          film={{
            ...film,
            openBare: R,
            music: { ...film.music, parts: [] },
          }}
        />
      </Sequence>
      {frame < open ? (
        <AbsoluteFill>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <filter id="mglow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation={6} />
              </filter>
              <radialGradient id="mpin">
                <stop offset="0" stopColor="#FFF3D6" stopOpacity={0.9} />
                <stop
                  offset="0.4"
                  stopColor={colors.lightGold}
                  stopOpacity={0.45}
                />
                <stop offset="1" stopColor={colors.gold} stopOpacity={0} />
              </radialGradient>
            </defs>
            <g opacity={mapIn * (1 - p)}>
              {STARS.map((s, i) => (
                <circle
                  key={i}
                  cx={s.x}
                  cy={s.y}
                  r={s.r}
                  fill={colors.lightGold}
                  opacity={s.o}
                />
              ))}
            </g>
            <g
              opacity={mapIn}
              transform={`translate(${ax} ${ay}) scale(${zz}) translate(${-ARDEN.x} ${-ARDEN.y})`}
            >
              {/* Ireland lit like Britain now it has hotels on it (Great National's) */}
              <path
                d={MAP.ireland}
                fill="none"
                stroke={colors.lightGold}
                strokeOpacity={0.35}
                strokeWidth={6}
                vectorEffect="non-scaling-stroke"
                filter="url(#mglow)"
              />
              <path
                d={MAP.ireland}
                fill="#1d1913"
                stroke={colors.gold}
                strokeOpacity={0.95}
                strokeWidth={1.7}
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={MAP.uk}
                fill="none"
                stroke={colors.lightGold}
                strokeOpacity={0.35}
                strokeWidth={6}
                vectorEffect="non-scaling-stroke"
                filter="url(#mglow)"
              />
              <path
                d={MAP.uk}
                fill="#1d1913"
                stroke={colors.gold}
                strokeOpacity={0.95}
                strokeWidth={1.7}
                vectorEffect="non-scaling-stroke"
              />
              {ORDER.map((h, rank) => {
                const age = frame - lightAt(rank);
                if (age < 0) return null;
                const pop = interpolate(age, [0, 5, 10], [0, 1.4, 1], clamp);
                const arden = h.id === "forest-of-arden";
                // Arden's light swells as the camera goes into it
                const glow = arden ? 1 + 2.2 * p : 1;
                return (
                  <g key={h.id}>
                    <circle
                      cx={h.x}
                      cy={h.y}
                      r={((24 * glow) / zz) * pop}
                      fill="url(#mpin)"
                    />
                    <circle
                      cx={h.x}
                      cy={h.y}
                      r={(5.5 / zz) * pop * (arden ? 1 + p : 1)}
                      fill="#FFF3D6"
                      stroke={colors.gold}
                      strokeWidth={1.8}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                );
              })}
            </g>
          </svg>
          {/* the brochure's heading, cream to match the closing line (Scott, 22 Dec) */}
          <div
            style={{
              position: "absolute",
              left: 1020,
              top: 400,
              whiteSpace: "nowrap",
              fontFamily: serif,
              fontSize: 66,
              fontWeight: 500,
              lineHeight: 1.18,
              color: colors.cream,
              opacity: textOut,
            }}
          >
            {["Our inspired collection of", "independent hotels and venues"].map(
              (t, n) => (
                <div
                  key={t}
                  style={{
                    opacity: line(n),
                    transform: `translateY(${(1 - line(n)) * 24}px)`,
                  }}
                >
                  {t}
                </div>
              ),
            )}
          </div>
          {/* the first shot opening out of Arden's light */}
          {reveal > 0 ? (
            <AbsoluteFill
              style={{
                clipPath: `circle(${radius}px at ${ax}px ${ay}px)`,
              }}
            >
              <Tile
                shot={film.shots[first.shot]}
                rect={first.rect}
                inAt={open - R}
                seed={0}
                frame={frame}
                bare
              />
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
