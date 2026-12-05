// AFTER EFFECTS — the motion-graphics tools editors reach for, in code (FX.md §2c). Keyframes and expressions live in keys.ts.
//   TrimPath           shape layer + Trim Paths: a stroke that draws on (underline, circle, ring, ekg, arrow, bracket, check)
//   ShapeBurst         shape layer + Repeater: radial strokes bursting from a point on a hit
//   TurbulentDisplace  Turbulent Displace / heat haze: seeded fractal noise flowing through the picture
//   WaveWarp           Wave Warp: a slow sine-like ripple (underwater, heat, dream)
//   Echo               Echo: trailing copies of past frames (motion trails on fast action)
// Text animators (per-character range selectors) are in typography.tsx: Typewriter, Cascade.
import React, { useId } from "react";
import { AbsoluteFill, Freeze, useVideoConfig } from "remotion";
import { clamp01, hash } from "./noise";
import { ease, kf } from "./keys";

// Shapes as SVG paths in a 0..100 × 0..100 box (scaled to the layer's box, stroke not scaled).
const SHAPES: Record<string, string> = {
  underline: "M2 70 C 30 62, 70 64, 98 58",
  circle: "M50 6 C 80 6, 96 28, 95 52 C 94 80, 70 95, 48 94 C 20 93, 5 74, 6 48 C 7 22, 28 8, 56 9",
  ring: "M50 4 C 75 4, 96 25, 96 50 C 96 75, 75 96, 50 96 C 25 96, 4 75, 4 50 C 4 25, 25 4, 50 4",
  ekg: "M0 55 L28 55 L33 48 L37 55 L42 55 L46 18 L51 88 L55 55 L62 55 L67 44 L72 55 L100 55",
  arrow: "M6 80 C 30 70, 60 50, 88 22 M70 20 L 89 21 L 86 40",
  bracket: "M20 6 L8 6 L8 94 L20 94 M80 6 L92 6 L92 94 L80 94",
  check: "M12 54 L38 80 L90 18",
};
export const SHAPE_NAMES = Object.keys(SHAPES);

// Scale a path written in the 0..100 box into pixels (only M/L/C commands with absolute x y pairs), so the stroke keeps its width
// and Trim Paths can measure the real length (non-scaling strokes break dash maths in Chrome).
const scalePath = (d: string, sx: number, sy: number) => { let i = 0; return d.replace(/-?\d*\.?\d+/g, (n) => String(+(+n * (i++ % 2 === 0 ? sx : sy)).toFixed(2))); };

/** Draw-on stroke. p = 0..1 progress of the layer; `draw` = share of the span spent drawing (rest holds); `erase` trims the start at the end. */
export const TrimPath: React.FC<{ p: number; shape?: string; x?: number; y?: number; w?: number; h?: number; color?: string; width?: number; glow?: number; draw?: number; erase?: boolean; drive?: number }> =
  ({ p, shape = "underline", x = 20, y = 40, w = 60, h = 12, color = "#ffffff", width = 8, glow = 0.6, draw = 0.45, erase = false, drive = 0 }) => {
    const { width: W, height: H } = useVideoConfig(), bw = (w / 100) * W, bh = (h / 100) * H;
    const end = ease("expoOut", clamp01(p / draw)), start = erase ? ease("expoIn", clamp01((p - 0.8) / 0.2)) : 0;
    const len = 1000, gw = width * (1 + drive * 0.6);
    return (
      <svg width={bw} height={bh} style={{ position: "absolute", left: (x / 100) * W, top: (y / 100) * H, overflow: "visible",
        filter: glow > 0 ? `drop-shadow(0 0 ${6 + 14 * glow}px ${color})` : undefined }}>
        <path d={scalePath(SHAPES[shape] ?? SHAPES.underline, bw / 100, bh / 100)} fill="none" stroke={color} strokeWidth={gw} strokeLinecap="round" strokeLinejoin="round"
          pathLength={len} strokeDasharray={`${Math.max(0.001, end - start) * len} ${len * 2}`} strokeDashoffset={-start * len} />
      </svg>
    );
  };

