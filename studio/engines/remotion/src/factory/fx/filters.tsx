// FILTERS — RGB split / chromatic aberration, ghost-sample motion & zoom blur, glitch slices. They wrap a picture (children) and re-draw it a few
// times; use them only for the frames that need them (transition peaks, hits). Colour looks (LUTs) are applied in the final ffmpeg pass (lib/luts.mjs).
import React from "react";
import { AbsoluteFill } from "remotion";
import { hash } from "./noise";

/** SVG channel filters used by RGBSplit; render once per frame tree */
export const ChannelDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="fx-r"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
    <filter id="fx-g"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
    <filter id="fx-b"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
  </svg>
);
/** RGB split: red left, blue right by `px`; px < 0.3 draws the picture once (no cost). */
export const RGBSplit: React.FC<{ px: number; angle?: number; children: React.ReactNode }> = ({ px, angle = 0, children }) => {
  if (Math.abs(px) < 0.3) return <AbsoluteFill>{children}</AbsoluteFill>;
  const dx = Math.cos(angle) * px, dy = Math.sin(angle) * px;
  const ch = (id: string, x: number, y: number) => <AbsoluteFill style={{ filter: `url(#${id})`, transform: `translate(${x}px, ${y}px)`, mixBlendMode: "screen" }}>{children}</AbsoluteFill>;
  return <AbsoluteFill style={{ background: "#000", isolation: "isolate" }}><ChannelDefs />{ch("fx-r", -dx, -dy)}{ch("fx-g", 0, 0)}{ch("fx-b", dx, dy)}</AbsoluteFill>;
};
/** Directional motion blur by ghost samples along a vector (dx, dy) in px. */
export const MotionBlur: React.FC<{ dx: number; dy?: number; samples?: number; children: React.ReactNode }> = ({ dx, dy = 0, samples = 6, children }) => {
  const len = Math.hypot(dx, dy);
  if (len < 2) return <AbsoluteFill>{children}</AbsoluteFill>;
  const n = Math.max(2, Math.min(samples, Math.ceil(len / 12)));
  return <AbsoluteFill>{Array.from({ length: n }, (_, i) => { const k = i / (n - 1) - 0.5;
    return <AbsoluteFill key={i} style={{ transform: `translate(${dx * k}px, ${dy * k}px)`, opacity: i === 0 ? 1 : 1 / (i + 1) }}>{children}</AbsoluteFill>; })}</AbsoluteFill>;
};
/** Radial zoom blur by scaled ghost samples around the centre; amount = extra scale of the furthest sample (0.08 = 8 %). */
export const ZoomBlur: React.FC<{ amount: number; samples?: number; children: React.ReactNode }> = ({ amount, samples = 6, children }) => {
  if (amount < 0.004) return <AbsoluteFill>{children}</AbsoluteFill>;
  return <AbsoluteFill>{Array.from({ length: samples }, (_, i) => <AbsoluteFill key={i} style={{ transform: `scale(${1 + (amount * i) / (samples - 1)})`, opacity: i === 0 ? 1 : 1 / (i + 1) }}>{children}</AbsoluteFill>)}</AbsoluteFill>;
};
/** Digital tear: horizontal slices of the picture pushed sideways (seeded per frame), with an RGB split. amount 0..1. */
export const GlitchSlices: React.FC<{ amount: number; frame: number; slices?: number; children: React.ReactNode }> = ({ amount, frame, slices = 7, children }) => {
  if (amount < 0.02) return <AbsoluteFill>{children}</AbsoluteFill>;
  const cuts = [0, ...Array.from({ length: slices - 1 }, (_, i) => hash(i, frame) * 100).sort((a, b) => a - b), 100];
  return (
    <RGBSplit px={10 * amount}>
      {cuts.slice(1).map((b, i) => { const a = cuts[i], off = (hash(i, frame + 31) - 0.5) * 160 * amount * (hash(i, frame + 7) > 0.4 ? 1 : 0.1);
        return <AbsoluteFill key={i} style={{ clipPath: `inset(${a}% 0 ${100 - b}% 0)`, transform: `translateX(${off}px)` }}>{children}</AbsoluteFill>; })}
    </RGBSplit>
  );
};
