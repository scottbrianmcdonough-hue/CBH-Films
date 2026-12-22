import React from "react";
import {
  AbsoluteFill,
  Composition,
  Folder,
  Img,
  Still,
  staticFile,
} from "remotion";
import {
  calm,
  c,
  Card,
  FPS,
  H,
  Lines,
  M,
  mix,
  ramp,
  Rule,
  Search,
  serif,
  Source,
  useF,
  W,
} from "./kit";

const LONG = ["dog friendly hotel near the sea ", "with a good restaurant"];
const LONG_N = LONG.join("").length;

// ---------- Post 1: the search, and an empty third place ----------
const Row: React.FC<{
  top: number;
  p: number;
  empty?: boolean;
  pulse?: number;
}> = ({ top, p, empty = false, pulse = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: M,
      top,
      width: W - 2 * M,
      height: 144,
      boxSizing: "border-box",
      borderRadius: 26,
      opacity: p,
      transform: `translateX(${(1 - p) * 150}px)`,
      background: empty ? "rgba(255,255,255,0.45)" : c.white,
      border: empty
        ? `${mix(3, 6, pulse)}px solid rgba(24,43,60,${mix(0.34, 1, pulse)})`
        : `2px solid ${c.pale}`,
      boxShadow: empty
        ? `0 0 0 ${pulse * 14}px rgba(24,43,60,${0.09 * pulse})`
        : "0 10px 28px rgba(24,43,60,0.08)",
      display: "flex",
      alignItems: "center",
      padding: 24,
      gap: 30,
    }}
  >
    {empty ? null : (
      <>
        <div
          style={{
            width: 126,
            height: 94,
            borderRadius: 16,
            background: c.pale,
          }}
        />
        <div>
          <div
            style={{
              width: 430,
              height: 30,
              borderRadius: 8,
              background: c.bar,
            }}
          />
          <div
            style={{
              width: 610,
              height: 18,
              borderRadius: 6,
              background: c.pale,
              marginTop: 20,
            }}
          />
          <div
            style={{
              width: 510,
              height: 18,
              borderRadius: 6,
              background: c.pale,
              marginTop: 12,
            }}
          />
        </div>
      </>
    )}
  </div>
);

const Post1: React.FC = () => {
  const f = useF();
  const typed = Math.min(LONG_N, 18 + Math.max(0, f - 14) * 0.52);
  const up = ramp(f, 92, 30, calm);
  const pulse = Math.sin(Math.PI * ramp(f, 172, 44, calm));
  return (
    <Card>
      <div style={{ position: "absolute", left: M, top: mix(560, 214, up) }}>
        <Search lines={LONG} typed={typed} caret={f < 104} />
      </div>
      <Row top={458} p={ramp(f, 116, 24)} />
      <Row top={620} p={ramp(f, 130, 24)} />
      <Row top={782} p={ramp(f, 144, 24)} empty pulse={pulse} />
      <Lines
        lines={["Is your hotel", "in the answer?"]}
        family={serif}
        weight={600}
        size={108}
        lh={0.96}
        top={974}
        p={ramp(f, 206, 22)}
      />
      <Lines
        lines={["How Guests Will Find Irish Hotels in 2027"]}
        size={36}
        weight={500}
        top={1236}
        color={c.soft}
      />
    </Card>
  );
};

// ---------- Post 2: the count ----------
const Post2: React.FC = () => {
  const f = useF();
  const n = Math.max(1, Math.round(16 * ramp(f, 26, 62, calm)));
  const ghost = 1 - ramp(f, 14, 10, calm);
  const shown = ramp(f, 24, 8, calm);
  const num: React.CSSProperties = {
    position: "absolute",
    top: 176,
    fontFamily: serif,
    fontWeight: 600,
    fontSize: 520,
    lineHeight: 1,
    whiteSpace: "pre",
  };
  // The % never moves: the digits sit right aligned in their own space beside it.
  const digits: React.CSSProperties = {
    ...num,
    left: M - 24,
    width: 440,
    textAlign: "right",
    letterSpacing: -8,
  };
  return (
    <Card>
      <div style={{ ...digits, opacity: ghost }}>16</div>
      <div style={{ ...digits, opacity: shown }}>{n}</div>
      <div style={{ ...num, left: M + 412 }}>%</div>
      <Rule top={672} width={712} p={ramp(f, 74, 34, calm)} />
      <Lines
        lines={[
          "of potential overseas visitors",
          "now use AI as a main way",
          "to plan trips",
        ]}
        size={59}
        weight={500}
        top={730}
        lh={1.3}
      />
      <Lines
        lines={["Almost double a year ago"]}
        family={serif}
        weight={600}
        size={92}
        top={1030}
        lh={1.1}
        p={ramp(f, 118, 22)}
      />
      <Source text="Source: Tourism Ireland with RED C, July 2026" />
    </Card>
  );
};

