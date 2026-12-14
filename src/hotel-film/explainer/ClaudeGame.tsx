import React from "react";
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { colors, EASE_IN_OUT, progress, sans, serif } from "../theme";
import { CODE } from "./code";

// "Behind the build: how I make games with Claude Code", for Scott's hour long class (14 Dec). 16:9 for the screen in
// the room, CBH black and gold. Scott: show the craft, "dont make it look like anybody can do it", the repo, GitHub and
// APIs. Eight steps on the prize wheel's real story, each a caption on the left (gold caps, then a cream Cormorant line)
// and the thing itself on the right: 1 set up the project (repo, branch, environment, secrets, connectors, rules);
// 2 context first (brand files attached, the brief typed); 3 build and review (files written, checked against the
// rules, committed); 4 test it (the first prototype, filmed from the real page); 5 iterate (earlier notes ticked, the
// next typed, then today's wheel to the jackpot); 6 every screen (cut off on a laptop, then the wide layout); 7 live
// data (prize stock shared across stands through the database); 8 ship it; then the Grand Tour and "The craft is /
// in the notes". Footage from scripts/explainer/capture.sh. Tech House Vibes (Mixkit 130, 123 BPM), every scene on a bar.

const mono = "JetBrains Mono";
loadFont({
  family: mono,
  url: staticFile("fonts/JetBrainsMono-Regular.ttf"),
  weight: "400",
});

const FPS = 30;
const BEAT = (60 / 123) * FPS; // 14.63 frames
const BAR = BEAT * 4;
const FIRST = Math.round(0.07 * FPS); // the track's first downbeat
const bar = (n: number) => Math.round(FIRST + n * BAR);

/* the scenes, in bars: the demos type and tick in slow enough to read, then hold (Scott: "too fast", "need to be able
   to read"); typing runs at about 22 characters a second (CPS) */
const CPS = 22;
const typing = (text: string) => Math.round((text.length / CPS) * FPS);
const S = {
  title: [0, 2.25],
  setup: [2.25, 7],
  describe: [7, 13.5],
  build: [13.5, 18.5],
  play: [18.5, 23.75],
  notes: [23.75, 34],
  again: [34, 40.5],
  data: [40.5, 45.5],
  share: [45.5, 50.5],
  tour: [50.5, 53],
  end: [53, 56.5],
} as const;
export const CLAUDE_GAME_FRAMES = bar(56.5);

/* the colours: the 2026 palette's gold for the caps, the panels in the wheel's lacquer */
const C = {
  caps: "#c7ab77",
  cream: colors.cream,
  black: "#000",
  panel: "#121211",
  edge: "#3a3428",
  dim: "#8a8378",
  code: "#cfc6b4",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* in and out over a scene: rises in on its first frames, fades on its last */
const useInOut = (from: number, to: number, rise = 16, fall = 10) => {
  const f = useCurrentFrame();
  return (
    progress(f, from, rise) * interpolate(f, [to - fall, to], [1, 0], clamp)
  );
};

/* ========== The caption: gold caps, then a cream Cormorant line ========== */
const Caption: React.FC<{
  n?: string;
  caps: string;
  line: string;
  from: number;
  to: number;
}> = ({ n, caps, line, from, to }) => {
  const o = useInOut(from, to);
  const o2 = useInOut(from + 6, to);
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        top: 0,
        bottom: 0,
        width: 600,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: "0.06em",
          color: C.caps,
          opacity: o,
          transform: `translateY(${(1 - o) * 14}px)`,
        }}
      >
        {n ? <span style={{ opacity: 0.55, marginRight: 18 }}>{n}</span> : null}
        {caps}
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: serif,
          fontWeight: 500,
          fontSize: 72,
          lineHeight: 1.08,
          color: C.cream,
          opacity: o2,
          transform: `translateY(${(1 - o2) * 18}px)`,
          whiteSpace: "pre-line",
        }}
      >
        {line}
      </div>
    </div>
  );
};

