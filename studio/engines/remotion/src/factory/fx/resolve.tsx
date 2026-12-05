// RESOLVE — DaVinci Resolve's colour page and Fusion/OpenFX looks, in code (FX.md §2b). One SVG filter chain per effect, so the picture
// (often a video frame) is decoded once. All values are f(frame, seed).
//   GradeNode     primary colour wheels: lift / gamma / gain / offset per channel, contrast + pivot, saturation, temperature / tint
//   Glow          highlights above a threshold bloom out (Resolve Glow / AE Glow)
//   Halation      film halation: a red-orange fringe around bright edges (Resolve Film Look Creator)
//   LensBlur      defocus; RackFocus animates it in or out (focus pull on a cut)
//   GateWeave     film gate weave + exposure flicker (Resolve Film Damage, the subtle part)
//   PowerWindow   (layer) an elliptical window with softness: relight inside, darken outside — the colourist's "draw the eye"
//   FilmDamage    (layer) scratches, dust and dirt specks, seeded per frame
import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { clamp01, hash, hexRgb, noise1 } from "./noise";
import { kf } from "./keys";

type RGB = number | [number, number, number];
const ch = (v: RGB | undefined, i: number, d: number) => (v === undefined ? d : Array.isArray(v) ? v[i] : v);

/** A primary grade like one Resolve node. lift/offset add (−0.2..0.2), gamma (0.5..2, 1 = neutral, > 1 brightens mids), gain multiplies (1 = neutral).
 *  temp −1 (cool) .. 1 (warm), tint −1 (green) .. 1 (magenta), contrast −0.5..0.8 around pivot 0.435 (Resolve's default), sat 0..2. */
export type GradeSpec = { lift?: RGB; gamma?: RGB; gain?: RGB; offset?: RGB; contrast?: number; pivot?: number; sat?: number; temp?: number; tint?: number; mix?: number };
export const gradeChannel = (g: GradeSpec, i: number) => {
  // temperature/tint fold into the gain of each channel (warm = more red, less blue; tint = magenta vs green)
  const t = g.temp ?? 0, n = g.tint ?? 0, wb = [1 + 0.1 * t + 0.03 * n, 1 - 0.06 * n, 1 - 0.12 * t + 0.03 * n][i];
  const lift = ch(g.lift, i, 0) + ch(g.offset, i, 0), gain = ch(g.gain, i, 1) * wb, gamma = ch(g.gamma, i, 1);
  return { amplitude: gain - lift, exponent: 1 / Math.max(0.05, gamma), offset: lift };
};
/** The same maths on one value (lib/luts.mjs bakes it into a .cube for the final pass): x in 0..1 → 0..1 */
export const gradeValue = (g: GradeSpec, i: number, x: number) => {
  const k = 1 + (g.contrast ?? 0), pv = g.pivot ?? 0.435, c = clamp01(pv + (x - pv) * k), { amplitude, exponent, offset } = gradeChannel(g, i);
  return clamp01(amplitude * Math.pow(c, exponent) + offset);
};

