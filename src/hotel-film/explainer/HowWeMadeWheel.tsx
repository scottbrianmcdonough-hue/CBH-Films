import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { progress, sans, serif } from "../theme";
import {
  C,
  Clip,
  clamp,
  mono,
  Panel,
  Phone,
  Prompt,
  Reflow,
  Share,
  useInOut,
} from "./ClaudeGame";
import { ICONS } from "./wheel-icons";

// "How we made the Prize Wheel" (Scott, 14 Dec: "something like this", the Postcard Dash making of, "but for the spin
// the wheel game", blended with the class explainer, George's voice "and more of that technical"). 16:9, the Postcard
// Dash layout: a step's small gold caps, Cormorant title and a short technical line on the left, the real thing on
// the right, a gold progress line along the bottom and an internal footer. Every fact is the wheel's own: its commits
// (11 to 14 Dec), weights, spin code, tiers, icons and the tidy pass's pixel check. The shared stock (commit 105227f)
// is left out until it is in use (Scott: "not been done yet"). Voice: scripts/game-demo/VOICEOVER-HOW-WE-MADE.md,
// George (scripts/game-demo/voiceover.py). Music: Tech House Vibes, low, its groove looped from bar 16.

const FPS = 30;
const BEAT = (60 / 123) * FPS;
const BAR = BEAT * 4;
const sec = (s: number) => Math.round(s * FPS);

/* ========== The steps: each scene's line (seconds, from public/explainer/vo-making) and its least length ========== */
const STEPS = [
  { k: "title", vo: 4.34, min: 6.5 },
  { k: "setup", vo: 8.54 },
  { k: "brand", vo: 4.92 },
  { k: "brief", vo: 8.95, min: 12 },
  { k: "odds", vo: 8.33 },
  { k: "first", vo: 5.86, min: 9.6 },
  { k: "spin", vo: 9.29 },
  { k: "show", vo: 7.44 },
  { k: "rounds", vo: 6, min: 9 },
  { k: "icons", vo: 7.68, min: 9.5 },
  { k: "screens", vo: 6.26, min: 9 },
  { k: "tested", vo: 6.55, min: 10.5 },
  { k: "tidy", vo: 5.11, min: 8 },
  { k: "shipped", vo: 5.38, min: 9.5 },
  { k: "tour", vo: 6.46, min: 10.5 },
  { k: "end", vo: 2.21, min: 6 },
] as const;
type Key = (typeof STEPS)[number]["k"];
const VO_FILES: Record<Key, string> = {
  title: "00-title",
  setup: "01-setup",
  brand: "02-brand",
  brief: "03-brief",
  odds: "04-odds",
  first: "05-first",
  spin: "06-spin",
  show: "07-show",
  rounds: "08-rounds",
  icons: "09-icons",
  screens: "10-screens",
  tested: "11-tested",
  tidy: "12-tidy",
  shipped: "13-shipped",
  tour: "14-tour",
  end: "15-end",
};
const LEAD = 15; // the line starts half a second into its scene
const TAIL = 2.2; // and the scene holds this long after it
/* each scene's start and end, its length rounded up to whole beats */
const SCENES = (() => {
  let t = 0;
  const out = {} as Record<Key, [number, number]>;
  for (const s of STEPS) {
    const want = Math.max("min" in s ? s.min : 0, s.vo + LEAD / FPS + TAIL);
    const len = Math.ceil((want * FPS) / BEAT) * BEAT;
    out[s.k] = [Math.round(t), Math.round(t + len)];
    t += len;
  }
  return out;
})();
export const WHEEL_MAKING_FRAMES = SCENES.end[1];

/* the ink: cream for what matters, a warm grey for the rest */
const INK = { body: "#b3ab9c", faint: "#6d6658", line: "#2c2820" };

/* ========== The left column: STEP 01, the title, a short technical line ========== */
const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: C.cream, fontWeight: 700 }}>{children}</span>
);
const StepText: React.FC<{
  n: number;
  caps?: string;
  title: string;
  body: React.ReactNode;
  from: number;
  to: number;
}> = ({ n, caps, title, body, from, to }) => {
  const a = useInOut(from, to, 14, 10);
  const b = useInOut(from + 5, to, 16, 10);
  const c = useInOut(from + 10, to, 16, 10);
  const rise = (o: number) => ({
    opacity: o,
    transform: `translateY(${(1 - o) * 14}px)`,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        top: 0,
        bottom: 90,
        width: 560,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          ...rise(a),
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 17,
          letterSpacing: "0.2em",
          color: C.caps,
        }}
      >
        {caps ?? `STEP ${String(n).padStart(2, "0")}`}
      </div>
      <div
        style={{
          ...rise(b),
          marginTop: 26,
          fontFamily: serif,
          fontWeight: 500,
          fontSize: 68,
          lineHeight: 1.05,
          color: C.cream,
        }}
      >
        {title}
      </div>
      <div
        style={{
          ...rise(c),
          marginTop: 24,
          fontFamily: sans,
          fontSize: 25,
          lineHeight: 1.5,
          color: INK.body,
        }}
      >
        {body}
      </div>
    </div>
  );
};

