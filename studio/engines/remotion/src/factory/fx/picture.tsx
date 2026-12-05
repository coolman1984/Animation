// Picture effects on a shot (presets.json "picture"): shot.grade (a Resolve primary node) and shot.filters = [{ fx, …options }], applied
// innermost-first in the order written, then the grade (colour is corrected after the optical effects, like a Resolve node tree's output).
import React from "react";
import { AbsoluteFill } from "remotion";
import PRESETS from "./presets.json";
import { GateWeave, Glow, GradeNode, GradeSpec, Halation, LensBlur, RackFocus } from "./resolve";
import { Echo, TurbulentDisplace, WaveWarp } from "./aftereffects";

export type PictureSpec = { fx: string; [k: string]: any };
export const PICTURE_NAMES = Object.keys(PRESETS.picture).filter((k) => !k.startsWith("_") && k !== "grade");

const one = (f: PictureSpec, frame: number, dur: number, child: React.ReactNode, drive: number): React.ReactNode => {
  const s = { ...((PRESETS.picture as Record<string, any>)[f.fx]?.defaults ?? {}), ...f };
  switch (f.fx) {
    case "glow": return <Glow threshold={s.threshold} radius={s.radius} intensity={s.intensity * (1 + 0.6 * drive)} tint={s.tint}>{child}</Glow>;
    case "halation": return <Halation threshold={s.threshold} radius={s.radius} intensity={s.intensity * (1 + 0.4 * drive)}>{child}</Halation>;
    case "lens_blur": return <LensBlur px={s.px}>{child}</LensBlur>;
    case "rack_focus": return <RackFocus frame={frame} dur={dur} frames={s.frames} from={s.from} direction={s.direction}>{child}</RackFocus>;
    case "gate_weave": return <GateWeave frame={frame} amount={s.amount} flicker={s.flicker} seed={s.seed}>{child}</GateWeave>;
    case "turbulent_displace": return <TurbulentDisplace frame={frame} amount={s.amount} size={s.size} flow={s.flow} octaves={s.octaves} seed={s.seed}>{child}</TurbulentDisplace>;
    case "wave_warp": return <WaveWarp frame={frame} amount={s.amount} size={s.size} flow={s.flow} seed={s.seed}>{child}</WaveWarp>;
    case "echo": return <Echo frame={frame} count={s.count} step={s.step} decay={s.decay}>{child}</Echo>;
  }
  return child;
};

/** frame = local frame of the shot, dur = its length; drive = a 0..1 beat value (glow/halation breathe with it). */
export const PictureFx: React.FC<{ filters?: PictureSpec[]; grade?: GradeSpec; frame: number; dur: number; drive?: number; children: React.ReactNode }> =
  ({ filters, grade, frame, dur, drive = 0, children }) => {
    let node: React.ReactNode = <AbsoluteFill>{children}</AbsoluteFill>;
    for (const f of filters ?? []) node = one(f, frame, dur, node, drive);
    return grade ? <GradeNode grade={grade}>{node}</GradeNode> : <>{node}</>;
  };