export const GradeNode: React.FC<{ grade?: GradeSpec; children: React.ReactNode }> = ({ grade, children }) => {
  const id = `grade-${useId().replace(/:/g, "")}`;
  if (!grade) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = 1 + (grade.contrast ?? 0), pv = grade.pivot ?? 0.435, fn = (i: number) => gradeChannel(grade, i);
  const sat = grade.sat ?? 1, mix = grade.mix ?? 1;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feComponentTransfer in="SourceGraphic" result="c">
            {(["R", "G", "B"] as const).map((C) => React.createElement(`feFunc${C}`, { key: C, type: "linear", slope: k, intercept: pv * (1 - k) }))}
          </feComponentTransfer>
          <feComponentTransfer in="c" result="g">
            {(["R", "G", "B"] as const).map((C, i) => { const f = fn(i); return React.createElement(`feFunc${C}`, { key: C, type: "gamma", amplitude: f.amplitude, exponent: f.exponent, offset: f.offset }); })}
          </feComponentTransfer>
          <feColorMatrix in="g" type="saturate" values={String(sat)} result="s" />
          <feComposite in="s" in2="SourceGraphic" operator="arithmetic" k1={0} k2={mix} k3={1 - mix} k4={0} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Highlights above `threshold` (0..1) spread by `radius` px and screen back on; `tint` colours the glow. Resolve/AE Glow. */
export const Glow: React.FC<{ threshold?: number; radius?: number; intensity?: number; tint?: string; children: React.ReactNode }> = ({ threshold = 0.7, radius = 18, intensity = 0.8, tint = "#ffffff", children }) => {
  const id = `glow-${useId().replace(/:/g, "")}`, [r, g, b] = hexRgb(tint), s = 1 / Math.max(0.05, 1 - threshold);
  if (intensity <= 0.01) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
          <feColorMatrix in="SourceGraphic" type="matrix" values=".2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  0 0 0 1 0" result="y" />
          <feComponentTransfer in="y" result="hi"><feFuncR type="linear" slope={s} intercept={-threshold * s} /><feFuncG type="linear" slope={s} intercept={-threshold * s} /><feFuncB type="linear" slope={s} intercept={-threshold * s} /></feComponentTransfer>
          <feComposite in="SourceGraphic" in2="hi" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="src" />
          <feGaussianBlur in="src" stdDeviation={radius} result="bl" />
          <feColorMatrix in="bl" type="matrix" values={`${r * intensity} 0 0 0 0  0 ${g * intensity} 0 0 0  0 0 ${b * intensity} 0 0  0 0 0 1 0`} result="tinted" />
          <feBlend in="tinted" in2="SourceGraphic" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
/** Film halation: the same highlight key, blurred wider and tinted red-orange (light bouncing off the film base). */
export const Halation: React.FC<{ threshold?: number; radius?: number; intensity?: number; children: React.ReactNode }> = ({ threshold = 0.62, radius = 10, intensity = 0.7, children }) => (
  <Glow threshold={threshold} radius={radius} intensity={intensity} tint="#ff4a1c">{children}</Glow>
);

/** Defocus by `px` (0 = sharp). Slight breathing (scale) sells it as a lens, not a blur filter. */
export const LensBlur: React.FC<{ px: number; children: React.ReactNode }> = ({ px, children }) =>
  px < 0.2 ? <AbsoluteFill>{children}</AbsoluteFill> : <AbsoluteFill style={{ filter: `blur(${px}px)`, transform: `scale(${1 + px * 0.0015})` }}>{children}</AbsoluteFill>;
/** Focus pull over the first `frames` of a shot: from `from` px blur to sharp (direction "in"), or sharp to blurred at the end ("out"). */
export const RackFocus: React.FC<{ frame: number; dur: number; frames?: number; from?: number; direction?: "in" | "out"; children: React.ReactNode }> = ({ frame, dur, frames = 18, from = 14, direction = "in", children }) => {
  const px = direction === "in" ? kf<number>(frame, [[0, from], [frames, 0, "expoOut"]]) : kf<number>(frame, [[dur - frames, 0], [dur, from, "expoIn"]]);
  return <LensBlur px={px}>{children}</LensBlur>;
};

/** Film gate weave (≤ 1 px drift) and exposure flicker (± 3 %), seeded. */
export const GateWeave: React.FC<{ frame: number; amount?: number; flicker?: number; seed?: number; children: React.ReactNode }> = ({ frame, amount = 1, flicker = 0.03, seed = 3, children }) => {
  const x = noise1(frame * 0.35, seed) * 0.8 * amount, y = noise1(frame * 0.3, seed + 9) * 1.1 * amount, b = 1 + noise1(frame * 0.9, seed + 4) * flicker;
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px)`, filter: `brightness(${b})` }}>{children}</AbsoluteFill>;
};

/** Power window: ellipse centred at (x, y) in % of the frame, radii rx/ry in %, `soft` feather in %; `inside` lifts exposure, `outside` darkens.
 *  `track` = keyframes [[frame, [x, y]], …] to follow a subject (Resolve tracker, by hand). */
export const PowerWindow: React.FC<{ frame: number; x?: number; y?: number; rx?: number; ry?: number; soft?: number; inside?: number; outside?: number; tint?: string; track?: [number, number[]][] }> =
  ({ frame, x = 50, y = 45, rx = 34, ry = 24, soft = 22, inside = 0.18, outside = 0.35, tint = "#ffffff", track }) => {
    const [cx, cy] = track?.length ? kf<number[]>(frame, track.map(([f, v]) => [f, v])) : [x, y];
    const [r, g, b] = hexRgb(tint).map((v) => Math.round(v * 255));
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {outside > 0 ? <AbsoluteFill style={{ background: `radial-gradient(${rx + soft / 2}% ${ry + soft / 2}% at ${cx}% ${cy}%, rgba(0,0,0,0) ${Math.max(0, 100 - soft * 2)}%, rgba(0,0,0,${outside}) 100%)` }} /> : null}
        {inside > 0 ? <AbsoluteFill style={{ mixBlendMode: "soft-light", background: `radial-gradient(${rx}% ${ry}% at ${cx}% ${cy}%, rgba(${r},${g},${b},${inside * 2}) 0%, rgba(${r},${g},${b},0) 100%)` }} /> : null}
      </AbsoluteFill>
    );
  };

/** Film damage: a few vertical scratches that live 2–6 frames, dust/dirt specks (dark and bright), all seeded on the frame number. */
export const FilmDamage: React.FC<{ frame: number; amount?: number; seed?: number; opacity?: number }> = ({ frame, amount = 0.5, seed = 7, opacity = 1 }) => {
  const scratches = Array.from({ length: 3 }, (_, i) => {
    const life = Math.floor(frame / 4), on = hash(i + life * 3, seed) < amount * 0.6;
    return on ? { x: hash(i, life + seed) * 100, w: 0.6 + hash(i, life + 5) * 1.4, o: 0.25 + 0.4 * hash(i, life + 9) } : null;
  }).filter(Boolean) as { x: number; w: number; o: number }[];
  const n = Math.round(6 + 20 * amount), specks = Array.from({ length: n }, (_, i) => ({ on: hash(i, frame + seed) < 0.35, x: hash(i + 50, frame) * 100, y: hash(i + 90, frame) * 100,
    s: 1.5 + hash(i + 20, frame) * 5, dark: hash(i + 7, frame) > 0.35 }));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {scratches.map((s, i) => <div key={i} style={{ position: "absolute", left: `${s.x}%`, top: 0, bottom: 0, width: s.w, background: `rgba(255,250,235,${s.o})`, filter: "blur(0.4px)" }} />)}
      {specks.filter((s) => s.on).map((s, i) => <div key={`d${i}`} style={{ position: "absolute", left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s * (0.6 + hash(i, frame + 3)),
        borderRadius: "50%", background: s.dark ? "rgba(10,8,6,.55)" : "rgba(255,250,240,.6)", filter: "blur(0.5px)" }} />)}
    </AbsoluteFill>
  );
};
