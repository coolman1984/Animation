// Safe zone for Shorts/Reels text (FACTORY.md §3): platform buttons and titles cover the rest of the 1080×1920 frame.
export const SAFE = { left: 105, right: 875, top: 220, bottom: 1500 } as const;
export const SAFE_W = SAFE.right - SAFE.left;
// Fixed text slots inside the safe zone: every overlay uses one, so a stills sheet never finds text under the UI.
export const SLOT = {
  headline: { top: SAFE.top + 10 },            // big title, top
  tag: { top: SAFE.top + 10 },                 // small label, top (when no headline)
  caption: { top: 1010 },                      // spoken words, centre-low
  card: { top: 1240 },                         // label card
  sub: { top: 1240 },                          // lines under a number
  note: { top: SAFE.bottom - 50 },             // small bottom line (disclaimer, "Illustration")
} as const;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
/** deterministic noise in [0,1): f(i, k) only, never Math.random */
export const rand = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
