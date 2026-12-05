// Output frame → upstream picture frame, piecewise linear per section (remap*.json, written by tools/build_audio.py),
// so each picture section lasts exactly as long as its Arabic line. Sections may jump (a cut: the 15 s Short keeps 3 of 13).
// Source frames may be fractional: the story is a pure function of time, so a stretched section is smooth slow motion.
import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import full from "./remap.json";
import cut15 from "./remap-15.json";

export type Remap = { out: number[]; src: [number, number][] };
export const CUTS: Record<string, Remap> = { full: full as Remap, "15": cut15 as Remap };
export const totalOf = (r: Remap) => r.out[r.out.length - 1];
export const CutContext = createContext<Remap>(CUTS.full);
export const srcFrame = (r: Remap, f: number) => {
  const { out, src } = r;
  for (let i = 1; i < out.length; i++) if (f < out[i]) return src[i - 1][0] + ((f - out[i - 1]) * (src[i - 1][1] - src[i - 1][0])) / (out[i] - out[i - 1]);
  return src[src.length - 1][1] - 0.001;
};
export const useSrcFrame = () => srcFrame(useContext(CutContext), useCurrentFrame());
