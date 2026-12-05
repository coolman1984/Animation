// Deterministic noise: every effect is f(frame, seed). Never Math.random (parallel renders would flicker).
export const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** 1D value noise in [-1, 1] */
export const noise1 = (x: number, seed = 0) => { const i = Math.floor(x), f = x - i; return (hash(i, seed) * (1 - smooth(f)) + hash(i + 1, seed) * smooth(f)) * 2 - 1; };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** easings */
export const expoInOut = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const backOut = (t: number, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
/** bell 0→1→0 over p in [0,1], peak at `at` */
export const bell = (p: number, at = 0.5, w = 0.5) => Math.exp(-(((p - at) / (w * 0.5)) ** 2));
export const hexRgb = (h: string): [number, number, number] => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
