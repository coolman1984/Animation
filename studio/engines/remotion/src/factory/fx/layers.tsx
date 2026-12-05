// Draw any registry layer by name (presets.json "layers"), with its brightness following a beat driver. Used by Factory shots (shot.fx),
// FxEdit timelines and the FxCatalog.
import React from "react";
import PRESETS from "./presets.json";
import { Bokeh, Dust, Haze, LightLeak, Rain, Smoke, Sparks, Steam } from "./atmosphere-layers";
import { AnamorphicFlare, GodRays, Lasers, LightSweep, Strobe } from "./lighting";

export type LayerSpec = { fx: string; opacity?: number; tint?: string; color?: string; amount?: number; drive?: "kick" | "bass" | "mid" | "high" | null; seed?: number; [k: string]: unknown };
export const LAYER_NAMES = Object.keys(PRESETS.layers);

/** p = progress of the layer's own span (0..1), d = beat driver value (0..1) */
export const FxLayer: React.FC<{ spec: LayerSpec; p: number; d: number }> = ({ spec, p, d }) => {
  const s = { ...(PRESETS.layers as Record<string, { defaults: Record<string, unknown> }>)[spec.fx]?.defaults, ...spec } as LayerSpec & Record<string, any>;
  switch (spec.fx) {
    case "smoke": return <Smoke opacity={s.opacity} tint={s.tint} seed={s.seed} drive={d} />;
    case "steam": return <Steam opacity={s.opacity} seed={s.seed} drive={d} />;
    case "haze": return <Haze opacity={(s.opacity ?? 0.3) * (0.8 + 0.4 * d)} tint={s.tint} seed={s.seed} drive={d} />;
    case "leak": return <LightLeak opacity={s.opacity} amount={(s.amount ?? 0.5) * (0.8 + 0.5 * d)} seed={s.seed} />;
    case "bokeh": return <Bokeh opacity={s.opacity} tint={s.tint} seed={s.seed} drive={d} />;
    case "dust": return <Dust opacity={s.opacity} seed={s.seed} />;
    case "sparks": return <Sparks opacity={s.opacity} seed={s.seed} drive={d} />;
    case "rain": return <Rain opacity={s.opacity} seed={s.seed} />;
    case "lasers": return <Lasers opacity={s.opacity} color={s.color} beams={s.beams} spread={s.spread} origin={s.origin} drive={d} seed={s.seed} />;
    case "godrays": return <GodRays opacity={s.opacity} color={s.color} origin={s.origin} drive={d} seed={s.seed} />;
    case "flare": return <AnamorphicFlare p={p} y={s.y} color={s.color} intensity={s.intensity} />;
    case "sweep": return <LightSweep p={p} opacity={s.opacity} />;
    case "strobe": return <Strobe amount={(s.amount ?? 0.35) * d} color={s.color} />;
  }
  return null;
};
