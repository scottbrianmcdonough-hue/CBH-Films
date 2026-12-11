// Award season (CBH-166, 2 Dec 2026): a 4:5 LinkedIn still for the members shortlisted for industry awards:
// Coombe Abbey (two shortlistings), Fairlawns and Hythe Imperial. Photos from the CBH media library (Scott, 2 Dec).
// Caps in Lee's style (Open Sans 700, tracking .06em, #c7ab77); names in cream Cormorant; no place lines.
// Four looks (Scott: "give me a few different looks"), one per composition:
//   seal     the hero and two below, the roundel as a seal on the seam (the middle row of tiles was too busy)
//   columns  a header band, then the three hotels as tall columns side by side
//   bands    a header band, then the three hotels as wide full bleed bands, one above the other
//   split    the same bands with the labels beside the photos, not over them
//   list     typographic: "Shortlisted" large, each hotel a round photo beside its award and name
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { sans, serif } from "../hotel-film/theme";

export type AwardLook = "seal" | "columns" | "bands" | "split" | "list";

const A = "campaigns/award-season/";
const GOLD = "#c7ab77";
const CREAM = "#F5EFE3";
const CHARCOAL = "#282825";
const W = 1080;
const H = 1350;
const M = 24; // outer margin
const G = 16; // gutter

// ---------- the three hotels ----------

type Hotel = { src: string; pos: string; zoom: number; awards: string[]; name: string[] };

const COOMBE: Hotel = {
  src: "coombe-house.jpg",
  pos: "50% 30%",
  zoom: 1,
  awards: ["Collaboration of the Year", "Large Hotel of the Year"], // beam's own name for the award
  name: ["Coombe Abbey Hotel"],
};
// the hotel itself (Scott: "a pic of the hotel not a guy"): the exterior at dusk, the only exterior in the library
// set; Hythe's daylight aerial means only one dusk shot now
const FAIRLAWNS: Hotel = {
  src: "fairlawns-exterior-dusk.jpg",
  pos: "74% 100%",
  zoom: 1.45,
  awards: ["Large Hotel", "of the Year"],
  name: ["Fairlawns", "Hotel & Spa"],
};
// the hotel on the seafront from the air, by day (the ballroom at dusk is in the folder)
const HYTHE: Hotel = {
  src: "hythe-aerial.jpg",
  pos: "50% 60%",
  zoom: 1,
  awards: ["Business Events", "Venue of the Year"],
  name: ["Hythe Imperial", "Hotel, Golf & Spa"],
};

// ---------- type ----------

const Caps: React.FC<{ children: React.ReactNode; size?: number; shadow?: boolean }> = ({
  children,
  size = 28,
  shadow = true,
}) => (
  <div
    style={{
      fontFamily: sans,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: "0.06em",
      lineHeight: 1.3,
      color: GOLD,
      textTransform: "uppercase",
      textShadow: shadow ? "0 1px 8px rgba(0,0,0,.45)" : undefined,
    }}
  >
    {children}
  </div>
);

const Name: React.FC<{ lines: string[]; size: number }> = ({ lines, size }) => (
  <div
    style={{
      fontFamily: serif,
      fontWeight: 500,
      fontSize: size,
      lineHeight: 1.04,
      color: CREAM,
      marginTop: 12,
      textShadow: "0 1px 10px rgba(0,0,0,.4)",
    }}
  >
    {lines.map((l) => (
      <div key={l}>{l}</div>
    ))}
  </div>
);

const Photo: React.FC<{ hotel: Hotel; pos?: string; zoom?: number }> = ({ hotel, pos, zoom }) => (
  <Img
    src={staticFile(A + hotel.src)}
    style={{
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: pos ?? hotel.pos,
      transform: `scale(${zoom ?? hotel.zoom})`,
      transformOrigin: pos ?? hotel.pos,
    }}
  />
);

// ---------- a labelled photo panel ----------

const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  hotel: Hotel;
  pos?: string;
  zoom?: number;
  capsSize?: number;
  nameSize?: number;
  side?: boolean; // the label at the left over a sideways shade, not at the bottom
  awards?: string[];
  name?: string[];
}> = ({ x, y, w, h, hotel, pos, zoom, capsSize = 28, nameSize = 52, side = false, awards, name }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 6, overflow: "hidden" }}>
    <Photo hotel={hotel} pos={pos} zoom={zoom} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: side
          ? "linear-gradient(to right, rgba(0,0,0,.86) 0%, rgba(0,0,0,.6) 38%, rgba(0,0,0,0) 72%)"
          : "linear-gradient(to bottom, rgba(0,0,0,0) 28%, rgba(0,0,0,.5) 55%, rgba(0,0,0,.88) 100%)",
      }}
    />
    <div
      style={
        side
          ? { position: "absolute", left: 40, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }
          : { position: "absolute", left: 32, right: 28, bottom: 32 }
      }
    >
      {(awards ?? hotel.awards).map((a) => (
        <Caps key={a} size={capsSize}>
          {a}
        </Caps>
      ))}
      <Name lines={name ?? hotel.name} size={nameSize} />
    </div>
  </div>
);

