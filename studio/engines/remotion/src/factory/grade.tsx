// One shared finish over EVERY shot so photos, renders and footage feel like one film (FACTORY.md §3 post order):
// black floor (no pure #000: `lighten` lifts every channel to look.floor) → vignette → grain (seeded by frame, 2–3 %).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Plan } from "./types";

export const Grade: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame(), floor = plan.look.floor || "#120a14", seed = f % 6;
  return (
    <>
      <AbsoluteFill style={{ background: floor, mixBlendMode: "lighten" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.045, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%" viewBox="0 0 270 480" preserveAspectRatio="none">
          <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="270" height="480" filter="url(#g)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};
