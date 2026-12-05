export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const expo = (x: number) => 1 - (1 - clamp(x)) ** 3;
export const slam = (frame: number) => 1 + 1.2 * (1 - clamp(frame / 7)) ** 3;
export const noise = (frame: number, seed: number) => {
  let h = Math.imul((frame | 0) ^ (seed | 0), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
export function shake(frame: number, amplitude: number) {
  return [amplitude * Math.sin(frame * .57 + Math.sin(frame * .083)), amplitude * .72 * Math.sin(frame * .83)];
}
export type BeatFrame = { bass: number; mid: number; high: number; kick: boolean; snare: boolean; drop: boolean };
export type BeatMap = { fps: number; frames: BeatFrame[] };
export const sampleBeat = (track: BeatMap | undefined, frame: number, fps: number): BeatFrame =>
  track?.frames[Math.round(frame * track.fps / fps)] ??
  { bass: 0, mid: 0, high: 0, kick: false, snare: false, drop: false };
