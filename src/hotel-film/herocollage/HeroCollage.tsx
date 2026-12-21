import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { colors, EASE_IN_OUT, EASE_OUT, serif } from "../theme";
import { WindowToCB } from "./WindowToCB";
import { LightsToCB } from "../journey/LightsToCB";
import { FilmFinish } from "../components/FilmFinish";

// "Hero collage" (Bianca, 21 Dec, on the New Year map reel: "trim it down and make it
// snappier, take out the individual hotels, instead showcase with a collage of hero shots
// inc meeting rooms, bedrooms, restaurants, food, spa, golf and some stunning exterior
// shots, finish with our logo with 'Powering quality independent hotels'"). Landscape,
// no hotel names. A theme a bar: on the beat a new layout of tiles (full frame, halves,
// thirds, one big and two small, a grid) wipes in over the last, every photo drifting
// slowly. Over the music's breakdown the whole collection builds as a mosaic; three beats
// before the drop each tile folds into a point of light and the lights burst into the CB
// on the drop (the journey reel's ending, LightsToCB.tsx), the line under the logo.

export type Shot = {
  src: string;
  video?: boolean; // an mp4, played muted from `from` seconds
  from?: number;
  focus?: [number, number]; // the point kept in view as the photo is cropped, 0..1
  size: [number, number];
};

export type Rect = [number, number, number, number];
export type Layout = {
  beat: number; // lands on this beat
  tiles: { shot: string; rect: Rect; at?: number }[]; // `at`: its own beat, later
};

