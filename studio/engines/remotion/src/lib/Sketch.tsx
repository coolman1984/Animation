// Hand-drawn look for charts, maps and diagrams (owner's guide §5: "SVG + Rough.js"). Rough.js 4.6.6 by Preet Shihn, MIT.
// Deterministic for Remotion: every shape has a fixed seed, so frame N always draws the same strokes (no boil unless you ask for it).
// Draw-on: each stroke path gets pathLength=1 and a dash offset from `progress` (0 → nothing, 1 → fully drawn); fills fade in after the outline.
import React, { useMemo } from "react";
import rough from "roughjs/bundled/rough.esm.js";
import type { Options } from "roughjs/bin/core";

const gen = rough.generator();
export type Shape =
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number }
  | { kind: "circle"; x: number; y: number; d: number }
  | { kind: "ellipse"; x: number; y: number; w: number; h: number }
  | { kind: "polygon"; points: [number, number][] }
  | { kind: "path"; d: string }
  | { kind: "arrow"; x1: number; y1: number; x2: number; y2: number; head?: number };

const drawable = (s: Shape, o: Options) => {
  switch (s.kind) {
    case "line": return [gen.line(s.x1, s.y1, s.x2, s.y2, o)];
    case "rect": return [gen.rectangle(s.x, s.y, s.w, s.h, o)];
    case "circle": return [gen.circle(s.x, s.y, s.d, o)];
    case "ellipse": return [gen.ellipse(s.x, s.y, s.w, s.h, o)];
    case "polygon": return [gen.polygon(s.points, o)];
    case "path": return [gen.path(s.d, o)];
    case "arrow": {
      const h = s.head ?? 28, a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1), w = 0.45;
      return [gen.line(s.x1, s.y1, s.x2, s.y2, o), gen.linearPath([[s.x2 - h * Math.cos(a - w), s.y2 - h * Math.sin(a - w)], [s.x2, s.y2], [s.x2 - h * Math.cos(a + w), s.y2 - h * Math.sin(a + w)]], o)];
    }
  }
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** One hand-drawn shape. progress 0..1 draws it on; boil > 0 re-seeds every `boil` frames (stop-motion wobble) using `frame`. */
export const Sketch: React.FC<{ shape: Shape; progress?: number; seed?: number; stroke?: string; strokeWidth?: number; fill?: string;
  fillStyle?: Options["fillStyle"]; roughness?: number; bowing?: number; hachureGap?: number; boil?: number; frame?: number }> =
  ({ shape, progress = 1, seed = 1, stroke = "#1d1b2e", strokeWidth = 4, fill, fillStyle = "hachure", roughness = 1.4, bowing = 1, hachureGap = 10, boil = 0, frame = 0 }) => {
    const s = boil > 0 ? seed + Math.floor(frame / boil) : seed;
    const paths = useMemo(() => drawable(shape, { seed: s, stroke, strokeWidth, fill, fillStyle, roughness, bowing, hachureGap, fillWeight: strokeWidth * 0.6 })
      .flatMap((d) => gen.toPaths(d)), [JSON.stringify(shape), s, stroke, strokeWidth, fill, fillStyle, roughness, bowing, hachureGap]);
    const line = clamp(progress / 0.7), fillK = clamp((progress - 0.55) / 0.45);
    return <g>{paths.map((p, i) => {
      const isFill = p.fill && p.fill !== "none";
      return <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill || "none"} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
        strokeDasharray={isFill ? undefined : 1} strokeDashoffset={isFill ? undefined : 1 - line} opacity={isFill ? fillK : line > 0 ? 1 : 0} />;
    })}</g>;
  };

/** Hand-drawn bar chart: bars draw one after another over `progress`; values are labelled exactly as given (never rounded here). */
export const SketchBars: React.FC<{ x: number; y: number; w: number; h: number; data: { label: string; value: number; color?: string }[]; max?: number;
  progress: number; font?: string; ink?: string; unit?: string }> = ({ x, y, w, h, data, max, progress, font = "Inter", ink = "#1d1b2e", unit = "" }) => {
  const m = max ?? Math.max(...data.map((d) => d.value)), gap = w / data.length, bw = gap * 0.56;
  const axis = clamp(progress / 0.25);
  return <g>
    <Sketch shape={{ kind: "line", x1: x, y1: y + h, x2: x + w, y2: y + h }} progress={axis} seed={91} stroke={ink} />
    {data.map((d, i) => {
      const k = clamp((progress - 0.2 - i * (0.6 / data.length)) / (0.6 / data.length + 0.15)), bh = (h * d.value) / m, bx = x + i * gap + (gap - bw) / 2;
      return <g key={d.label}>
        <Sketch shape={{ kind: "rect", x: bx, y: y + h - bh, w: bw, h: bh }} progress={k} seed={10 + i} stroke={ink} fill={d.color ?? "#e4572e"} />
        <text x={bx + bw / 2} y={y + h + 52} textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={36} fill={ink} opacity={clamp(k * 2)}>{d.label}</text>
        <text x={bx + bw / 2} y={y + h - bh - 22} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={44} fill={ink} opacity={clamp((k - 0.6) / 0.4)}>{d.value}{unit}</text>
      </g>;
    })}
  </g>;
};
