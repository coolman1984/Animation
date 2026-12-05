// FxEdit — apply the FX library to an existing video (CapCut-style "effects pass"): transitions at its cuts, velocity ramps on hits,
// kick pump + shake, atmosphere and light layers, one shared grade. Timeline = public/fx/<name>/edit.json (written by lib/fxedit.mjs from the
// fx map); the picture only, the sound is finished by ffmpeg (original track + transition sounds) and the colour look by a LUT.
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Freeze, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { Transition, TransitionSpec } from "./transitions";
import { FxLayer, LayerSpec } from "./layers";
import { FxMap, kickAt, bassAt, midAt, highAt, pump, shake, velocity } from "./rhythm";
import { Grade } from "../grade";
import { clamp01 } from "./noise";

export type EditSpec = { schema: string; name: string; src: string; width: number; height: number; fps: number; total: number; floor?: string;
  pump: { amount: number; peak: number }; shake: number; transitions: (TransitionSpec & { at: number })[]; ramps: { at: number; h: number; c?: number }[];
  layers: (LayerSpec & { from: number; to: number })[] };
type Props = { name: string; spec?: EditSpec; map?: FxMap };

export const calculateFxEditMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const spec: EditSpec = props.spec || (await (await fetch(staticFile(`fx/${props.name}/edit.json`))).json());
  const map: FxMap = props.map || (await (await fetch(staticFile(`fx/${props.name}/fxmap.json`))).json());
  return { durationInFrames: spec.total, fps: spec.fps, width: spec.width, height: spec.height, props: { ...props, spec, map } };
};

const drive = (m: FxMap, k: string | null | undefined, f: number) => (k === "kick" ? kickAt(m, f) : k === "bass" ? bassAt(m, f) : k === "mid" ? midAt(m, f) : k === "high" ? highAt(m, f) : 0);

export const FxEdit: React.FC<Props> = ({ spec, map }) => {
  const f = useCurrentFrame();
  if (!spec || !map) return <AbsoluteFill style={{ background: "#000" }} />;
  const src = staticFile(spec.src), total = spec.total;
  // source time after velocity ramps (both ends of a ramp stay on the original clock)
  let sf = f; for (const r of spec.ramps) sf = velocity(sf, r.at, r.h, r.c ?? 0.65);
  const clip = (n: number) => <Freeze frame={Math.max(0, Math.min(total - 1, Math.round(n)))}><OffthreadVideo src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Freeze>;
  const tr = spec.transitions.find((t) => { const h = (t.frames ?? 12) / 2; return f >= t.at - h && f < t.at + h; });
  let picture: React.ReactNode = clip(sf);
  if (tr) {
    const h = (tr.frames ?? 12) / 2, p = (f - (tr.at - h)) / (2 * h);
    picture = <Transition spec={tr} p={p} frame={f} a={clip(Math.min(sf, tr.at - 1))} b={clip(Math.max(sf, tr.at))} />;
  }
  const peak = map.sections.find((s) => f >= s.from && f < s.to)?.kind === "peak";
  const z = pump(map, f, peak ? spec.pump.peak : spec.pump.amount), [sx, sy] = peak ? shake(map, f, spec.shake) : [0, 0];
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${z})` }}>{picture}</AbsoluteFill>
      {spec.layers.filter((l) => f >= l.from && f < l.to).map((l, i) => {
        const p = clamp01((f - l.from) / Math.max(1, l.to - l.from)), fade = clamp01(Math.min(f - l.from, l.to - f) / 12);
        return <AbsoluteFill key={i} style={{ opacity: fade }}><FxLayer spec={l} p={p} d={drive(map, l.drive, f)} /></AbsoluteFill>;
      })}
      <Grade plan={{ look: { floor: spec.floor || "#05060c" } } as any} />
    </AbsoluteFill>
  );
};
