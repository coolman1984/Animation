// Spoken-word captions from the plan (chunks made from words.json by lib/factory.mjs), in the caption slot.
// Style (factory.captions.style, presets.json "typography"): plain (fade-up) · pop (CapCut bounce) · karaoke (colour sweep) · slide_up (masked rise) · slam (drop-in) · neon (glow on the bass) · typewriter / cascade (After Effects text animators).
import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { SAFE, SAFE_W, SLOT, clamp01 } from "./safe";
import { Cascade, KaraokeSweep, MaskedSlideUp, NeonPulse, PopWords, Slam, Typewriter } from "./fx/typography";
import { FxMap, bassAt } from "./fx/rhythm";
import type { Plan } from "./types";

export const Captions: React.FC<{ plan: Plan; map?: FxMap | null }> = ({ plan, map = null }) => {
  const f = useCurrentFrame(), c = plan.captions.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const style = plan.captionStyle || "plain", place = { top: SLOT.caption.top, left: SAFE.left + 35, width: SAFE_W - 70, size: 70 };
  if (style !== "plain") {
    const words = (c.words || []).map((w) => ({ w: w.w, from: w.from - c.from, to: w.to - c.from }));
    return <Sequence from={c.from} durationInFrames={c.to - c.from} layout="none">
      {style === "pop" ? <PopWords words={words} accent={plan.look.accent} {...place} /> : style === "karaoke" ? <KaraokeSweep words={words} accent={plan.look.accent} {...place} />
        : style === "slide_up" ? <MaskedSlideUp text={c.text} {...place} /> : style === "slam" ? <Slam text={c.text} {...place} size={60} />
        : style === "typewriter" ? <Typewriter words={words} accent={plan.look.accent} {...place} /> : style === "cascade" ? <Cascade words={words} {...place} />
        : style === "neon" ? <NeonPulse text={c.text} accent={plan.look.accent} drive={bassAt(map, f)} {...place} /> : null}
    </Sequence>;
  }
  const k = clamp01((f - c.from + 1) / (0.12 * plan.fps));
  return (
    <div style={{ position: "absolute", top: SLOT.caption.top, left: SAFE.left + 35, width: SAFE_W - 70, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 70,
      lineHeight: 1.15, color: "#fff", letterSpacing: -1, textShadow: "0 4px 18px rgba(0,0,0,.65), 0 0 2px #000", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{c.text}</div>
  );
};