/* ========== The stage: where the thing itself sits, right of the caption ========== */
const Stage: React.FC<{
  from: number;
  to: number;
  children: React.ReactNode;
  fall?: number;
}> = ({ from, to, children, fall = 10 }) => {
  const o = useInOut(from, to, 18, fall);
  return (
    <div
      style={{
        position: "absolute",
        left: 760,
        right: 60,
        top: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: o,
        transform: `scale(${0.96 + 0.04 * o})`,
      }}
    >
      {children}
    </div>
  );
};

/* ========== The prompt panel: a request typed out, as in the Claude Code window ========== */
const Panel: React.FC<{
  title: string;
  children: React.ReactNode;
  width?: number;
  height?: number;
}> = ({ title, children, width = 960, height }) => (
  <div
    style={{
      width,
      height,
      background: C.panel,
      border: `1.5px solid ${C.edge}`,
      borderRadius: 22,
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "16px 22px",
        borderBottom: `1px solid ${C.edge}`,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 13,
            height: 13,
            borderRadius: 7,
            background: "#2e2a22",
          }}
        />
      ))}
      <div
        style={{
          marginLeft: 14,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 19,
          letterSpacing: "0.04em",
          color: C.dim,
        }}
      >
        {title}
      </div>
    </div>
    <div style={{ padding: "30px 34px" }}>{children}</div>
  </div>
);

const Typed: React.FC<{ text: string; from: number; frames: number }> = ({
  text,
  from,
  frames,
}) => {
  const f = useCurrentFrame();
  const n = Math.round(
    interpolate(f, [from, from + frames], [0, text.length], clamp),
  );
  const blink = n >= text.length ? Math.floor((f - from) / 15) % 2 === 0 : true;
  return (
    <div
      style={{
        display: "flex",
        gap: 18,
        fontFamily: mono,
        fontSize: 31,
        lineHeight: 1.55,
        color: C.cream,
      }}
    >
      <span style={{ color: C.caps }}>›</span>
      <span>
        {text.slice(0, n)}
        <span
          style={{
            display: "inline-block",
            width: 16,
            height: 34,
            marginLeft: 3,
            verticalAlign: -6,
            background: C.caps,
            opacity: blink ? 1 : 0,
          }}
        />
      </span>
    </div>
  );
};

/* the context attached to a request: each file pops in, a beat apart */
const Attached: React.FC<{ files: string[]; from: number }> = ({
  files,
  from,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 26 }}
    >
      {files.map((name, i) => {
        const o = progress(f, from + i * BEAT, 8);
        return (
          <div
            key={name}
            style={{
              opacity: o,
              transform: `translateY(${(1 - o) * 10}px)`,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 16px",
              borderRadius: 10,
              border: `1px solid ${C.edge}`,
              background: "#1b1915",
              fontFamily: mono,
              fontSize: 22,
              color: C.cream,
            }}
          >
            <svg
              width="18"
              height="22"
              viewBox="0 0 18 22"
              fill="none"
              stroke={C.caps}
              strokeWidth="1.4"
            >
              <path d="M1 1h10l6 6v14H1z M11 1v6h6" strokeLinejoin="round" />
            </svg>
            {name}
          </div>
        );
      })}
    </div>
  );
};
/* earlier notes, already done, above the one being typed */
const Done: React.FC<{ notes: string[]; from: number }> = ({ notes, from }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ marginBottom: 22 }}>
      {notes.map((n, i) => (
        <div
          key={n}
          style={{
            opacity: progress(f, from + i * BEAT * 2, 8),
            display: "flex",
            gap: 18,
            fontFamily: mono,
            fontSize: 24,
            lineHeight: 1.7,
            color: C.dim,
          }}
        >
          <span style={{ color: C.caps }}>✓</span>
          {n}
        </div>
      ))}
    </div>
  );
};
const Prompt: React.FC<{
  text: string;
  from: number;
  frames: number;
  attach?: { files: string[]; from: number };
  done?: { notes: string[]; from: number };
}> = ({ text, from, frames, attach, done }) => (
  <Panel title="Claude Code">
    <div style={{ minHeight: 300 }}>
      {attach ? <Attached files={attach.files} from={attach.from} /> : null}
      {done ? <Done notes={done.notes} from={done.from} /> : null}
      <Typed text={text} from={from} frames={frames} />
    </div>
  </Panel>
);