/* ========== The right side: where the thing itself sits ========== */
const Right: React.FC<{
  from: number;
  to: number;
  children: React.ReactNode;
}> = ({ from, to, children }) => {
  const o = useInOut(from, to, 18, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: 740,
        right: 90,
        top: 0,
        bottom: 90,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: o,
        transform: `scale(${0.97 + 0.03 * o})`,
      }}
    >
      {children}
    </div>
  );
};

/* a gold line icon from the wheel */
const Icon: React.FC<{ name: string; size: number; draw?: number }> = ({
  name,
  size,
  draw = 1,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={C.caps}
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path
      d={ICONS[name]}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
  </svg>
);

/* a small card, as in the sandbox's boards */
const card: React.CSSProperties = {
  background: "#11100d",
  border: `1.5px solid ${INK.line}`,
  borderRadius: 14,
};

/* ========== Step 1: the setup, ticked in turn ========== */
const SETUP = [
  ["Repository", "private, on GitHub"],
  ["Branch", "a working branch for the wheel"],
  ["Environment", "cloud container, network allowlist"],
  ["Tools", "GitHub, Canva, Remotion"],
  ["Guardrails", "CLAUDE.md house rules loaded"],
];
const Rows: React.FC<{ rows: string[][]; from: number; every: number }> = ({
  rows,
  from,
  every,
}) => {
  const f = useCurrentFrame();
  return (
    <Panel title="Claude Code · new project" width={1000}>
      <div style={{ fontFamily: mono, fontSize: 27, lineHeight: 2.05 }}>
        {rows.map(([k, v], i) => {
          const at = from + i * every;
          const o = progress(f, at, 8);
          const done = f > at + every * 0.7;
          return (
            <div
              key={k}
              style={{
                opacity: o,
                transform: `translateX(${(1 - o) * 12}px)`,
                display: "flex",
                gap: 18,
              }}
            >
              <span style={{ color: done ? C.caps : C.dim, width: 22 }}>
                {done ? "✓" : "●"}
              </span>
              <span style={{ color: C.dim, width: 210 }}>{k}</span>
              <span style={{ color: C.cream }}>{v}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

/* ========== Step 2: brand first, the logos, the colours, the type ========== */
const Brand: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const row = (i: number) => {
    const o = progress(f, from + i * 16, 12);
    return { opacity: o, transform: `translateY(${(1 - o) * 16}px)` };
  };
  const SWATCHES = [
    ["Black", "#000000", "#000"],
    ["Gold", "#c7ab77", "#c7ab77"],
    ["Cream", "#f5efe3", "#f5efe3"],
    ["Light beige", "#ebe8e4", "#ebe8e4"],
  ];
  return (
    <div
      style={{ width: 1000, display: "flex", flexDirection: "column", gap: 18 }}
    >
      <div style={{ ...row(0), display: "flex", gap: 18 }}>
        <div
          style={{
            ...card,
            flex: 1,
            height: 250,
            background: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={staticFile("brand/cbh-logo-on-dark.svg")}
            style={{ height: 190 }}
          />
        </div>
        <div
          style={{
            ...card,
            flex: 1,
            height: 250,
            background: "#f2f0f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={staticFile("brand/cbh-logo-on-light.svg")}
            style={{ height: 190 }}
          />
        </div>
      </div>
      <div style={{ ...row(1), display: "flex", gap: 18 }}>
        {SWATCHES.map(([name, hex, fill]) => (
          <div
            key={name}
            style={{
              ...card,
              flex: 1,
              height: 118,
              background: fill,
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              fontFamily: sans,
              color: name === "Black" ? C.cream : "#1b1915",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 19 }}>{name}</div>
            <div style={{ fontFamily: mono, fontSize: 16, opacity: 0.7 }}>
              {hex}
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...row(2), display: "flex", gap: 18 }}>
        <div style={{ ...card, flex: 1, padding: "20px 24px" }}>
          <div
            style={{
              fontFamily: serif,
              fontWeight: 500,
              fontSize: 44,
              color: C.cream,
            }}
          >
            Headings
          </div>
          <div
            style={{
              fontFamily: sans,
              fontSize: 18,
              color: INK.faint,
              marginTop: 4,
            }}
          >
            Prize names and titles
          </div>
        </div>
        <div style={{ ...card, flex: 1, padding: "20px 24px" }}>
          <div
            style={{
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: "0.06em",
              color: C.caps,
              marginTop: 6,
            }}
          >
            CAPS
          </div>
          <div
            style={{
              fontFamily: sans,
              fontSize: 18,
              color: INK.faint,
              marginTop: 10,
            }}
          >
            Labels and small print
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========== Step 4: the odds, every prize's weight out of 32 ========== */
const PRIZES: [string, string, number][] = [
  ["trophy", "A night for two", 1],
  ["target", "So close!", 3],
  ["biscuit", "A biscuit", 5],
  ["fizz", "A bottle of fizz", 3],
  ["key", "Late checkout", 4],
  ["tea", "Afternoon tea for two", 3],
  ["again", "Spin again", 4],
  ["lotus", "A spa treat", 2],
  ["upgrade", "A room upgrade", 4],
  ["egg", "Breakfast in bed", 3],
];
const Odds: React.FC<{ from: number; night: number; biscuit: number }> = ({
  from,
  night,
  biscuit,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, width: 960, padding: "26px 34px" }}>
      <div
        style={{
          display: "flex",
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 15,
          letterSpacing: "0.2em",
          color: INK.faint,
          marginBottom: 10,
        }}
      >
        <span style={{ width: 436 }}>PRIZE</span>
        <span style={{ width: 300 }}>WEIGHT</span>
        <span>ODDS</span>
      </div>
      {PRIZES.map(([icon, name, w], i) => {
        const at = from + i * 5;
        const o = progress(f, at, 10);
        const bar = progress(f, at + 6, 16);
        const lit =
          (i === 0 && f >= night) || (i === 2 && f >= biscuit)
            ? progress(f, i === 0 ? night : biscuit, 10)
            : 0;
        return (
          <div
            key={name}
            style={{
              opacity: o,
              display: "flex",
              alignItems: "center",
              height: 56,
              borderTop: i ? `1px solid ${INK.line}` : "none",
              background: `rgba(199,171,119,${0.12 * lit})`,
            }}
          >
            <span style={{ width: 56 }}>
              <Icon name={icon} size={32} />
            </span>
            <span
              style={{
                width: 380,
                fontFamily: serif,
                fontWeight: 500,
                fontSize: 31,
                color: C.cream,
              }}
            >
              {name}
            </span>
            <span style={{ width: 300 }}>
              <div
                style={{
                  width: (w / 5) * 260 * bar,
                  height: 12,
                  borderRadius: 6,
                  background: lit ? C.caps : "#8c7853",
                }}
              />
            </span>
            <span
              style={{
                fontFamily: mono,
                fontSize: 22,
                color: lit ? C.caps : C.dim,
              }}
            >
              {w} in 32
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* ========== Step 6: the spin, its speed over time, and the code that makes it ========== */
const SPIN_CODE = [
  "const v0 = 1.6 + Math.random() * 0.2; // degrees a ms",
  "const ease = t => 1 - Math.pow(1 - t, 4);",
  "while ((4 * D) / v0 < 4500) D += 360;",
  "angle = settle.from + settle.D * ease(t);",
];
const SpinCurve: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const W = 900,
    H = 330,
    X0 = 40,
    Y0 = 40;
  const DEC = 0.3; // where the prize is decided
  const speed = (t: number) =>
    t < 0.04 ? t / 0.04 : t < DEC ? 1 : Math.pow(1 - (t - DEC) / (1 - DEC), 3);
  const pts = Array.from({ length: 160 }, (_, i) => {
    const t = i / 159;
    return `${X0 + t * (W - 2 * X0)},${Y0 + (1 - speed(t)) * (H - 2 * Y0)}`;
  });
  const draw = interpolate(
    f,
    [from + 10, from + (to - from) * 0.62],
    [0, 1],
    clamp,
  );
  const label = (at: number) =>
    progress(f, from + 10 + (to - from - 10) * 0.62 * at, 10);
  const xDec = X0 + DEC * (W - 2 * X0);
  const small = {
    fontFamily: sans,
    fontWeight: 700,
    fontSize: 15,
    letterSpacing: "0.16em",
  } as const;
  return (
    <Panel title="wheel.js · spin()" width={1000}>
      <svg width={W} height={H} style={{ display: "block" }}>
        <line
          x1={X0}
          y1={H - Y0}
          x2={W - X0}
          y2={H - Y0}
          stroke={INK.line}
          strokeWidth={2}
        />
        <line
          x1={X0}
          y1={Y0 - 10}
          x2={X0}
          y2={H - Y0}
          stroke={INK.line}
          strokeWidth={2}
        />
        <line
          x1={xDec}
          y1={Y0 - 10}
          x2={xDec}
          y2={H - Y0}
          stroke={C.caps}
          strokeDasharray="6 8"
          opacity={0.6 * label(DEC)}
        />
        <polyline
          points={pts.join(" ")}
          fill="none"
          stroke={C.caps}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
        <circle
          cx={W - X0}
          cy={H - Y0}
          r={8}
          fill={C.caps}
          opacity={label(1)}
        />
        <text
          x={X0 + 64}
          y={Y0 + 34}
          fill={C.cream}
          opacity={label(0.1)}
          style={small}
        >
          FULL SPEED
        </text>
        <text
          x={xDec + 14}
          y={Y0 - 2}
          fill={C.caps}
          opacity={label(DEC)}
          style={small}
        >
          PRIZE DECIDED
        </text>
        <text
          x={W - X0}
          y={Y0 + 100}
          textAnchor="end"
          fill={C.cream}
          opacity={label(0.6)}
          style={small}
        >
          EASE OUT, 4.5 SECONDS OR MORE
        </text>
        <text
          x={W - X0}
          y={H - 6}
          textAnchor="end"
          fill={C.caps}
          opacity={label(1)}
          style={small}
        >
          LANDS MID SEGMENT
        </text>
        <text x={X0} y={H - 6} fill={INK.faint} style={small}>
          TIME
        </text>
      </svg>
      <div
        style={{
          marginTop: 18,
          paddingTop: 18,
          borderTop: `1px solid ${C.edge}`,
          fontFamily: mono,
          fontSize: 22,
          lineHeight: 1.7,
          color: C.code,
          whiteSpace: "pre",
        }}
      >
        {SPIN_CODE.map((l, i) => (
          <div key={l} style={{ opacity: label(0.15 + i * 0.25) }}>
            {l}
          </div>
        ))}
      </div>
    </Panel>
  );
};

/* ========== Step 7: the game show, six tiers of win, each with its own party ========== */
const TIERS = [
  ["JACKPOT!", "260 confetti, lights chase", "Fanfare"],
  ["WOW!", "160 confetti", "Fanfare"],
  ["NICE ONE!", "90 confetti", "Chime"],
  ["WELL, IT'S SOMETHING", "A biscuit falls", "Boing"],
  ["OOOH, SO CLOSE", "The lights blink", "Sad trombone"],
  ["ONE MORE GO!", "40 confetti", "Rising notes"],
];
const Tiers: React.FC<{ from: number; every: number }> = ({ from, every }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 320px)",
        gap: 20,
      }}
    >
      {TIERS.map(([caps, what, tune], i) => {
        const at = from + i * every;
        const o = progress(f, from + i * 4, 10);
        const on = f >= at && f < at + every + 6;
        return (
          <div
            key={caps}
            style={{
              ...card,
              opacity: o,
              height: 190,
              padding: "20px 22px",
              borderColor: on ? C.caps : INK.line,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                fontFamily: sans,
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: "0.06em",
                color: C.caps,
                minHeight: 56,
              }}
            >
              {caps}
            </div>
            <div style={{ fontFamily: sans, fontSize: 18, color: INK.body }}>
              {what}
            </div>
            <div
              style={{
                marginTop: "auto",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                  height: 30,
                }}
              >
                {Array.from({ length: 14 }, (_, j) => {
                  const h = on
                    ? 6 +
                      22 *
                        Math.abs(Math.sin((f - at) * 0.5 + j * 1.3)) *
                        Math.sin(((j + 1) / 15) * Math.PI)
                    : 4;
                  return (
                    <div
                      key={j}
                      style={{
                        width: 3,
                        height: h,
                        borderRadius: 2,
                        background: on ? C.caps : "#4a4232",
                      }}
                    />
                  );
                })}
              </div>
              <div
                style={{
                  fontFamily: sans,
                  fontSize: 17,
                  color: on ? C.cream : INK.faint,
                }}
              >
                {tune}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ========== Step 8: round after round, the wheel's real commits ========== */
const COMMITS = [
  [
    "700b4ae",
    "11 Dec 12:36",
    "Prototype: black and gold wheel, weighted prizes, ticks",
  ],
  ["7cdd0ab", "11 Dec 13:40", "Game show: three spins a player, tiered wins"],
  ["2d9b25b", "11 Dec 15:41", "A room upgrade in place of the good pillow"],
  ["2477b60", "11 Dec 15:43", "Small print in place of the prototype note"],
  ["e7b12e8", "11 Dec 16:33", "Gold line icons, labels the right way up"],
  ["1f625de", "11 Dec 17:12", "Claim by screenshot, no stand"],
  ["1739a55", "11 Dec 17:15", "Wide screens: the wheel beside the controls"],
  ["454211b", "14 Dec 11:49", "Tidy: template strings, colours named"],
];
const Commits: React.FC<{ from: number; every: number }> = ({
  from,
  every,
}) => {
  const f = useCurrentFrame();
  return (
    <Panel title="GitHub · commit history" width={1060}>
      {COMMITS.map(([hash, when, msg], i) => {
        const at = from + i * every;
        const o = progress(f, at, 8);
        const newest = f >= at && f < at + every + 4;
        return (
          <div
            key={hash}
            style={{
              opacity: o,
              transform: `translateY(${(1 - o) * 10}px)`,
              display: "flex",
              alignItems: "center",
              gap: 22,
              height: 58,
              borderTop: i ? `1px solid ${INK.line}` : "none",
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                background: newest ? C.caps : "#4a4232",
              }}
            />
            <span
              style={{
                fontFamily: mono,
                fontSize: 21,
                color: C.caps,
                width: 104,
              }}
            >
              {hash}
            </span>
            <span
              style={{
                fontFamily: mono,
                fontSize: 19,
                color: C.dim,
                width: 170,
              }}
            >
              {when}
            </span>
            <span style={{ fontFamily: sans, fontSize: 23, color: C.cream }}>
              {msg}
            </span>
          </div>
        );
      })}
    </Panel>
  );
};

/* ========== Step 9: emoji to gold line icons, and a label turning the right way up ========== */
const EMOJI = ["🏆", "😅", "🍪", "🥂", "🔑", "🍰", "🔄", "🛁", "🛏️", "🍳"];
const LINE = [
  "trophy",
  "target",
  "biscuit",
  "fizz",
  "key",
  "tea",
  "again",
  "lotus",
  "upgrade",
  "egg",
];
const Icons: React.FC<{ from: number; turn: number }> = ({ from, turn }) => {
  const f = useCurrentFrame();
  const cap = {
    fontFamily: sans,
    fontWeight: 700,
    fontSize: 15,
    letterSpacing: "0.2em",
    color: INK.faint,
    marginBottom: 16,
  } as const;
  const r = 180 * (1 - progress(f, turn, 24));
  return (
    <div
      style={{ width: 1000, display: "flex", flexDirection: "column", gap: 24 }}
    >
      <div
        style={{
          ...card,
          padding: "22px 30px",
          opacity: progress(f, from, 10),
        }}
      >
        <div style={cap}>BEFORE · EMOJI</div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 50,
          }}
        >
          {EMOJI.map((e) => (
            <span key={e} style={{ fontFamily: "Noto Color Emoji" }}>
              {e}
            </span>
          ))}
        </div>
      </div>
      <div
        style={{
          ...card,
          padding: "22px 30px",
          opacity: progress(f, from + 20, 10),
        }}
      >
        <div style={cap}>AFTER · DRAWN IN CODE</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {LINE.map((n, i) => (
            <Icon
              key={n}
              name={n}
              size={56}
              draw={progress(f, from + 26 + i * 6, 18)}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          ...card,
          padding: "22px 30px",
          opacity: progress(f, turn - 20, 10),
          display: "flex",
          alignItems: "center",
          gap: 40,
        }}
      >
        <div style={cap}>LABELS ON THE LEFT HALF</div>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: "0.06em",
            color: C.caps,
            transform: `rotate(${r}deg)`,
          }}
        >
          A SPA TREAT
        </div>
        <div
          style={{ ...cap, marginBottom: 0, color: r < 1 ? C.caps : INK.faint }}
        >
          {r < 1 ? "READS UPRIGHT" : "UPSIDE DOWN"}
        </div>
      </div>
    </div>
  );
};

/* ========== Step 10: every screen, the widths above the laptop's reflow ========== */
const Widths: React.FC<{ from: number; at: number }> = ({ from, at }) => {
  const f = useCurrentFrame();
  const W = [
    ["390", "phone"],
    ["1366", "laptop"],
    ["1920", "big screen"],
  ];
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 30,
      }}
    >
      <div style={{ display: "flex", gap: 16 }}>
        {W.map(([px, name], i) => (
          <div
            key={px}
            style={{
              ...card,
              opacity: progress(f, from + i * 8, 10),
              padding: "10px 20px",
              fontFamily: mono,
              fontSize: 22,
              color: C.cream,
            }}
          >
            {px} <span style={{ color: C.dim }}>{name}</span>
          </div>
        ))}
      </div>
      <div style={{ transform: "scale(0.86)", margin: "-40px 0" }}>
        <Reflow at={at} />
      </div>
    </div>
  );
};

/* ========== Step 11: tested like a player, the jackpot spin beside the test run ========== */
const TESTS = [
  ["›", "chromium, headless"],
  ["›", "fixed clock, seeded spins"],
  ["✓", "390 × 844  phone"],
  ["✓", "1366 × 768  laptop"],
  ["✓", "1920 × 1080  big screen"],
  ["✓", "click and Space bar"],
  ["✓", "0 console errors"],
];
const Tested: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <div
        style={{
          width: 360,
          height: 760,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Sequence from={from} layout="none">
          <Phone scale={0.8}>
            <Clip src="explainer/final.mp4" from={6} />
          </Phone>
        </Sequence>
      </div>
      <Panel title="Test run" width={560}>
        <div style={{ fontFamily: mono, fontSize: 24, lineHeight: 2 }}>
          {TESTS.map(([m, t], i) => (
            <div
              key={t}
              style={{
                opacity: progress(f, from + 12 + i * 14, 8),
                display: "flex",
                gap: 16,
              }}
            >
              <span style={{ color: m === "✓" ? C.caps : C.dim, width: 20 }}>
                {m}
              </span>
              <span style={{ color: m === "✓" ? C.cream : C.dim }}>{t}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};

/* ========== Step 12: tidied and proved, the named colours and the pixel check ========== */
const TOKENS = [
  "/* the colours, named */",
  "--black: #000;",
  "--gold: #c7ab77;",
  "--gold-deep: #9c8152;",
  "--cream: #f5efe3;",
  "--dim: #8a8378;",
  "--glow: rgba(199, 171, 119, 0.35);",
];
const Tidy: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const stat = (o: number, big: string, small: string) => (
    <div style={{ ...card, opacity: o, padding: "22px 26px", width: 330 }}>
      <div
        style={{
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 56,
          color: C.caps,
          lineHeight: 1,
        }}
      >
        {big}
      </div>
      <div
        style={{
          fontFamily: sans,
          fontSize: 19,
          color: INK.body,
          marginTop: 10,
        }}
      >
        {small}
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
      <Panel title="style.css" width={620}>
        <div
          style={{
            fontFamily: mono,
            fontSize: 23,
            lineHeight: 1.75,
            whiteSpace: "pre",
          }}
        >
          {TOKENS.map((l, i) => (
            <div
              key={l}
              style={{
                opacity: progress(f, from + 8 + i * 7, 8),
                color: i === 0 ? C.dim : C.code,
              }}
            >
              {l}
            </div>
          ))}
        </div>
      </Panel>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {stat(
          progress(f, from + 70, 10),
          "0",
          "pixels changed, before and after the tidy",
        )}
        {stat(
          progress(f, from + 90, 10),
          "3",
          "files: page, style and game, each commented by section",
        )}
      </div>
    </div>
  );
};

/* ========== The Grand Tour: its first frame held, the clip played to land near the scene's end, its last frame held ========== */
const TOUR_CLIP = 126; // grand-tour.mp4 is 4.2s
const Tour: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const play = Math.max(from + 20, to - TOUR_CLIP - 30);
  const still =
    f < play
      ? "explainer/grand-tour-first.jpg"
      : "explainer/grand-tour-last.jpg";
  return (
    <Panel title="The Grand Tour" width={700}>
      <div
        style={{
          width: 632,
          height: 625,
          position: "relative",
          borderRadius: 8,
          overflow: "hidden",
          imageRendering: "pixelated",
        }}
      >
        <Img
          src={staticFile(still)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <Sequence from={play} durationInFrames={TOUR_CLIP - 2} layout="none">
          <Clip src="explainer/grand-tour.mp4" />
        </Sequence>
      </div>
    </Panel>
  );
};

/* ========== Step 13: shipped, ticked off on the left ========== */
const Checks: React.FC<{ items: string[]; from: number; every: number }> = ({
  items,
  from,
  every,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginTop: 4,
      }}
    >
      {items.map((t, i) => (
        <div
          key={t}
          style={{
            opacity: progress(f, from + i * every, 8),
            display: "flex",
            gap: 14,
            alignItems: "center",
          }}
        >
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              background: C.caps,
              color: "#000",
              fontSize: 17,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✓
          </span>
          <span style={{ color: C.cream }}>{t}</span>
        </div>
      ))}
    </div>
  );
};

/* ========== The title and the end: the logo, a Cormorant line, a small line under it (no gold rules: Scott) ========== */
const Centre: React.FC<{
  from: number;
  to: number;
  line: string;
  sub: string;
  fade?: boolean;
}> = ({ from, to, line, sub, fade }) => {
  const logo = useInOut(from, to, 18, fade ? 1 : 12);
  const a = useInOut(from + 8, to, 18, fade ? 1 : 12);
  const b = useInOut(from + 18, to, 18, fade ? 1 : 12);
  const rise = (o: number) => ({
    opacity: o,
    transform: `translateY(${(1 - o) * 16}px)`,
  });
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 60,
      }}
    >
      <Img
        src={staticFile("brand/cbh-logo-on-dark.svg")}
        style={{ height: 150, ...rise(logo) }}
      />
      <div
        style={{
          ...rise(a),
          marginTop: 34,
          fontFamily: serif,
          fontWeight: 500,
          fontSize: 92,
          color: C.cream,
        }}
      >
        {line}
      </div>
      <div
        style={{
          ...rise(b),
          marginTop: 26,
          fontFamily: sans,
          fontSize: 26,
          color: INK.body,
        }}
      >
        {sub}
      </div>
    </AbsoluteFill>
  );
};

/* ========== The film ========== */
const TRACK = "music/mixkit-tech-house-vibes-130.mp3";
const FIRST = Math.round(0.07 * FPS);
/* voice false: the music alone, no voiceover and no dips under it */
/* fadeIn: the music rises over its first two beats, for the class film's join */
export const HowWeMadeWheel: React.FC<{
  voice?: boolean;
  fadeIn?: boolean;
}> = ({ voice = true, fadeIn = false }) => {
  const f = useCurrentFrame();
  const at = (k: Key) => SCENES[k][0];
  const to = (k: Key) => SCENES[k][1];
  const vo = STEPS.map((s) => {
    const start = at(s.k) + LEAD;
    return { k: s.k, start, end: start + sec(s.vo) };
  });
  const voAt = (k: Key) => at(k) + LEAD;
  /* the music: low, dipping under each line, fading at the end */
  const duck = !voice
    ? 0
    : Math.max(
        0,
        ...vo.map(({ start, end }) =>
          interpolate(
            f,
            [start - 8, start, end, end + 14],
            [0, 1, 1, 0],
            clamp,
          ),
        ),
      );
  const music =
    interpolate(
      f,
      [WHEEL_MAKING_FRAMES - 60, WHEEL_MAKING_FRAMES],
      [0.42, 0],
      clamp,
    ) *
    (fadeIn ? interpolate(f, [0, 2 * BEAT], [0, 1], clamp) : 1) *
    (1 - 0.55 * duck);
  /* the track to bar 32, then its groove (bars 16 to 32) again and again, three frame crossfades at the joins */
  const loops = Math.ceil(
    (WHEEL_MAKING_FRAMES - (FIRST + 32 * BAR)) / (16 * BAR),
  );
  const seg = (start: number, n: number) => {
    const fadeIn =
      start === 0 ? 1 : interpolate(f, [start, start + 3], [0, 1], clamp);
    const fadeOut = interpolate(f, [start + n, start + n + 3], [1, 0], clamp);
    return music * fadeIn * fadeOut;
  };
  const step = (k: Key) => STEPS.findIndex((s) => s.k === k);
  /* the progress line: the share of the steps done */
  const line = interpolate(f, [0, WHEEL_MAKING_FRAMES], [0, 1920], clamp);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 70% 80% at 50% 42%, #1a1712 0%, #0b0a08 55%, #000 100%)",
      }}
    >
      <Sequence durationInFrames={Math.round(FIRST + 32 * BAR) + 3}>
        <Audio
          src={staticFile(TRACK)}
          volume={seg(0, Math.round(FIRST + 32 * BAR))}
        />
      </Sequence>
      {Array.from({ length: loops }, (_, i) => {
        const start = Math.round(FIRST + (32 + 16 * i) * BAR);
        const n = Math.round(16 * BAR);
        return (
          <Sequence key={i} from={start} durationInFrames={n + 3}>
            <Audio
              src={staticFile(TRACK)}
              trimBefore={Math.round(FIRST + 16 * BAR)}
              volume={seg(start, n)}
            />
          </Sequence>
        );
      })}
      {voice &&
        vo.map(({ k, start }) => (
          <Sequence key={k} from={start}>
            <Audio src={staticFile(`explainer/vo-making/${VO_FILES[k]}.mp3`)} />
          </Sequence>
        ))}

      <Centre
        from={at("title")}
        to={to("title")}
        line="How we made the Prize Wheel"
        sub="From a brief to a playable game, step by step"
      />

      <StepText
        n={step("setup")}
        title="The setup"
        body={
          <>
            A private <B>GitHub</B> repo, a working branch and a cloud
            environment. A <B>CLAUDE.md</B> rules file is read before every
            change.
          </>
        }
        from={at("setup")}
        to={to("setup")}
      />
      <Right from={at("setup")} to={to("setup")}>
        <Rows rows={SETUP} from={voAt("setup") + 10} every={sec(1.1)} />
      </Right>

      <StepText
        n={step("brand")}
        title="Brand first"
        body={
          <>
            The official CB monogram, <B>black and gold lead</B>, and the fonts.
          </>
        }
        from={at("brand")}
        to={to("brand")}
      />
      <Right from={at("brand")} to={to("brand")}>
        <Brand from={at("brand") + 12} />
      </Right>

      <StepText
        n={step("brief")}
        title="The brief"
        body={
          <>
            A spin to win wheel for the event stand: <B>ten prizes</B> weighted
            by odds, <B>three spins</B> a player, works on a phone.
          </>
        }
        from={at("brief")}
        to={to("brief")}
      />
      <Right from={at("brief")} to={to("brief")}>
        <Prompt
          text="Build a spin to win prize wheel for our event stand. Follow the brand guidelines and house rules attached. Ten prizes weighted by odds, three spins a player, works on a phone."
          attach={{
            files: [
              "CLAUDE.md",
              "brand-guidelines.pdf",
              "cb-monogram.svg",
              "fonts/",
            ],
            from: at("brief") + 10,
          }}
          from={at("brief") + sec(2)}
          frames={sec(175 / 22)}
        />
      </Right>

      <StepText
        n={step("odds")}
        title="The odds"
        body={
          <>
            Every prize has a <B>weight</B>. Out of 32 spins, a night for two
            comes up <B>once</B>; a biscuit, five times.
          </>
        }
        from={at("odds")}
        to={to("odds")}
      />
      <Right from={at("odds")} to={to("odds")}>
        <Odds
          from={at("odds") + 12}
          night={voAt("odds") + sec(2.4)}
          biscuit={voAt("odds") + sec(6.6)}
        />
      </Right>

      <StepText
        n={step("first")}
        title="The first version"
        body={
          <>
            Built at <B>12:36</B> on 11 December: the wheel, weighted picks,
            ticks past the pegs and a result card. It works. It isn't finished.
          </>
        }
        from={at("first")}
        to={to("first")}
      />
      <Right from={at("first")} to={to("first")}>
        <Sequence from={at("first")} layout="none">
          <Phone scale={0.82}>
            <Clip src="explainer/proto.mp4" from={6} />
          </Phone>
        </Sequence>
      </Right>

      <StepText
        n={step("spin")}
        title="The spin"
        body={
          <>
            Full speed until the prize is decided, then a{" "}
            <B>quartic ease out</B> of at least <B>4.5 seconds</B>, matched to
            that speed, landing mid segment.
          </>
        }
        from={at("spin")}
        to={to("spin")}
      />
      <Right from={at("spin")} to={to("spin")}>
        <SpinCurve from={at("spin")} to={to("spin")} />
      </Right>

      <StepText
        n={step("show")}
        title="A game show"
        body={
          <>
            <B>Six tiers</B> of win, each with its own confetti, lights and
            tune. The tunes are <B>made in code</B>, no sound files.
          </>
        }
        from={at("show")}
        to={to("show")}
      />
      <Right from={at("show")} to={to("show")}>
        <Tiers from={voAt("show") + sec(1.5)} every={sec(0.95)} />
      </Right>

      <StepText
        n={step("rounds")}
        title="Round after round"
        body={
          <>
            Every note became a <B>commit</B> on GitHub: eight versions, each
            one checked against the brief.
          </>
        }
        from={at("rounds")}
        to={to("rounds")}
      />
      <Right from={at("rounds")} to={to("rounds")}>
        <Commits from={at("rounds") + 14} every={sec(0.75)} />
      </Right>

      <StepText
        n={step("icons")}
        title="Gold line icons"
        body={
          <>
            Emoji swapped for <B>line icons drawn in code</B>, and the labels on
            the left half turned to read the right way up.
          </>
        }
        from={at("icons")}
        to={to("icons")}
      />
      <Right from={at("icons")} to={to("icons")}>
        <Icons from={at("icons") + 12} turn={voAt("icons") + sec(5.4)} />
      </Right>

      <StepText
        n={step("screens")}
        title="Every screen"
        body={
          <>
            Checked at <B>390, 1366 and 1920</B> pixels wide. On wide screens
            the wheel moves beside the controls.
          </>
        }
        from={at("screens")}
        to={to("screens")}
      />
      <Right from={at("screens")} to={to("screens")}>
        <Widths from={at("screens") + 12} at={voAt("screens") + sec(3.6)} />
      </Right>

      <StepText
        n={step("tested")}
        title="Tested like a player"
        body={
          <>
            Every change played in a <B>headless browser</B> with a fixed clock
            and seeded spins, so every run lands the same way.
          </>
        }
        from={at("tested")}
        to={to("tested")}
      />
      <Right from={at("tested")} to={to("tested")}>
        <Tested from={at("tested")} />
      </Right>

      <StepText
        n={step("tidy")}
        title="Tidied and proved"
        body={
          <>
            Commented by section, colours named, then compared{" "}
            <B>pixel for pixel</B> with the version before: identical.
          </>
        }
        from={at("tidy")}
        to={to("tidy")}
      />
      <Right from={at("tidy")} to={to("tidy")}>
        <Tidy from={at("tidy") + 10} />
      </Right>

      <StepText
        n={step("shipped")}
        title="Shipped"
        body={
          <Checks
            items={[
              "One file, opens offline",
              "Saved to GitHub",
              "Shared with the marketing team",
            ]}
            from={voAt("shipped") + sec(1)}
            every={sec(1.1)}
          />
        }
        from={at("shipped")}
        to={to("shipped")}
      />
      <Right from={at("shipped")} to={to("shipped")}>
        <div style={{ transform: "scale(0.92)" }}>
          <Share from={at("shipped")} />
        </div>
      </Right>

      {/* the same steps, another game: the Grand Tour, held on its overnight stop, then driving */}
      <StepText
        n={step("tour")}
        caps="SAME PROCESS, ANOTHER GAME"
        title="The Grand Tour"
        body={
          <>
            A working concept, built the same way: <B>the same house rules</B>,
            notes one at a time, every change played in a headless browser and
            saved to GitHub.
          </>
        }
        from={at("tour")}
        to={to("tour")}
      />
      <Right from={at("tour")} to={to("tour")}>
        <Tour from={at("tour")} to={to("tour")} />
      </Right>

      <Centre
        from={at("end")}
        to={to("end")}
        line="Built one note at a time"
        sub="CBH games · internal prototype · prizes are placeholders"
        fade
      />
      {/* the end fades out over its last frames */}
      <AbsoluteFill
        style={{
          background: "#000",
          opacity: interpolate(
            f,
            [WHEEL_MAKING_FRAMES - 24, WHEEL_MAKING_FRAMES - 2],
            [0, 1],
            clamp,
          ),
        }}
      />

      {/* the footer and the progress line, as in the sandbox films */}
      <div
        style={{
          position: "absolute",
          left: 110,
          bottom: 40,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 14,
          letterSpacing: "0.22em",
          color: INK.faint,
          opacity: f < to("title") ? 0 : f >= at("end") ? 0 : 1,
        }}
      >
        CBH GAMES · INTERNAL
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: line,
          height: 3,
          background: C.caps,
          opacity: 0.85,
        }}
      />
    </AbsoluteFill>
  );
};