export type HeroCollageSpec = {
  id: string;
  beat: number; // frames per beat
  shots: Record<string, Shot>;
  layouts: Layout[];
  mosaic: {
    beat: number;
    cols: number;
    rows: number;
    shots: string[];
    build: number;
  };
  lift: number; // frame the tiles fold into light (three beats before the drop)
  line: string;
  // "window": the collection becomes the CB (WindowToCB) in place of the lights
  ending?: "lights" | "window";
  // CBH's 25 Years lockup in place of the line (Scott, 21 Dec: "Try 25 Years ending"). A
  // transparent file goes straight onto the black (Scott: the card easing from black to
  // charcoal was "noticeable"); `card` is only for a file on its own background colour
  lockup?: {
    src: string;
    width: number;
    card?: string;
    top: number;
    logoLift: number;
  };
  // with the map opening (HeroCollageMap): the first shot is already up this many frames
  // before frame 0, opening out of the map's light, so it doesn't wipe in
  openBare?: number;
  durationInFrames: number;
  music: {
    src: string;
    gain: number;
    parts: { at: number; from: number }[]; // film frame, file seconds
    fadeFrom: number;
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const W = 1920;
const H = 1080;
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Layouts on a 1920 x 1080 frame with even 10px gutters, edge to edge.
const G = 10;
export const L = {
  full: (): Rect[] => [[0, 0, W, H]],
  halves: (): Rect[] => [
    [0, 0, (W - G) / 2, H],
    [(W + G) / 2, 0, (W - G) / 2, H],
  ],
  thirds: (): Rect[] =>
    [0, 1, 2].map((i) => [i * ((W + G) / 3), 0, (W - 2 * G) / 3, H] as Rect),
  bigLeft: (): Rect[] => {
    const bw = Math.round(W * 0.64);
    const sw = W - bw - G;
    const sh = (H - G) / 2;
    return [
      [0, 0, bw, H],
      [bw + G, 0, sw, sh],
      [bw + G, sh + G, sw, sh],
    ];
  },
  bigRight: (): Rect[] => {
    const bw = Math.round(W * 0.64);
    const sw = W - bw - G;
    const sh = (H - G) / 2;
    return [
      [sw + G, 0, bw, H],
      [0, 0, sw, sh],
      [0, sh + G, sw, sh],
    ];
  },
  grid: (cols: number, rows: number): Rect[] => {
    const tw = (W - (cols - 1) * G) / cols;
    const th = (H - (rows - 1) * G) / rows;
    const out: Rect[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        out.push([c * (tw + G), r * (th + G), tw, th]);
    return out;
  },
};

const WIPE = 7; // frames a tile takes to wipe in

// One tile: its photo or clip cover-cropped about its focus, wiping in from one side on
// its beat, then drifting (a slow push) for as long as it is on screen.
export const Tile: React.FC<{
  shot: Shot;
  rect: Rect;
  inAt: number; // frame it lands
  seed: number;
  frame: number;
  fold?: { at: number; frames: number }; // fold into a point of light
  // one edge sweeping across the whole frame from this side (0 left, 1 right, 2 top, 3 bottom),
  // shared by every tile of the layout so they land together (Scott, 21 Dec: tiles wiping in
  // one by one "lags and then changes between the seams")
  sheet?: number;
  bare?: boolean; // on screen from inAt with no wipe (the opening shot, out of the map)
}> = ({ shot, rect, inAt, seed, frame, fold, sheet, bare }) => {
  const [x, y, w, h] = rect;
  const k = bare
    ? 1
    : interpolate(frame, [inAt, inAt + WIPE], [0, 1], {
        ...clamp,
        easing: EASE_OUT,
      });
  const dir = sheet ?? Math.floor(rand(seed) * 4); // from left, right, top or bottom
  // the share of this tile still to be uncovered: its own wipe, or the frame-wide edge
  const rest = (a: number, b: number) =>
    Math.min(1, Math.max(0, (b - k * (dir < 2 ? W : H)) / (b - a)));
  const p =
    sheet === undefined
      ? 1 - k
      : dir === 0
        ? rest(x, x + w) // edge moving right: x + w ahead of it is still covered
        : dir === 1
          ? rest(W - x - w, W - x)
          : dir === 2
            ? rest(y, y + h)
            : rest(H - y - h, H - y);
  const clip =
    dir === 0
      ? `inset(0 ${p * 100}% 0 0)`
      : dir === 1
        ? `inset(0 0 0 ${p * 100}%)`
        : dir === 2
          ? `inset(0 0 ${p * 100}% 0)`
          : `inset(${p * 100}% 0 0 0)`;
  const life = (frame - inAt) / 30;
  const push = 1.08 - 0.03 * k + 0.012 * Math.max(0, life);
  const f = fold
    ? interpolate(frame, [fold.at, fold.at + fold.frames], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      })
    : 0;
  if (f >= 1) return null;
  // cover-crop about the focus
  const [iw, ih] = shot.size;
  const s = Math.max(w / iw, h / ih);
  const dw = iw * s;
  const dh = ih * s;
  const [fx, fy] = shot.focus ?? [0.5, 0.5];
  const left = Math.min(0, Math.max(w - dw, w / 2 - fx * dw));
  const top = Math.min(0, Math.max(h - dh, h / 2 - fy * dh));
  const media: React.CSSProperties = {
    position: "absolute",
    left,
    top,
    width: dw,
    height: dh,
    transform: `scale(${push})`,
    transformOrigin: `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`,
  };
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        overflow: "hidden",
        clipPath: clip,
        transform: `scale(${1 - f})`,
        opacity: 1 - f * 0.6,
        filter: f ? `brightness(${1 + 3 * f})` : undefined,
        borderRadius: f * Math.min(w, h) * 0.5,
      }}
    >
      {shot.video ? (
        <Sequence from={inAt} layout="none">
          <OffthreadVideo
            src={staticFile(shot.src)}
            startFrom={Math.round((shot.from ?? 0) * 30)}
            muted
            style={media}
          />
        </Sequence>
      ) : (
        <Img src={staticFile(shot.src)} style={media} />
      )}
    </div>
  );
};

// A layout's black ground, wiping in across the frame on the same edge as its tiles.
const Backing: React.FC<{ inAt: number; dir: number; frame: number }> = ({
  inAt,
  dir,
  frame,
}) => {
  const p =
    100 *
    (1 -
      interpolate(frame, [inAt, inAt + WIPE], [0, 1], {
        ...clamp,
        easing: EASE_OUT,
      }));
  const clip = [
    `inset(0 ${p}% 0 0)`,
    `inset(0 0 0 ${p}%)`,
    `inset(0 0 ${p}% 0)`,
    `inset(${p}% 0 0 0)`,
  ][dir];
  return (
    <AbsoluteFill style={{ backgroundColor: colors.black, clipPath: clip }} />
  );
};