/* ========== Claude builds it: the files ticked off, the code scrolling past beneath ========== */
const Build: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const files = [
    ["Writing", "index.html"],
    ["Writing", "style.css"],
    ["Writing", "wheel.js"],
    ["Checking", "CLAUDE.md house rules"],
    ["Committing", "to GitHub"],
  ];
  const scroll = interpolate(
    f,
    [from + 10, from + 5 * BAR],
    [0, CODE.length * 34 - 290],
    clamp,
  );
  return (
    <Panel title="Claude Code" height={720}>
      <div
        style={{
          fontFamily: mono,
          fontSize: 27,
          lineHeight: 1.6,
          color: C.cream,
        }}
      >
        {files.map(([verb, name], i) => {
          const at = from + 8 + i * BEAT * 2;
          const o = progress(f, at, 8);
          const done = f > at + BEAT * 1.6;
          return (
            <div key={name} style={{ opacity: o, display: "flex", gap: 16 }}>
              <span style={{ color: done ? C.caps : C.dim }}>
                {done ? "✓" : "●"}
              </span>
              <span style={{ color: C.dim }}>{verb}</span>
              <span>{name}</span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 22,
          height: 360,
          overflow: "hidden",
          borderTop: `1px solid ${C.edge}`,
          maskImage:
            "linear-gradient(transparent, black 18%, black 80%, transparent)",
        }}
      >
        <div style={{ transform: `translateY(${-scroll}px)`, paddingTop: 20 }}>
          {CODE.map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: mono,
                fontSize: 21,
                lineHeight: "34px",
                color: C.code,
                whiteSpace: "pre",
                opacity: 0.85,
              }}
            >
              {l || " "}
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
};

/* ========== Step 1: the project set up, each part ticked in turn ========== */
const SETUP = [
  ["Repository", "cbh-games, private on GitHub"],
  ["Branch", "claude/prize-wheel"],
  ["Environment", "cloud container, network allowlist"],
  ["Secrets", "API keys stored, never in the code"],
  ["Connectors", "GitHub, Canva, Gmail"],
  ["Guardrails", "CLAUDE.md house rules loaded"],
];
const Setup: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  return (
    <Panel title="Claude Code · new project">
      <div
        style={{
          fontFamily: mono,
          fontSize: 27,
          lineHeight: 2,
          minHeight: 330,
        }}
      >
        {SETUP.map(([k, v], i) => {
          const at = from + 10 + i * BEAT * 2;
          const o = progress(f, at, 8);
          const done = f > at + BEAT * 1.2;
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
              <span style={{ color: C.dim, width: 200 }}>{k}</span>
              <span style={{ color: C.cream }}>{v}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

/* ========== Step 7: three stands share one prize stock through the database ========== */
const Live: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const claim1 = from + Math.round(BEAT * 5.5);
  const claim2 = from + Math.round(BEAT * 8);
  const left = f < claim1 ? 2 : f < claim2 ? 1 : 0;
  const LOG: [number, string, string, string][] = [
    [from + 8, "→", "db.connect", "config/wheel · wins"],
    [from + 8 + BEAT * 1.5, "→", "subscribe", "live stock on 3 screens"],
    [claim1 - BEAT * 1.5, "→", "lease", "Night away · Stand 2"],
    [claim1, "✓", "claimed", "Night away · 1 left"],
    [claim2, "✓", "claimed", "Night away · 0 left"],
    [claim2 + BEAT * 2, "●", "synced", "sold out on every stand"],
  ];
  return (
    <Panel title="Claude Code · live data">
      <div style={{ display: "flex", gap: 18, marginBottom: 28 }}>
        {[1, 2, 3].map((n) => {
          const hit =
            (n === 2 && f >= claim1 && f < claim1 + 20) ||
            (n === 3 && f >= claim2 && f < claim2 + 20);
          return (
            <div
              key={n}
              style={{
                flex: 1,
                padding: "16px 20px",
                borderRadius: 12,
                border: `1.5px solid ${hit ? C.caps : C.edge}`,
                background: "#1b1915",
                fontFamily: sans,
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 18,
                  letterSpacing: "0.06em",
                  color: C.caps,
                }}
              >
                STAND {n}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: serif,
                  fontSize: 32,
                  color: left ? C.cream : C.dim,
                }}
              >
                {left ? `Night away · ${left} left` : "Night away · gone"}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontFamily: mono, fontSize: 25, lineHeight: 1.75 }}>
        {LOG.map(([at, mark, verb, what]) => {
          const o = progress(f, at, 8);
          return (
            <div
              key={verb + what}
              style={{ opacity: o, display: "flex", gap: 18 }}
            >
              <span style={{ color: mark === "→" ? C.dim : C.caps, width: 22 }}>
                {mark}
              </span>
              <span style={{ color: C.dim, width: 150 }}>{verb}</span>
              <span style={{ color: C.cream }}>{what}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

/* ========== Devices: a phone and a laptop, the real page inside ========== */
const PHONE_W = 410; // the screen; the footage is 390 x 844 at 2x
const PHONE_H = Math.round((PHONE_W * 844) / 390);
const Phone: React.FC<{ children: React.ReactNode; scale?: number }> = ({
  children,
  scale = 1,
}) => (
  <div
    style={{
      padding: 14,
      borderRadius: 64,
      background: "#0b0b0a",
      border: `2px solid ${C.edge}`,
      boxShadow: "0 40px 90px rgba(0,0,0,0.7)",
      transform: `scale(${scale})`,
    }}
  >
    <div
      style={{
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: 50,
        overflow: "hidden",
        position: "relative",
        background: C.black,
      }}
    >
      {children}
    </div>
  </div>
);
const LAPTOP_W = 1000; // the screen; the stills are 1366 x 768 at 1.5x
const LAPTOP_H = Math.round((LAPTOP_W * 768) / 1366);
const Laptop: React.FC<{ children: React.ReactNode; scale?: number }> = ({
  children,
  scale = 1,
}) => (
  <div
    style={{
      transform: `scale(${scale})`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    }}
  >
    <div
      style={{
        padding: 16,
        borderRadius: "22px 22px 6px 6px",
        background: "#0b0b0a",
        border: `2px solid ${C.edge}`,
      }}
    >
      <div
        style={{
          width: LAPTOP_W,
          height: LAPTOP_H,
          overflow: "hidden",
          position: "relative",
          background: C.black,
        }}
      >
        {children}
      </div>
    </div>
    <div
      style={{
        width: LAPTOP_W + 140,
        height: 22,
        borderRadius: "0 0 18px 18px",
        background: "#1c1a16",
        border: `2px solid ${C.edge}`,
        borderTop: 0,
      }}
    />
  </div>
);
const Fill: React.FC<{ src: string; style?: React.CSSProperties }> = ({
  src,
  style,
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      ...style,
    }}
  />
);
const Clip: React.FC<{
  src: string;
  from?: number;
  style?: React.CSSProperties;
}> = ({ src, from = 0, style }) => (
  <Video
    src={staticFile(src)}
    trimBefore={from}
    muted
    objectFit="cover"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      ...style,
    }}
  />
);

/* ========== Step 5: the laptop, cut off, then wiped to the wide layout ========== */
const Reflow: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const w = progress(f, at, 45, EASE_IN_OUT);
  return (
    <Laptop>
      <Fill src="explainer/laptop-before.jpg" />
      <Fill
        src="explainer/laptop-after.jpg"
        style={{ clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${w * 100}%`,
          width: 3,
          background: C.caps,
          opacity: w > 0 && w < 1 ? 1 : 0,
        }}
      />
    </Laptop>
  );
};

/* ========== Step 6: one file, then the game open on a laptop and a phone ========== */
const Share: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const file = useInOut(from, from + BAR * 2.75, 14, 12);
  const menu = progress(f, from + BEAT * 4, 8);
  const open = progress(f, from + BAR * 2.75, 20);
  return (
    <div style={{ position: "relative", width: 1080, height: 900 }}>
      <div
        style={{
          position: "absolute",
          left: 250,
          top: 300,
          opacity: file,
          transform: `translateY(${(1 - file) * 20}px)`,
          display: "flex",
          gap: 28,
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <svg
            width="120"
            height="150"
            viewBox="0 0 24 30"
            fill="none"
            stroke={C.caps}
            strokeWidth="0.9"
            strokeLinejoin="round"
          >
            <path d="M2 1h13l7 7v21H2z M15 1v7h7" />
            <path
              d="M7 16l-3 3 3 3 M17 16l3 3-3 3 M13.5 14.5l-3 9"
              strokeLinecap="round"
            />
          </svg>
          <div
            style={{
              fontFamily: sans,
              fontWeight: 600,
              fontSize: 24,
              color: C.cream,
            }}
          >
            CBH-Prize-Wheel.html
          </div>
        </div>
        <div
          style={{
            marginTop: 40,
            opacity: menu,
            transform: `scale(${0.94 + 0.06 * menu})`,
            transformOrigin: "top left",
            background: C.panel,
            border: `1.5px solid ${C.edge}`,
            borderRadius: 14,
            padding: "10px 0",
            fontFamily: sans,
            fontSize: 24,
            color: C.cream,
            width: 300,
          }}
        >
          {["Open with", "Copy", "Rename"].map((t, i) => (
            <div
              key={t}
              style={{
                padding: "10px 22px",
                background: i === 0 ? "#2a2520" : "none",
                color: i === 0 ? C.cream : C.dim,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              {t}
              {i === 0 ? <span style={{ color: C.caps }}>Chrome ›</span> : null}
            </div>
          ))}
        </div>
      </div>
      {/* opened: the laptop on the left, the phone in front of its right edge (both scaled about their centres) */}
      <div style={{ position: "absolute", inset: 0, opacity: open }}>
        <div style={{ position: "absolute", left: -150, top: 140 }}>
          <Laptop scale={0.74}>
            <Fill src="explainer/laptop-after.jpg" />
          </Laptop>
        </div>
        <div style={{ position: "absolute", left: 712, top: -10 }}>
          <Phone scale={0.6}>
            <Fill src="explainer/phone-idle.jpg" />
          </Phone>
        </div>
      </div>
    </div>
  );
};

/* ========== The end: cream Cormorant centred, the white CB in the corner ========== */
const End: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const a = progress(f, from + 4, 18);
  const b = progress(f, from + 4 + BEAT, 18);
  const out = interpolate(
    f,
    [CLAUDE_GAME_FRAMES - 20, CLAUDE_GAME_FRAMES - 2],
    [1, 0],
    clamp,
  );
  const line = (o: number, text: string, italic = false) => (
    <div
      style={{
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
        fontStyle: italic ? "italic" : "normal",
      }}
    >
      {text}
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          fontFamily: serif,
          fontWeight: 500,
          fontSize: 112,
          lineHeight: 1.1,
          color: C.cream,
          textAlign: "center",
        }}
      >
        {line(a, "Built one note")}
        {line(b, "at a time", true)}
      </AbsoluteFill>
      <Img
        src={staticFile("brand/cb-watermark.png")}
        style={{
          position: "absolute",
          right: 70,
          bottom: 60,
          width: 74,
          opacity: progress(f, from + 10, 20),
        }}
      />
    </AbsoluteFill>
  );
};

/* ========== The film ========== */
export const ClaudeGame: React.FC = () => {
  const f = useCurrentFrame();
  const at = (k: keyof typeof S, i: 0 | 1) => bar(S[k][i]);
  const P1 =
    "Build a spin to win prize wheel for our event stand. Follow the brand guidelines and house rules attached. Ten prizes weighted by odds, three spins a player, works on a phone.";
  const CONTEXT = [
    "CLAUDE.md",
    "brand-guidelines.pdf",
    "cb-monogram.svg",
    "fonts/",
  ];
  const P2 =
    "Make it feel like a game show: three spins each, celebrations scaled to the prize, gold line icons instead of emoji.";
  /* real notes from the wheel's build */
  const EARLIER = [
    "Labels on the left half read upside down",
    "Swap the pillow menu for a room upgrade",
    "Small print should read as real, not a demo",
  ];
  const P3 =
    "It's cut off on my laptop. Put the wheel beside the buttons so it fills the screen.";
  const notesType = at("notes", 0) + Math.round(BAR * 1.75);
  const notesSpin = notesType + typing(P2) + Math.round(BAR);
  const againLaptop = at("again", 0) + 12 + typing(P3) + Math.round(BAR);
  const music = interpolate(
    f,
    [CLAUDE_GAME_FRAMES - 70, CLAUDE_GAME_FRAMES],
    [0.52, 0],
    clamp,
  );

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* the track to bar 32, then back to bar 16 (both phrase starts, the same groove), so its breakdown falls
          after the end; a three frame crossfade over the join */}
      <Sequence durationInFrames={bar(32) + 3}>
        <Audio
          src={staticFile("music/mixkit-tech-house-vibes-130.mp3")}
          volume={music * interpolate(f, [bar(32), bar(32) + 3], [1, 0], clamp)}
        />
      </Sequence>
      <Sequence from={bar(32)}>
        <Audio
          src={staticFile("music/mixkit-tech-house-vibes-130.mp3")}
          trimBefore={bar(16)}
          volume={music * interpolate(f, [bar(32), bar(32) + 3], [0, 1], clamp)}
        />
      </Sequence>

      {/* the title */}
      <Title from={at("title", 0)} to={at("title", 1)} />

      {/* 1 set up the project */}
      <Caption
        n="1"
        caps="SET UP THE PROJECT"
        line={"A repo, secrets and\nconnected tools"}
        from={at("setup", 0)}
        to={at("setup", 1)}
      />
      <Stage from={at("setup", 0)} to={at("setup", 1)}>
        <Setup from={at("setup", 0)} />
      </Stage>

      {/* 2 describe it */}
      <Caption
        n="2"
        caps="CONTEXT FIRST"
        line={"Brand, rules and\nguardrails, up front"}
        from={at("describe", 0)}
        to={at("describe", 1)}
      />
      <Stage from={at("describe", 0)} to={at("describe", 1)}>
        <Prompt
          text={P1}
          attach={{ files: CONTEXT, from: at("describe", 0) + 8 }}
          from={at("describe", 0) + 8 + Math.round(BEAT * 5)}
          frames={typing(P1)}
        />
      </Stage>

      {/* 2 Claude builds it */}
      <Caption
        n="3"
        caps="BUILD AND REVIEW"
        line={"Checked against\nthe brief, every time"}
        from={at("build", 0)}
        to={at("build", 1)}
      />
      <Stage from={at("build", 0)} to={at("build", 1)}>
        <Build from={at("build", 0)} />
      </Stage>

      {/* 3 play it: the first version, as it came */}
      <Caption
        n="4"
        caps="TEST IT"
        line={"Play it, break it,\nfind what's wrong"}
        from={at("play", 0)}
        to={at("play", 1)}
      />
      <Stage from={at("play", 0)} to={at("play", 1)}>
        <Sequence from={at("play", 0)} layout="none">
          <Phone>
            <Clip src="explainer/proto.mp4" from={6} />
          </Phone>
        </Sequence>
      </Stage>

      {/* 4 give notes: the note typed, then today's wheel spinning to the jackpot */}
      <Caption
        n="5"
        caps="ITERATE"
        line={"Round after round\nof precise notes"}
        from={at("notes", 0)}
        to={at("notes", 1)}
      />
      <Stage from={at("notes", 0)} to={notesSpin}>
        <Prompt
          text={P2}
          done={{ notes: EARLIER, from: at("notes", 0) + 10 }}
          from={notesType}
          frames={typing(P2)}
        />
      </Stage>
      <Stage from={notesSpin} to={at("notes", 1)}>
        <Sequence from={notesSpin} layout="none">
          <Phone>
            <Clip src="explainer/final.mp4" from={6} />
          </Phone>
        </Sequence>
      </Stage>

      {/* 5 keep going */}
      <Caption
        n="6"
        caps="EVERY SCREEN"
        line={"Phone, laptop,\nbig screen"}
        from={at("again", 0)}
        to={at("again", 1)}
      />
      <Stage from={at("again", 0)} to={againLaptop}>
        <Prompt text={P3} from={at("again", 0) + 12} frames={typing(P3)} />
      </Stage>
      <Stage from={againLaptop} to={at("again", 1)}>
        <Reflow at={againLaptop + Math.round(BAR)} />
      </Stage>

      {/* 7 live data */}
      <Caption
        n="7"
        caps="LIVE DATA"
        line={"Prize stock shared\nacross every stand"}
        from={at("data", 0)}
        to={at("data", 1)}
      />
      <Stage from={at("data", 0)} to={at("data", 1)}>
        <Live from={at("data", 0)} />
      </Stage>

      {/* 8 share it */}
      <Caption
        n="8"
        caps="SHIP IT"
        line={"Committed, tested,\nopens in any browser"}
        from={at("share", 0)}
        to={at("share", 1)}
      />
      <Stage from={at("share", 0)} to={at("share", 1)}>
        <Share from={at("share", 0)} />
      </Stage>

      {/* the same steps, another game */}
      <Caption
        caps="SAME PROCESS, ANOTHER GAME"
        line={"The Grand Tour,\nour road trip game"}
        from={at("tour", 0)}
        to={at("tour", 1)}
      />
      <Stage from={at("tour", 0)} to={at("tour", 1)}>
        <Sequence from={at("tour", 0)} layout="none">
          <Panel title="The Grand Tour" width={760}>
            <div
              style={{
                width: 692,
                height: 684,
                position: "relative",
                margin: "-14px -0px",
                borderRadius: 8,
                overflow: "hidden",
              }}
            >
              <Clip
                src="explainer/grand-tour.mp4"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
          </Panel>
        </Sequence>
      </Stage>

      <Sequence from={at("end", 0)}>
        <End from={0} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ========== The title: gold caps over two cream lines, centred ========== */
const Title: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const caps = useInOut(from, to, 16, 12);
  const l1 = useInOut(from + 8, to, 18, 12);
  const l2 = useInOut(from + 16, to, 18, 12);
  const rise = (o: number) => ({
    opacity: o,
    transform: `translateY(${(1 - o) * 18}px)`,
  });
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: "0.06em",
          color: C.caps,
          marginBottom: 26,
          ...rise(caps),
        }}
      >
        BEHIND THE BUILD
      </div>
      <div
        style={{
          fontFamily: serif,
          fontWeight: 500,
          fontSize: 116,
          lineHeight: 1.05,
          color: C.cream,
        }}
      >
        <div style={rise(l1)}>How I make games</div>
        <div style={{ ...rise(l2), fontStyle: "italic" }}>with Claude Code</div>
      </div>
    </AbsoluteFill>
  );
};
