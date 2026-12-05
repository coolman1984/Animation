// KEYS — After Effects' timeline brain in code: keyframes with graph-editor easing, and the three expressions editors use most
// (wiggle, loopOut, valueAtTime-style delay). Everything is f(frame, seed): no Math.random, no clocks (FX.md law 1).
//   kf(frame, [[0, 0], [12, 1, "easyEase"], [30, 0.4, [0.2, 0.9, 0.3, 1]]])   → value at frame (numbers or [x, y] arrays)
//   wiggle(frame, fps, freq, amp, seed)   → like AE wiggle(freq, amp): smooth seeded noise, `freq` wobbles per second
//   loopOut(frame, start, end, "cycle" | "pingpong")  → a frame inside [start, end) that repeats the span
import { noise1 } from "./noise";

/** A cubic-bezier easing (the AE / CSS speed graph): x1, y1, x2, y2. */
export type Bezier = [number, number, number, number];
export type EaseName = "linear" | "hold" | "easyEase" | "easeIn" | "easeOut" | "expoOut" | "expoIn" | "backOut" | "snap" | "slowMo";
export const EASES: Record<Exclude<EaseName, "linear" | "hold">, Bezier> = {
  easyEase: [0.33, 0, 0.67, 1],       // AE F9 (33 % influence both sides)
  easeIn: [0.33, 0, 1, 1],            // ease into the key (AE "easy ease in")
  easeOut: [0, 0, 0.67, 1],
  expoOut: [0.16, 1, 0.3, 1],         // fast start, long settle: the "pro motion graphics" curve
  expoIn: [0.7, 0, 0.84, 0],
  backOut: [0.34, 1.56, 0.64, 1],     // overshoot then settle
  snap: [0.9, 0, 0.1, 1],             // very steep middle: speed ramps, whip moves
  slowMo: [0.1, 0.9, 0.9, 0.1],       // fast–slow–fast (speed ramp around a moment)
};

/** Solve a cubic-bezier easing for progress x in [0, 1] (Newton + bisection, like browsers do). */
export function bezier([x1, y1, x2, y2]: Bezier, x: number): number {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t, dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  let t = x;
  for (let i = 0; i < 8; i++) { const e = X(t) - x, d = dX(t); if (Math.abs(e) < 1e-6) break; if (Math.abs(d) < 1e-6) break; t -= e / d; }
  if (t < 0 || t > 1 || Math.abs(X(t) - x) > 1e-4) { let a = 0, b = 1; t = x; for (let i = 0; i < 30; i++) { if (X(t) < x) a = t; else b = t; t = (a + b) / 2; } }
  return ((ay * t + by) * t + cy) * t;
}
export const ease = (e: EaseName | Bezier | undefined, x: number) =>
  e === undefined || e === "linear" ? x : e === "hold" ? 0 : Array.isArray(e) ? bezier(e, x) : bezier(EASES[e], x);

type V = number | number[];
/** A keyframe: [frame, value, ease INTO this key from the previous one]. */
export type Key = [number, V, (EaseName | Bezier)?];
const mix = (a: V, b: V, t: number): V => (Array.isArray(a) ? a.map((x, i) => x + ((b as number[])[i] - x) * t) : a + ((b as number) - a) * t);

/** Value at `frame` from keyframes sorted by frame; before the first / after the last key the value holds (AE behaviour). */
export function kf<T extends V>(frame: number, keys: Key[]): T {
  if (!keys.length) return 0 as T;
  if (frame <= keys[0][0]) return keys[0][1] as T;
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1, e] = keys[i], [f0, v0] = keys[i - 1];
    if (frame < f1) return mix(v0, v1, ease(e ?? "easyEase", (frame - f0) / Math.max(1e-6, f1 - f0))) as T;
  }
  return keys[keys.length - 1][1] as T;
}

/** AE wiggle(freq, amp): smooth seeded noise; octaves add finer detail like AE's default. */
export function wiggle(frame: number, fps: number, freq: number, amp: number, seed = 0, octaves = 1): number {
  let v = 0, a = 1, f = freq, norm = 0;
  for (let o = 0; o < octaves; o++) { v += noise1((frame / fps) * f, seed + o * 17) * a; norm += a; a *= 0.5; f *= 2; }
  return (v / norm) * amp;
}
/** AE loopOut: the frame inside [start, end) that a looping layer shows at `frame`. */
export function loopOut(frame: number, start: number, end: number, type: "cycle" | "pingpong" = "cycle"): number {
  const len = Math.max(1, end - start);
  if (frame < end) return frame;
  const k = frame - start, n = Math.floor(k / len), r = k % len;
  return type === "pingpong" && n % 2 === 1 ? end - 1 - r : start + r;
}