// ---------- Post 4: the short search, then the long one ----------
const Post4: React.FC = () => {
  const f = useF();
  const t1 = Math.min(12, 5 + Math.max(0, f - 12) * 0.34);
  // The number slides clear of the search bar first, then up beside it.
  const over = ramp(f, 104, 24, calm);
  const up = ramp(f, 122, 24, calm);
  const t2 = Math.max(0, f - 156) * 0.74;
  const b = ramp(f, 146, 20);
  const label = ["of Google searches this length", "brought up an AI summary"];
  const big: React.CSSProperties = {
    position: "absolute",
    fontFamily: serif,
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: -5,
    whiteSpace: "pre",
  };
  return (
    <Card>
      <Lines
        lines={["One or two words"]}
        family={serif}
        weight={600}
        size={mix(104, 60, up)}
        lh={1.1}
        top={mix(300, 208, up)}
      />
      <div
        style={{
          position: "absolute",
          left: M,
          top: mix(446, 286, up),
          transformOrigin: "0 0",
          transform: `scale(${mix(1, 0.74, over)})`,
        }}
      >
        <Search
          lines={["hotel galway"]}
          typed={t1}
          caret={f < 96}
          width={mix(W - 2 * M, 720, over)}
        />
      </div>
      <div
        style={{
          ...big,
          left: mix(M - 10, 700, over),
          top: mix(620, 206, up),
          fontSize: 360,
          transformOrigin: "0 0",
          transform: `scale(${mix(1, 0.54, over)})`,
          opacity: ramp(f, 46, 18),
        }}
      >
        8%
      </div>
      <Lines
        lines={label}
        size={50}
        weight={500}
        top={1000}
        p={ramp(f, 54, 18) * (1 - ramp(f, 96, 10))}
        rise={0}
      />
      <Lines
        lines={["Ten words or more"]}
        family={serif}
        weight={600}
        size={60}
        lh={1.1}
        top={434}
        p={b}
      />
      <div style={{ position: "absolute", left: M, top: 512, opacity: b }}>
        <Search lines={LONG} typed={t2} size={50} caret={f >= 150 && f < 236} />
      </div>
      <div
        style={{
          ...big,
          left: M - 10,
          top: 742,
          fontSize: 320,
          opacity: ramp(f, 232, 18),
        }}
      >
        53%
      </div>
      <Rule top={1034} width={450} p={ramp(f, 240, 24, calm)} />
      <Lines
        lines={label}
        size={44}
        weight={500}
        top={1066}
        lh={1.28}
        p={ramp(f, 240, 18)}
        rise={0}
      />
      <Source text="Source: Pew Research Center, US study, July 2025" />
    </Card>
  );
};

// ---------- Post 5: the bars, to scale from zero ----------
const PX = 700 / 37.5;
const BARS = [
  { label: "Booking platforms", v: 37.5, color: c.navy, s: -20 },
  { label: "Hotels", v: 29.6, color: c.lime, s: 42 },
  { label: "AI companies", v: 13, color: c.navy, s: 92 },
];
const Post5: React.FC = () => {
  const f = useF();
  return (
    <Card>
      <Lines
        lines={["Who travellers trust", "with their personal data"]}
        family={serif}
        weight={600}
        size={94}
        lh={1}
        top={206}
      />
      {BARS.map((b, i) => {
        const top = 432 + i * 180;
        return (
          <React.Fragment key={b.label}>
            <Lines lines={[b.label]} size={44} weight={600} top={top} />
            <div
              style={{
                position: "absolute",
                left: M,
                top: top + 66,
                width: b.v * PX * ramp(f, b.s, 44, calm),
                height: 82,
                background: b.color,
              }}
            />
            <Lines
              lines={[`${b.v}%`]}
              family={serif}
              weight={600}
              size={92}
              lh={1}
              top={top + 58}
              left={M + b.v * PX + 24}
              p={ramp(f, b.s + 38, 16)}
              rise={0}
            />
          </React.Fragment>
        );
      })}
      <Lines
        lines={["More than twice as many", "trust hotels as AI companies"]}
        family={serif}
        weight={600}
        size={76}
        lh={1.02}
        top={1010}
        p={ramp(f, 164, 22)}
      />
      <Source text="Source: SiteMinder, Changing Traveller Report 2027" />
    </Card>
  );
};

