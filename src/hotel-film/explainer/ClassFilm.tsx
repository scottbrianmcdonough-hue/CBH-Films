import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { CLAUDE_GAME_CUT, ClaudeGame } from "./ClaudeGame";
import { HowWeMadeWheel, WHEEL_MAKING_FRAMES } from "./HowWeMadeWheel";

/* ========== The class film: How to make games, then How we made the Prize Wheel ==========
   The explainer runs to the end of "Ship it" (its Grand Tour and end card are left out: the making-of has both),
   its music fading over two beats; the making-of follows with its music rising over the same two beats.
   voice false: the music alone in both. */
export const CLASS_FILM_FRAMES = CLAUDE_GAME_CUT + WHEEL_MAKING_FRAMES;

export const ClassFilm: React.FC<{ voice?: boolean }> = ({ voice = true }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={CLAUDE_GAME_CUT}>
      <ClaudeGame voice={voice ? "george" : undefined} cut={CLAUDE_GAME_CUT} />
    </Sequence>
    <Sequence from={CLAUDE_GAME_CUT}>
      <HowWeMadeWheel voice={voice} fadeIn />
    </Sequence>
  </AbsoluteFill>
);
