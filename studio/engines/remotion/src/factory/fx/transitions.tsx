// TRANSITIONS — CapCut/After Effects grammar built in code. Each one = what the outgoing picture A does, what the incoming B does, an overlay at the
// cut and its default sound (FX.md). p runs 0 → 1 over the transition; the hard switch from A to B happens at `cut` (0.5 unless noted).
// Speed curves are expo in-out, so the motion is fastest (and blurred) exactly at the cut — "optical velocity", not a plain slide.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { GlitchSlices, MotionBlur, RGBSplit, ZoomBlur } from "./filters";
import { LightLeak } from "./atmosphere-layers";
import { Strobe } from "./lighting";
import { bell, clamp01, expoInOut, hash } from "./noise";

export type TransitionKind = "cut" | "dissolve" | "whip_pan" | "whip_zoom" | "exposure_flash" | "light_leak" | "rgb_glitch" | "ink_wipe" | "zoom_through" | "spin";
// frames: default length · sfx: house synth (lib/sfx.mjs) played before the cut · purpose: when to use it (one registry: presets.json)
import PRESETS from "./presets.json";
export const TRANSITIONS = PRESETS.transitions as Record<TransitionKind, { frames: number; sfx: string | null; purpose: string }>;
export type TransitionSpec = { type: TransitionKind; frames?: number; dir?: 1 | -1; color?: string; seed?: number };

const Layer: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

// Organic ink blob as a polygon clip (seeded wobble), radius r in % of the diagonal.
const blob = (r: number, seed: number, cx = 50, cy = 55) => {
  const pts = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, w = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 7 + seed * 2) + 0.06 * (hash(i, seed) - 0.5);
    return `${cx + Math.cos(a) * r * w}% ${cy + Math.sin(a) * r * w * 0.62}%`; });
  return `polygon(${pts.join(",")})`;
};

export const Transition: React.FC<{ spec: TransitionSpec; p: number; frame: number; a: React.ReactNode; b: React.ReactNode }> = ({ spec, p, frame, a, b }) => {
  const { width, height } = useVideoConfig(), dir = spec.dir ?? 1, e = expoInOut(clamp01(p)), seed = spec.seed ?? 3;
  const before = p < 0.5, vel = bell(p, 0.5, 0.45);   // 1 at the cut
  switch (spec.type) {
    case "cut": return <>{before ? a : b}</>;
    case "dissolve": return <><Layer>{a}</Layer><Layer style={{ opacity: e }}>{b}</Layer></>;
    case "whip_pan": {
      const x = -dir * e * width, blur = dir * vel * 0.35 * width;
      return <>
        <Layer style={{ transform: `translateX(${x}px)` }}><MotionBlur dx={blur}>{a}</MotionBlur></Layer>
        <Layer style={{ transform: `translateX(${x + dir * width}px)` }}><MotionBlur dx={blur}>{b}</MotionBlur></Layer>
      </>;
    }
    case "whip_zoom": {
      // A rushes toward the lens; B arrives already pushed in and settles: the frame is always full (no borders)
      const s = before ? 1 + 0.9 * expoInOut(p * 2) : 1 + 0.45 * (1 - expoInOut((p - 0.5) * 2));
      return <RGBSplit px={4 * vel}><Layer style={{ transform: `scale(${s})` }}><ZoomBlur amount={0.18 * vel}>{before ? a : b}</ZoomBlur></Layer></RGBSplit>;
    }
    case "exposure_flash": {
      const k = bell(p, 0.5, 0.55);
      return <><Layer style={{ filter: `brightness(${1 + 2.2 * k}) saturate(${1 - 0.4 * k})` }}>{before ? a : b}</Layer><Strobe amount={k * 0.85} color={spec.color || "#fff4e0"} /></>;
    }
    case "light_leak": return <><Layer>{a}</Layer><Layer style={{ opacity: clamp01((p - 0.3) / 0.4) }}>{b}</Layer><LightLeak amount={bell(p, 0.5, 0.8)} seed={seed} /></>;
    case "rgb_glitch": return <GlitchSlices amount={bell(p, 0.5, 0.7)} frame={frame}>{before ? a : b}</GlitchSlices>;
    case "ink_wipe": return <><Layer>{a}</Layer><Layer style={{ clipPath: blob(e * 140, seed) }}>{b}</Layer></>;
    case "zoom_through": {
      const sa = 1 + 3 * e * e, sb = 1.6 - 0.6 * expoInOut(clamp01((p - 0.35) / 0.65));
      return <>
        <Layer style={{ transform: `scale(${sa})`, opacity: 1 - clamp01((p - 0.45) / 0.15) }}><ZoomBlur amount={0.12 * vel}>{a}</ZoomBlur></Layer>
        {p > 0.4 ? <Layer style={{ transform: `scale(${sb})`, opacity: clamp01((p - 0.4) / 0.15) }}><ZoomBlur amount={0.1 * vel}>{b}</ZoomBlur></Layer> : null}
      </>;
    }
    case "spin": {
      const r = dir * (before ? 90 * expoInOut(p * 2) * 0.5 * 2 : -90 * (1 - expoInOut((p - 0.5) * 2))), s = 1 + 0.25 * vel;
      return <Layer style={{ transform: `rotate(${r}deg) scale(${s})` }}><ZoomBlur amount={0.08 * vel}>{before ? a : b}</ZoomBlur></Layer>;
    }
  }
  return <>{before ? a : b}</>;
};
