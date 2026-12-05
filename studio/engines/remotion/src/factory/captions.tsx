// Spoken-word captions from the plan (chunks made from words.json by lib/factory.mjs), in the caption slot.
import React from "react";
import { useCurrentFrame } from "remotion";
import { SAFE, SAFE_W, SLOT, clamp01 } from "./safe";
import type { Plan } from "./types";

export const Captions: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame(), c = plan.captions.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const k = clamp01((f - c.from + 1) / (0.12 * plan.fps));
  return (
    <div style={{ position: "absolute", top: SLOT.caption.top, left: SAFE.left + 35, width: SAFE_W - 70, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 70,
      lineHeight: 1.15, color: "#fff", letterSpacing: -1, textShadow: "0 4px 18px rgba(0,0,0,.65), 0 0 2px #000", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{c.text}</div>
  );
};