// ---------- the header: CB, INDUSTRY AWARDS, Shortlisted ----------

const Roundel: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <div
    style={{
      position: "absolute",
      left: cx - r,
      top: cy - r,
      width: 2 * r,
      height: 2 * r,
      borderRadius: "50%",
      background: CHARCOAL,
      boxShadow: `0 0 0 6px ${CHARCOAL}, 0 10px 40px rgba(0,0,0,.5)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <div style={{ position: "absolute", inset: 12, borderRadius: "50%", border: `2px solid ${GOLD}` }} />
    <div style={{ textAlign: "center", marginTop: -6 }}>
      <Img src={staticFile("brand/cb-watermark.png")} style={{ width: 62, opacity: 0.95 }} />
      <div style={{ marginTop: 18 }}>
        <Caps size={21}>Industry awards</Caps>
      </div>
      <div style={{ fontFamily: serif, fontStyle: "italic", fontWeight: 500, fontSize: 54, lineHeight: 1, color: CREAM, marginTop: 10 }}>
        Shortlisted
      </div>
    </div>
  </div>
);

const Header: React.FC<{ top: number; size?: number }> = ({ top, size = 112 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}>
    <Caps size={31} shadow={false}>
      Industry awards
    </Caps>
    <div style={{ fontFamily: serif, fontStyle: "italic", fontWeight: 500, fontSize: size, lineHeight: 1, color: CREAM, marginTop: 14 }}>
      Shortlisted
    </div>
  </div>
);

// the white CB in the corner, as on the reels' end cards
const CornerCB: React.FC = () => (
  <Img src={staticFile("brand/cb-watermark.png")} style={{ position: "absolute", right: 48, top: 44, width: 54, opacity: 0.9 }} />
);

// ---------- the four looks ----------

const Seal: React.FC = () => {
  const topH = 660;
  const botY = M + topH + G;
  const botH = H - M - botY;
  const half = (W - 2 * M - G) / 2;
  const r = 150;
  return (
    <>
      <Panel x={M} y={M} w={W - 2 * M} h={topH} hotel={COOMBE} nameSize={66} />
      <Panel x={M} y={botY} w={half} h={botH} hotel={FAIRLAWNS} />
      <Panel x={M + half + G} y={botY} w={half} h={botH} hotel={HYTHE} />
      <Roundel cx={W - M - r - 44} cy={M + topH + G / 2} r={r} />
    </>
  );
};

const Columns: React.FC = () => {
  const top = 300;
  const colW = (W - 2 * M - 2 * G) / 3;
  const colH = H - M - top;
  const cols: [Hotel, string, number, string[]?, string[]?][] = [
    [COOMBE, "47% 50%", 1, ["Collaboration", "of the Year", "Large Hotel", "of the Year"]],
    [FAIRLAWNS, "80% 100%", 1.25],
    [HYTHE, "50% 100%", 1.15, ["Business", "Events Venue", "of the Year"], ["Hythe Imperial", "Hotel, Golf", "& Spa"]],
  ];
  return (
    <>
      <CornerCB />
      <Header top={92} size={104} />
      {cols.map(([hotel, pos, zoom, awards, name], i) => (
        <Panel
          key={hotel.src}
          x={M + i * (colW + G)}
          y={top}
          w={colW}
          h={colH}
          hotel={hotel}
          pos={pos}
          zoom={zoom}
          awards={awards}
          name={name}
          capsSize={22}
          nameSize={hotel === COOMBE ? 44 : 42}
        />
      ))}
    </>
  );
};

// full bleed bands (Scott: full bleed "looks more premium"): each photo fills its band, the label tucked into the
// bottom left corner over a soft corner shade, the crops set so each building sits clear of it
const Bands: React.FC = () => {
  const top = 262; // a shorter header than the other looks, so the bands get taller
  const bandH = (H - M - top - 2 * G) / 3;
  const bands: [Hotel, string, number, string[]][] = [
    [COOMBE, "50% 30%", 1, ["Coombe Abbey Hotel"]], // the house up top, the knot garden under the label
    // light to dark down the page (Scott): Fairlawns at dusk sits at the bottom
    [HYTHE, "50% 64%", 1, ["Hythe Imperial Hotel,", "Golf & Spa"]], // the sea and the hotel, the car park cropped out (Scott)
    [FAIRLAWNS, "68% 74%", 1, ["Fairlawns Hotel & Spa"]], // the lit entrance up top, the driveway under the label
  ];
  return (
    <>
      <CornerCB />
      <Header top={66} size={100} />
      {bands.map(([hotel, pos, zoom, name], i) => (
        <div
          key={hotel.src}
          style={{
            position: "absolute",
            left: M,
            top: top + i * (bandH + G),
            width: W - 2 * M,
            height: bandH,
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <Photo hotel={hotel} pos={pos} zoom={zoom} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                // a dark fade along the bottom so the caps read over hedges, windows and cars (Scott), plus the corner
                "linear-gradient(to bottom, rgba(0,0,0,0) 38%, rgba(0,0,0,.55) 68%, rgba(0,0,0,.88) 100%), " +
                "radial-gradient(ellipse 60% 100% at 0% 100%, rgba(0,0,0,.5) 0%, rgba(0,0,0,0) 75%)",
            }}
          />
          <div style={{ position: "absolute", left: 30, bottom: 26 }}>
            {(hotel === COOMBE ? hotel.awards : [hotel.awards.join(" ")]).map((a) => (
              <Caps key={a} size={22}>
                {a}
              </Caps>
            ))}
            <Name lines={name} size={40} />
          </div>
        </div>
      ))}
    </>
  );
};

// the labels sit beside the photos, not over them (Scott: the shade and labels "just cover the hotel"), so each
// hotel shows whole: the award and name on the page at the left, the photo to the right
const Split: React.FC = () => {
  const top = 290;
  const bandH = (H - M - top - 2 * G) / 3;
  const textW = 430;
  const photoX = M + textW;
  const photoW = W - M - photoX;
  const bands: [Hotel, string, number][] = [
    [COOMBE, "52% 18%", 1.3],
    // light to dark down the page (Scott): Fairlawns at dusk sits at the bottom
    [HYTHE, "50% 30%", 1.3],
    [FAIRLAWNS, "72% 62%", 1.15],
  ];
  return (
    <>
      <CornerCB />
      <Header top={84} size={104} />
      {bands.map(([hotel, pos, zoom], i) => {
        const y = top + i * (bandH + G);
        return (
          <React.Fragment key={hotel.src}>
            <div
              style={{
                position: "absolute",
                left: M + 26,
                width: textW - 52,
                top: y,
                height: bandH,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              {hotel.awards.map((a) => (
                <Caps key={a} size={25} shadow={false}>
                  {a}
                </Caps>
              ))}
              <Name lines={hotel.name} size={46} />
            </div>
            <div style={{ position: "absolute", left: photoX, top: y, width: photoW, height: bandH, borderRadius: 6, overflow: "hidden" }}>
              <Photo hotel={hotel} pos={pos} zoom={zoom} />
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const List: React.FC = () => {
  const d = 236; // photo circle
  const rows: [Hotel, string, number][] = [
    [COOMBE, "46% 40%", 1.25],
    [FAIRLAWNS, "74% 60%", 1.6],
    [HYTHE, "52% 66%", 1.5],
  ];
  return (
    <>
      <CornerCB />
      <Header top={110} size={124} />
      <div style={{ position: "absolute", left: 96, right: 72, top: 400, display: "flex", flexDirection: "column", gap: 56 }}>
        {rows.map(([hotel, pos, zoom]) => (
          <div key={hotel.src} style={{ display: "flex", alignItems: "center", gap: 52 }}>
            <div
              style={{
                width: d,
                height: d,
                flex: "none",
                borderRadius: "50%",
                overflow: "hidden",
                boxShadow: `0 0 0 3px ${CHARCOAL}, 0 0 0 5px ${GOLD}`,
              }}
            >
              <Photo hotel={hotel} pos={pos} zoom={zoom} />
            </div>
            <div>
              {hotel.awards.length > 2 || hotel === COOMBE
                ? hotel.awards.map((a) => (
                    <Caps key={a} size={26} shadow={false}>
                      {a}
                    </Caps>
                  ))
                : <Caps size={26} shadow={false}>{hotel.awards.join(" ")}</Caps>}
              <Name lines={[hotel.name.join(" ")]} size={hotel === HYTHE ? 46 : 50} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export const AwardSeason: React.FC<{ look?: AwardLook }> = ({ look = "seal" }) => (
  <AbsoluteFill style={{ backgroundColor: CHARCOAL }}>
    {look === "seal" ? <Seal /> : look === "columns" ? <Columns /> : look === "bands" ? <Bands /> : look === "split" ? <Split /> : <List />}
  </AbsoluteFill>
);

export const AWARD_LOOKS: AwardLook[] = ["seal", "columns", "bands", "split", "list"];
