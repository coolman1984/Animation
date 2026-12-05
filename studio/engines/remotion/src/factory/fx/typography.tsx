// TYPOGRAPHY — kinetic text styles (CapCut "text templates") driven by word times (words.json) or a local frame.
// Every style takes words [{ w, from, to }] in frames of the current Sequence, or a plain `text` that enters at frame 0.
import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { clamp01, expoOut, noise1 } from "./noise";

export type Word = { w: string; from: number; to: number };
type Base = { words?: Word[]; text?: string; size?: number; color?: string; accent?: string; font?: string; top?: number; align?: "center" | "left"; left?: number; width?: number };
const toWords = (text = "", gap = 4): Word[] => text.split(/\s+/).filter(Boolean).map((w, i) => ({ w, from: i * gap, to: i * gap + 999 }));
const box = (p: Base, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", top: p.top ?? "40%", left: p.left ?? 0, width: p.width ?? "100%", textAlign: p.align ?? "center",
  fontFamily: p.font ?? "Inter", fontWeight: 900, fontSize: p.size ?? 96, lineHeight: 1.05, color: p.color ?? "#fff", letterSpacing: -2, ...extra });

/** Pop & bounce: each word springs from 40 % to 100 % with overshoot as it is spoken. */
export const PopWords: React.FC<Base> = (p) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), ws = p.words ?? toWords(p.text);
  return <div style={box(p, { textShadow: "0 6px 24px rgba(0,0,0,.55)" })}>{ws.map((w, i) => {
    if (f < w.from) return null;
    const s = spring({ frame: f - w.from, fps, config: { damping: 9, stiffness: 180, mass: 0.6 } });
    return <span key={i} style={{ display: "inline-block", margin: "0 .14em", transform: `scale(${0.4 + 0.6 * s}) translateY(${(1 - s) * 30}px)`, color: f < w.to ? p.accent ?? "#ffd23f" : p.color ?? "#fff" }}>{w.w}</span>;
  })}</div>;
};
/** Karaoke sweep: the whole line is shown; a colour fill sweeps through each word while it is spoken, then the word settles back to white
 *  (only the spoken word carries the accent, so the line stays readable on busy or same-coloured pictures). */
export const KaraokeSweep: React.FC<Base> = (p) => {
  const f = useCurrentFrame(), ws = p.words ?? toWords(p.text, 8);
  return <div style={box(p, { textShadow: "0 2px 4px rgba(0,0,0,.9), 0 4px 22px rgba(0,0,0,.75)" })}>{ws.map((w, i) => {
    const k = clamp01((f - w.from) / Math.max(1, Math.min(w.to, w.from + 12) - w.from)) * 100, back = clamp01((f - w.to - 2) / 6);
    const acc = p.accent ?? "#3ee8ff", base = p.color ?? "#fff";
    return <span key={i} style={{ position: "relative", display: "inline-block", margin: "0 .14em" }}>
      <span>{w.w}</span>
      <span style={{ position: "absolute", inset: 0, color: acc, clipPath: `inset(0 ${100 - k}% 0 0)`, opacity: 1 - back, textShadow: "none" }}>{w.w}</span>
    </span>;
  })}</div>;
};
/** Masked slide-up: each line rises from behind an invisible edge (cinematic title). */
export const MaskedSlideUp: React.FC<Base & { lines?: string[]; stagger?: number }> = (p) => {
  const f = useCurrentFrame(), lines = p.lines ?? [p.text ?? ""], st = p.stagger ?? 5;
  return <div style={box(p)}>{lines.map((l, i) => { const k = expoOut(clamp01((f - i * st) / 16));
    return <div key={i} style={{ overflow: "hidden", paddingBottom: ".08em" }}><div style={{ transform: `translateY(${(1 - k) * 110}%)` }}>{l}</div></div>; })}</div>;
};
/** 3D slam: a huge word drops from the camera, overshoots, lands with a 2 px shake. */
export const Slam: React.FC<Base> = (p) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), s = spring({ frame: f, fps, config: { damping: 11, stiffness: 260 } });
  const land = clamp01(1 - (f - 6) / 8), sh = f > 5 ? land * 6 : 0;
  return <div style={{ ...box(p, { fontSize: (p.size ?? 96) * 1.4 }), perspective: 800 }}>
    <div style={{ transform: `translate(${noise1(f, 1) * sh}px, ${noise1(f, 2) * sh}px) scale(${3 - 2 * s}) rotateX(${(1 - s) * 40}deg)`, opacity: clamp01(f / 3), textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>{p.text}</div>
  </div>;
};
/** Neon pulse: glowing outline text whose glow follows a 0..1 driver (bass). */
export const NeonPulse: React.FC<Base & { drive?: number }> = (p) => {
  const c = p.accent ?? "#3ee8ff", d = p.drive ?? 0.5;
  return <div style={box(p, { color: "#fff", textShadow: `0 0 ${6 + 20 * d}px ${c}, 0 0 ${20 + 50 * d}px ${c}, 0 0 ${60 + 90 * d}px ${c}88`, WebkitTextStroke: `2px ${c}` })}>{p.text}</div>;
};
/** AE Typewriter (Text › Animate › Typewriter): characters appear in order, `cps` per second, with a blinking block cursor while typing.
 *  With `words`, each word types itself out over its spoken span (so the text keeps pace with the voice). */
export const Typewriter: React.FC<Base & { cps?: number; cursor?: string }> = (p) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), text = p.text ?? (p.words ?? []).map((w) => w.w).join(" ");
  let shown = 0;
  if (p.words?.length) { let i = 0; for (const w of p.words) { const n = w.w.length + 1, k = clamp01((f - w.from) / Math.max(2, Math.min(w.to - w.from, n * 2))); shown = f >= w.from ? i + Math.round(k * n) : shown; i += n; } }
  else shown = Math.floor((f / fps) * (p.cps ?? 22));
  const done = shown >= text.length, blink = Math.floor(f / 8) % 2 === 0;
  return <div style={box(p, { textShadow: "0 6px 24px rgba(0,0,0,.55)", fontFamily: p.font ?? "Inter" })}>{text.slice(0, shown)}
    <span style={{ display: "inline-block", width: ".5em", marginLeft: ".05em", height: ".9em", verticalAlign: "-.08em", background: p.accent ?? "#fff", opacity: done ? (blink ? 0.9 : 0) : 0.9 }}>{p.cursor ?? ""}</span></div>;
};
/** AE per-character range selector: each character rises 0.5 em, sharpens from a 10 px blur and fades in, offset by `stagger` frames. */
export const Cascade: React.FC<Base & { stagger?: number; dur?: number }> = (p) => {
  const f = useCurrentFrame(), st = p.stagger ?? 1.2, d = p.dur ?? 12, text = p.text ?? (p.words ?? []).map((w) => w.w).join(" ");
  const starts: number[] = []; if (p.words?.length) { for (const w of p.words) { for (let c = 0; c <= w.w.length; c++) starts.push(w.from + c * 0.8); } } else for (let c = 0; c < text.length; c++) starts.push(c * st);
  return <div style={box(p, { textShadow: "0 6px 24px rgba(0,0,0,.55)" })}>{text.split("").map((ch, i) => {
    const k = expoOut(clamp01((f - (starts[i] ?? i * st)) / d));
    return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: k, transform: `translateY(${(1 - k) * 0.5}em)`, filter: k < 0.99 ? `blur(${(1 - k) * 10}px)` : undefined }}>{ch}</span>;
  })}</div>;
};