// ---------- Post 6: five GN hotels, five lines ----------
// x, y: the middle of the crop in the photo; z: how close.
const SHOTS = [
  { file: "temple-gate", lines: ["Digital marketing"], x: 0.56, y: 0.5, z: 1 },
  { file: "ballykisteen", lines: ["Hotel websites"], x: 0.52, y: 0.5, z: 1 },
  { file: "gold-coast", lines: ["Booking sites"], x: 0.62, y: 0.5, z: 1 },
  {
    file: "newtown-park",
    lines: ["Pricing with Revanista"],
    x: 0.68,
    y: 0.5,
    z: 1,
  },
  {
    file: "shannon-springs",
    lines: ["A contact centre", "that answers"],
    x: 0.6,
    y: 0.56,
    z: 1.2,
  },
];
const EACH = 47;
const PH = 800;
const PT = 236;
const Post6: React.FC = () => {
  const f = useF();
  const endAt = EACH * SHOTS.length;
  const end = ramp(f, endAt, 20, calm);
  return (
    <Card logo={1 - ramp(f, endAt, 12, calm)}>
      <div
        style={{
          position: "absolute",
          top: PT,
          left: 0,
          width: W,
          height: PH,
          overflow: "hidden",
          opacity: 1 - end,
        }}
      >
        {SHOTS.map((s, i) => {
          const from = i * EACH;
          if (f < from || f > from + EACH + 26) return null;
          const inP = i === 0 ? 1 : ramp(f, from, 22, calm);
          const outP =
            i < SHOTS.length - 1 ? ramp(f, from + EACH, 22, calm) : 0;
          const scale = (PH / 900) * s.z * (1.02 + 0.045 * ((f - from) / 76));
          const w = 1600 * scale;
          const h = 900 * scale;
          const x = Math.min(0, Math.max(W - w, W / 2 - s.x * w));
          const y = Math.min(0, Math.max(PH - h, PH / 2 - s.y * h));
          return (
            <div
              key={s.file}
              style={{
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                transform: `translateX(${(1 - inP) * W - outP * W * 0.28}px)`,
              }}
            >
              <Img
                src={staticFile(`campaigns/gn-key/hotels/${s.file}.jpg`)}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 1600,
                  height: 900,
                  transformOrigin: "0 0",
                  transform: `translate(${x}px, ${y}px) scale(${scale})`,
                }}
              />
            </div>
          );
        })}
      </div>
      {SHOTS.map((s, i) => {
        const from = i * EACH;
        const a = i === 0 ? 1 : ramp(f, from + 8, 14);
        const z = ramp(f, from + EACH - 2, 9, calm);
        return a * (1 - z) > 0 ? (
          <Lines
            key={s.file}
            lines={s.lines}
            family={serif}
            weight={600}
            size={106}
            lh={1}
            top={1078}
            p={a * (1 - z)}
            rise={0}
          />
        ) : null;
      })}
      <AbsoluteFill
        style={{ alignItems: "center", opacity: ramp(f, endAt + 12, 20) }}
      >
        <Img
          src={staticFile("brand/gn/gnh-logo-color.svg")}
          style={{ position: "absolute", top: 330, width: 520 }}
        />
        <div
          style={{
            position: "absolute",
            top: 850,
            textAlign: "center",
            fontFamily: serif,
            fontWeight: 600,
            fontSize: 118,
            lineHeight: 1,
            whiteSpace: "pre",
          }}
        >
          {"The work behind\nthe welcome"}
        </div>
      </AbsoluteFill>
    </Card>
  );
};

