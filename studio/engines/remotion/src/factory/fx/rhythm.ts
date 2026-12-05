// RHYTHM — read the FX map (lib/fxmap.mjs, one Node pre-pass) and turn it into motion: kick pump, camera shake, beat strobe, velocity ramps.
import { noise1 } from "./noise";

export type FxMap = { fps: number; frames: number; bpm: number | null; bands: { low: number[]; mid: number[]; high: number[] }; kick: number[];
  kicks: { f: number; s: number }[]; sections: { from: number; to: number; kind: string }[]; drops: number[]; cuts: number[] };
const at = (arr: number[] | undefined, f: number) => (arr && arr.length ? arr[Math.max(0, Math.min(arr.length - 1, Math.round(f)))] : 0);
export const kickAt = (m: FxMap | null, f: number) => (m ? at(m.kick, f) : 0);
export const bassAt = (m: FxMap | null, f: number) => (m ? at(m.bands.low, f) : 0);
export const midAt = (m: FxMap | null, f: number) => (m ? at(m.bands.mid, f) : 0);
export const highAt = (m: FxMap | null, f: number) => (m ? at(m.bands.high, f) : 0);
export const sectionAt = (m: FxMap | null, f: number) => (m ? m.sections.find((s) => f >= s.from && f < s.to)?.kind ?? "body" : "body");
/** zoom pump on the kick: 1 → 1 + amount */
export const pump = (m: FxMap | null, f: number, amount = 0.03) => 1 + amount * kickAt(m, f);
/** micro camera shake (px) on hits: seeded Perlin-like noise scaled by the kick envelope */
export const shake = (m: FxMap | null, f: number, amp = 2.5): [number, number] => { const k = kickAt(m, f) ** 2 * amp; return [noise1(f * 0.9, 11) * k, noise1(f * 0.9, 23) * k]; };
/** velocity ramp: source frame for output frame f inside a window centred on `at` (half-width h frames); fast at the edges, slow (1 − c) at the hit.
 *  g(u) = u + c·sin(2πu)/(2π) keeps both ends on the original timeline, so the music never drifts. */
export const velocity = (f: number, at: number, h: number, c = 0.65) => {
  if (f <= at - h || f >= at + h) return f;
  const u = (f - (at - h)) / (2 * h);
  return at - h + 2 * h * (u + (c * Math.sin(2 * Math.PI * u)) / (2 * Math.PI));
};
