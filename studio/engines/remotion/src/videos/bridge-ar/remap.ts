// Output frame → upstream picture frame, piecewise linear per section (remap.json, written by tools/build_audio.py),
// so each picture section lasts exactly as long as its Arabic line. Source frames may be fractional: the story is a pure
// function of time, so a stretched section plays as smooth slow motion, never as repeated frames.
import { useCurrentFrame } from "remotion";
import map from "./remap.json";

const OUT = (map as { out: number[]; src: number[] }).out, SRC = (map as { out: number[]; src: number[] }).src;
export const OUT_TOTAL = OUT[OUT.length - 1];
export const srcFrame = (f: number) => {
  for (let i = 1; i < OUT.length; i++) if (f < OUT[i]) return SRC[i - 1] + ((f - OUT[i - 1]) * (SRC[i] - SRC[i - 1])) / (OUT[i] - OUT[i - 1]);
  return SRC[SRC.length - 1] - 0.001;
};
export const useSrcFrame = () => srcFrame(useCurrentFrame());