export const HeroCollage: React.FC<{ film: HeroCollageSpec }> = ({ film }) => {
  const frame = useCurrentFrame();
  const at = (b: number) => Math.round(b * film.beat);
  const { layouts, mosaic } = film;
  const mosaicAt = at(mosaic.beat);
  // the layout on screen, and the one under it while the new one wipes in
  const starts = layouts.map((l) => at(l.beat));
  let cur = -1;
  starts.forEach((s, i) => frame >= s && (cur = i));
  // the layout on screen, the one before it while the new one wipes in, and the last
  // under the mosaic while it builds
  // when each layout's last tile has landed
  const landed = layouts.map((l) =>
    Math.max(...l.tiles.map((t) => at(t.at ?? l.beat))),
  );
  const built = mosaicAt + mosaic.shots.length * mosaic.build + WIPE;
  const show = (i: number) =>
    frame < built &&
    (i === cur || (i === cur - 1 && frame < landed[cur] + WIPE + 4));
  const mosaicRects = L.grid(mosaic.cols, mosaic.rows);
  // build order: scattered, a tile every `build` frames
  const order = mosaic.shots
    .map((_, i) => i)
    .sort((a, b) => rand(a + 7) - rand(b + 7));
  // the whole collection as a wall, for the window ending
  const wall = mosaic.shots.map((s, i) => (
    <Tile
      key={i}
      shot={film.shots[s]}
      rect={mosaicRects[i]}
      inAt={mosaicAt + order.indexOf(i) * mosaic.build}
      seed={i * 5 + 3}
      frame={frame}
    />
  ));
  // the lights: each tile folds into one at its middle and gives off a few more round it,
  // enough to trace the whole CB (the journey's map had 57)
  const lights = mosaicRects.flatMap(([x, y, w, h], i) =>
    [0, 1, 2].map((k) => ({
      x: x + w / 2 + (k ? (rand(i * 3 + k) - 0.5) * w * 0.7 : 0),
      y: y + h / 2 + (k ? (rand(i * 3 + k + 50) - 0.5) * h * 0.7 : 0),
    })),
  );
  const foldFrames = Math.round(film.beat * 0.75);
  const D = film.lift + at(3); // the drop
  // the window ending's logo settles sooner, so the line comes up over the settle's end
  const win = film.ending === "window";
  const lineIn = interpolate(
    frame,
    [film.lift + at(win ? 5 : 6.4), film.lift + at(win ? 6.2 : 7.6)],
    [0, 1],
    { ...clamp, easing: win ? EASE_IN_OUT : EASE_OUT },
  );
  // the 25 Years ending: the card turns charcoal first, then the lockup comes up on it (fading
  // both together showed the file's own charcoal as a lighter box over the half-turned card)
  const cardIn = interpolate(
    frame,
    [film.lift + at(5.2), film.lift + at(6.6)],
    [0, 1],
    {
      ...clamp,
      easing: EASE_IN_OUT, // an even change of light, not a jump
    },
  );
  const lockupIn = interpolate(
    frame,
    win
      ? [film.lift + at(5), film.lift + at(6.2)]
      : [film.lift + at(film.lockup?.card ? 6.6 : 6.4), film.lift + at(7.6)],
    [0, 1],
    {
      ...clamp,
      easing: win ? EASE_IN_OUT : EASE_OUT,
    },
  );
  const parts = film.music.parts.map((p, i) => ({
    ...p,
    to: film.music.parts[i + 1]?.at ?? film.durationInFrames,
  }));
  return (
    <AbsoluteFill style={{ backgroundColor: colors.black }}>
      {parts.map((p, i) => (
        <Sequence
          key={p.at}
          from={p.at - (i ? 1 : 0)}
          durationInFrames={p.to - p.at + (i ? 1 : 0) + 1}
        >
          <Audio
            src={staticFile(film.music.src)}
            trimBefore={Math.round(p.from * 30) - (i ? 1 : 0)}
            volume={(lf) => {
              const f = lf + p.at - (i ? 1 : 0);
              return (
                film.music.gain *
                (i ? interpolate(f, [p.at - 1, p.at + 1], [0, 1], clamp) : 1) *
                (i < parts.length - 1
                  ? interpolate(f, [p.to - 1, p.to + 1], [1, 0], clamp)
                  : 1) *
                interpolate(
                  f,
                  [film.music.fadeFrom, film.durationInFrames],
                  [1, 0],
                  {
                    ...clamp,
                    easing: Easing.in(Easing.quad),
                  },
                )
              );
            }}
          />
        </Sequence>
      ))}
      {layouts.map((l, i) =>
        show(i) ? (
          <AbsoluteFill
            key={i}
            style={{
              zIndex: i,
              // under the building wall the last layout fades out, so its photos don't
              // vanish from the wall's gutters in one frame when the wall is built
              opacity: interpolate(frame, [mosaicAt, built], [1, 0], clamp),
            }}
          >
            {/* black behind the tiles, swept in with them, so the gutters never show the
                layout before (Scott: "the gaps you can see the previous photo") */}
            <Backing
              inAt={at(l.beat)}
              dir={Math.floor(rand(i * 7 + 1) * 4)}
              frame={frame}
            />
            {l.tiles.map((t, j) => (
              <Tile
                key={j}
                shot={film.shots[t.shot]}
                rect={t.rect}
                inAt={
                  i === 0 && film.openBare
                    ? at(t.at ?? l.beat) - film.openBare
                    : at(t.at ?? l.beat)
                }
                bare={i === 0 && !!film.openBare}
                seed={i * 13 + j}
                sheet={
                  t.at === undefined
                    ? Math.floor(rand(i * 7 + 1) * 4)
                    : undefined
                }
                frame={frame}
              />
            ))}
          </AbsoluteFill>
        ) : null,
      )}
      {film.ending === "window" && frame >= mosaicAt ? (
        <AbsoluteFill
          style={{
            zIndex: 100,
            transform: `translateY(${-(film.lockup?.logoLift ?? 34) * lineIn}px)`,
          }}
        >
          <WindowToCB
            frame={frame - film.lift}
            beat={film.beat}
            W={W}
            H={H}
            openAt={-Math.round(film.beat)} // the downbeat before the lift (beat 36)
            outside={wall}
          >
            {frame < D + 2 ? wall : null}
          </WindowToCB>
        </AbsoluteFill>
      ) : null}
      {film.ending !== "window" &&
      frame >= mosaicAt &&
      frame < film.lift + foldFrames + 2 ? (
        <AbsoluteFill style={{ zIndex: 100 }}>
          {mosaic.shots.map((s, i) => (
            <Tile
              key={i}
              shot={film.shots[s]}
              rect={mosaicRects[i]}
              inAt={mosaicAt + order.indexOf(i) * mosaic.build}
              seed={i * 5 + 3}
              frame={frame}
              fold={{
                at: film.lift + Math.round(rand(i + 41) * film.beat * 0.5),
                frames: foldFrames,
              }}
            />
          ))}
        </AbsoluteFill>
      ) : null}
      {film.ending !== "window" && frame >= film.lift ? (
        <AbsoluteFill
          style={{
            zIndex: 200,
            transform: `translateY(${-(film.lockup?.logoLift ?? 34) * lineIn}px)`,
          }}
        >
          <LightsToCB
            frame={frame - film.lift}
            beat={film.beat}
            W={W}
            H={H}
            origins={lights}
          />
        </AbsoluteFill>
      ) : null}
      {film.lockup?.card && frame >= film.lift + at(5.2) ? (
        <AbsoluteFill
          style={{
            zIndex: 190,
            backgroundColor: film.lockup.card,
            opacity: cardIn,
          }}
        />
      ) : null}
      {film.lockup && frame >= D ? (
        <Img
          src={staticFile(film.lockup.src)}
          style={{
            position: "absolute",
            zIndex: 210,
            width: film.lockup.width,
            left: (W - film.lockup.width) / 2,
            top: film.lockup.top,
            opacity: lockupIn,
            transform: `translateY(${(1 - lockupIn) * 14}px)`,
          }}
        />
      ) : null}
      {!film.lockup && frame >= D ? (
        <div
          style={{
            position: "absolute",
            zIndex: 210,
            left: 0,
            right: 0,
            top: 790,
            textAlign: "center",
            fontFamily: serif,
            fontWeight: 500,
            fontSize: 61, // a third bigger so it reads on a phone in the feed (was 46)
            color: colors.cream,
            opacity: lineIn,
            transform: `translateY(${(1 - lineIn) * 14}px)`,
          }}
        >
          {film.line}
        </div>
      ) : null}
      <FilmFinish />
    </AbsoluteFill>
  );
};