// ---------- Post 3: the carousel, a chat ----------
const Bubble: React.FC<{
  lines: string[];
  top: number;
  side: "left" | "right";
  size?: number;
  tone?: "navy" | "white";
}> = ({ lines, top, side, size = 100, tone = "navy" }) => (
  <div
    style={{
      position: "absolute",
      top,
      [side]: M,
      background: tone === "navy" ? c.navy : c.white,
      color: tone === "navy" ? c.white : c.navy,
      border: tone === "navy" ? "none" : `2px solid ${c.line}`,
      boxShadow: "0 18px 46px rgba(24,43,60,0.13)",
      borderRadius: 56,
      borderBottomRightRadius: side === "right" ? 10 : 56,
      borderBottomLeftRadius: side === "left" ? 10 : 56,
      padding: "56px 62px 66px",
      fontFamily: serif,
      fontWeight: 600,
      fontSize: size,
      lineHeight: 1.05,
      whiteSpace: "pre",
    }}
  >
    {lines.join("\n")}
  </div>
);
// The answer, still to be read: plain bars, no words.
const Reply: React.FC<{ top: number; widths: number[] }> = ({
  top,
  widths,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: M,
      background: c.white,
      border: `2px solid ${c.pale}`,
      borderRadius: 48,
      borderBottomLeftRadius: 10,
      padding: "46px 52px",
      boxShadow: "0 12px 34px rgba(24,43,60,0.08)",
    }}
  >
    {widths.map((w, i) => (
      <div
        key={i}
        style={{
          width: w,
          height: 26,
          borderRadius: 8,
          background: i ? c.pale : c.bar,
          marginTop: i ? 26 : 0,
        }}
      />
    ))}
  </div>
);
const Slide: React.FC<{ n: number }> = ({ n }) => (
  <Card>
    {n === 1 ? (
      <Bubble
        top={390}
        side="left"
        tone="white"
        size={116}
        lines={["What is AI", "telling guests", "about your hotel?"]}
      />
    ) : null}
    {n === 2 ? (
      <>
        <Bubble
          top={300}
          side="right"
          size={106}
          lines={[
            "“Where should I",
            "stay for a weekend",
            "near [your town]?”",
          ]}
        />
        <Reply top={890} widths={[470, 560, 400]} />
      </>
    ) : null}
    {n === 3 ? (
      <>
        <Bubble
          top={300}
          side="right"
          size={106}
          lines={[
            "“Is [your hotel]",
            "dog friendly, and",
            "is there parking?”",
          ]}
        />
        <Reply top={890} widths={[390, 540, 480]} />
      </>
    ) : null}
    {n === 4 ? (
      <>
        <Bubble
          top={300}
          side="right"
          size={106}
          lines={["“What is", "[your hotel]", "best known for?”"]}
        />
        <Reply top={890} widths={[520, 430, 560]} />
      </>
    ) : null}
    {n === 5 ? (
      <>
        <Bubble
          top={270}
          side="right"
          size={104}
          lines={["Something missing", "or out of date?"]}
        />
        <Bubble
          top={740}
          side="left"
          tone="white"
          size={104}
          lines={["Your own website", "is a good place", "to start."]}
        />
      </>
    ) : null}
  </Card>
);

export const GN_JAN = { FPS, W, H };
export const GNJanuary: React.FC = () => (
  <Folder name="GN-January-2027">
    {(
      [
        ["gn-jan-1-search", Post1, 330],
        ["gn-jan-2-visitors", Post2, 250],
        ["gn-jan-4-longer-search", Post4, 360],
        ["gn-jan-5-trust", Post5, 285],
        ["gn-jan-6-welcome", Post6, 360],
      ] as const
    ).map(([id, comp, d]) => (
      <Composition
        key={id}
        id={id}
        component={comp}
        durationInFrames={d}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
    {[1, 2, 3, 4, 5].map((n) => (
      <Still
        key={n}
        id={`gn-jan-3-slide-${n}`}
        component={Slide}
        defaultProps={{ n }}
        width={W}
        height={H}
      />
    ))}
  </Folder>
);