/** Radial burst: `count` strokes fly out from (x, y) % and trim away (AE shape layer + repeater + trim paths). p = 0..1 over the burst. */
export const ShapeBurst: React.FC<{ p: number; x?: number; y?: number; count?: number; radius?: number; color?: string; width?: number; seed?: number }> =
  ({ p, x = 50, y = 45, count = 12, radius = 260, color = "#ffffff", width = 6, seed = 1 }) => {
    const { width: W, height: H } = useVideoConfig();
    if (p <= 0 || p >= 1) return null;
    const head = ease("expoOut", clamp01(p / 0.7)), tail = ease("expoOut", clamp01((p - 0.15) / 0.85)), cx = (x / 100) * W, cy = (y / 100) * H;
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * Math.PI * 2 + hash(i, seed) * 0.2, r0 = radius * (0.25 + 0.75 * tail), r1 = radius * (0.35 + 0.9 * head) * (0.8 + 0.4 * hash(i, seed + 3));
          return r1 > r0 ? <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1}
            stroke={color} strokeWidth={width * (1 - p * 0.6)} strokeLinecap="round" /> : null;
        })}
      </svg>
    );
  };

/** Turbulent Displace: fractal noise moved by `flow` px per frame displaces the picture by `amount` px. Evolution is smooth (no jumps). */
export const TurbulentDisplace: React.FC<{ frame: number; amount?: number; size?: number; flow?: number; octaves?: number; seed?: number; wave?: boolean; children: React.ReactNode }> =
  ({ frame, amount = 18, size = 140, flow = 1.2, octaves = 2, seed = 4, wave = false, children }) => {
    const id = `td-${useId().replace(/:/g, "")}`;
    if (amount < 0.3) return <AbsoluteFill>{children}</AbsoluteFill>;
    const fx = wave ? 0.0015 : 1 / size, fy = wave ? 1 / size : 1 / size;
    return (
      <AbsoluteFill>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feTurbulence type={wave ? "turbulence" : "fractalNoise"} baseFrequency={`${fx} ${fy}`} numOctaves={wave ? 1 : octaves} seed={seed} result="n0" />
            <feOffset in="n0" dx={wave ? 0 : frame * flow * 0.6} dy={-frame * flow} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={amount} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <AbsoluteFill style={{ filter: `url(#${id})`, transform: "scale(1.03)" }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  };
/** Wave Warp: horizontal bands that ripple sideways (underwater, heat, dream sequences). */
export const WaveWarp: React.FC<{ frame: number; amount?: number; size?: number; flow?: number; seed?: number; children: React.ReactNode }> = ({ size = 90, ...p }) =>
  <TurbulentDisplace {...p} size={size} wave amount={p.amount ?? 14} flow={p.flow ?? 0.8} />;

/** Echo: `count` past frames (every `step` frames) screened behind the live one, each `decay` weaker. Needs the frame inside its Sequence. */
export const Echo: React.FC<{ frame: number; count?: number; step?: number; decay?: number; children: React.ReactNode }> = ({ frame, count = 3, step = 2, decay = 0.5, children }) => (
  <AbsoluteFill style={{ isolation: "isolate" }}>
    <AbsoluteFill>{children}</AbsoluteFill>
    {Array.from({ length: count }, (_, i) => i + 1).map((k) => frame - k * step >= 0 ? (
      <AbsoluteFill key={k} style={{ opacity: Math.pow(decay, k), mixBlendMode: "screen" }}><Freeze frame={frame - k * step}>{children}</Freeze></AbsoluteFill>
    ) : null)}
  </AbsoluteFill>
);

/** Shared helper for layers that live on a span: AE in/out with an opacity fade of `fade` frames. */
export const span = (frame: number, from: number, to: number, fade = 6) => kf<number>(frame, [[from, 0], [from + fade, 1, "easeOut"], [to - fade, 1, "linear"], [to, 0, "easeIn"]]);
