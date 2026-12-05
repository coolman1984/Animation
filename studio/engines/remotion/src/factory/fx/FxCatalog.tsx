// FxCatalog — the quality gate for the FX library: every transition, layer, text style and rhythm effect for 2 s with its name on screen.
// Every new effect is added here first (FX.md). Backgrounds are the committed sugar-heart stills; the beat is a synthetic 120 BPM kick.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import PRESETS from "./presets.json";
import { Transition, TransitionKind } from "./transitions";
import { FxLayer } from "./layers";
import { Cascade, KaraokeSweep, MaskedSlideUp, NeonPulse, PopWords, Slam, Typewriter } from "./typography";
import { PictureFx } from "./picture";
import { kf, wiggle } from "./keys";
import { GlitchSlices, MotionBlur, RGBSplit, ZoomBlur } from "./filters";
import { noise1 } from "./noise";
import { Grade } from "../grade";

export const ITEM = 60;
const BG = ["sugar-heart/v2/hero.jpg", "sugar-heart/v2/walk.jpg", "sugar-heart/plate.jpg", "sugar-heart/sugar.jpg", "sugar-heart/walk.jpg"];
const Pic: React.FC<{ i: number }> = ({ i }) => <AbsoluteFill><Img src={staticFile(BG[i % BG.length])} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
const Dark: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1b2140 0%, #07080f 75%)" }} />;
/** synthetic 120 BPM kick envelope for the demo (frame-based, deterministic) */
const kick = (f: number) => Math.exp(-(f % 15) / 4);

type Item = { cat: string; name: string; node: (f: number) => React.ReactNode };
const items: Item[] = [
  ...Object.keys(PRESETS.transitions).map((name, i): Item => ({ cat: "transition", name, node: (f) => {
    const p = Math.max(0, Math.min(1, (f - 18) / Math.max(8, (PRESETS.transitions as any)[name].frames || 8)));
    return <Transition spec={{ type: name as TransitionKind, seed: i }} p={p} frame={f} a={<Pic i={i} />} b={<Pic i={i + 1} />} />; } })),
  ...Object.keys(PRESETS.layers).map((name, i): Item => ({ cat: (PRESETS.layers as any)[name].category, name, node: (f) =>
    <><Pic i={i + 2} /><AbsoluteFill style={{ background: "rgba(0,0,0,.35)" }} /><FxLayer spec={{ fx: name, seed: i }} p={f / ITEM} d={kick(f)} /></> })),
  { cat: "typography", name: "pop", node: () => <><Dark /><PopWords words={"This is how it starts".split(" ").map((w, i) => ({ w, from: i * 7, to: i * 7 + 7 }))} /></> },
  { cat: "typography", name: "karaoke", node: () => <><Dark /><KaraokeSweep words={"Every word lights up".split(" ").map((w, i) => ({ w, from: 6 + i * 9, to: 15 + i * 9 }))} /></> },
  { cat: "typography", name: "slide_up", node: () => <><Dark /><MaskedSlideUp lines={["THE", "RELEASE."]} size={130} /></> },
  { cat: "typography", name: "slam", node: (f) => <><Dark /><Sequence from={8} layout="none"><Slam text="DROP" size={150} /></Sequence></> },
  { cat: "typography", name: "neon", node: (f) => <><Dark /><NeonPulse text="TRANCE" size={150} drive={kick(f)} /></> },
  { cat: "filter", name: "rgb_split", node: (f) => <RGBSplit px={1 + 5 * kick(f)}><Pic i={0} /></RGBSplit> },
  { cat: "filter", name: "motion_blur", node: (f) => <MotionBlur dx={140 * Math.abs(Math.sin(f / 10))}><Pic i={1} /></MotionBlur> },
  { cat: "filter", name: "zoom_blur", node: (f) => <ZoomBlur amount={0.15 * Math.abs(Math.sin(f / 10))}><Pic i={2} /></ZoomBlur> },
  { cat: "filter", name: "glitch", node: (f) => <GlitchSlices amount={f % 20 < 8 ? 1 : 0} frame={f}><Pic i={3} /></GlitchSlices> },
  { cat: "aftereffects", name: "typewriter", node: () => <><Dark /><Typewriter text="Your heart is counting." size={84} accent="#ff8a7a" /></> },
  { cat: "aftereffects", name: "cascade", node: () => <><Dark /><Cascade text="Every single beat" size={96} /></> },
  { cat: "aftereffects", name: "keys + wiggle", node: (f) => { const x = kf<number>(f, [[0, -380], [22, 0, "expoOut"], [44, 0], [58, 380, "expoIn"]]);
    return <><Dark /><div style={{ position: "absolute", left: 540 - 90 + x + wiggle(f, 30, 3, 8, 2), top: 860 + wiggle(f, 30, 3, 8, 5), width: 180, height: 180, borderRadius: 40, background: "#ff8a7a",
      transform: `rotate(${wiggle(f, 30, 2, 6, 9)}deg)` }} /></>; } },
  ...Object.keys(PRESETS.picture).filter((k) => !k.startsWith("_")).map((name, i): Item => ({ cat: `${(PRESETS.picture as any)[name].category} picture`, name, node: (f) =>
    name === "grade" ? <PictureFx grade={{ lift: [0.02, 0, -0.02], gamma: [1.05, 1, 0.95], gain: [1.1, 1.02, 0.9], contrast: 0.15, sat: 1.15, temp: 0.4, mix: f < 30 ? 0 : 1 }} frame={f} dur={ITEM}><Pic i={i} /></PictureFx>
      : <PictureFx filters={[{ fx: name }]} frame={f} dur={ITEM} drive={kick(f)}><Pic i={i} /></PictureFx> })),
  { cat: "rhythm", name: "pump + shake", node: (f) => <AbsoluteFill style={{ transform: `translate(${noise1(f, 1) * 4 * kick(f)}px, ${noise1(f, 2) * 4 * kick(f)}px) scale(${1 + 0.04 * kick(f)})` }}><Pic i={4} /></AbsoluteFill> },
];
export const FX_CATALOG_TOTAL = items.length * ITEM;

const Label: React.FC<{ cat: string; name: string; i: number }> = ({ cat, name, i }) => (
  <div style={{ position: "absolute", top: 110, left: 70, right: 70, fontFamily: "Inter", color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,.8)" }}>
    <div style={{ fontSize: 26, letterSpacing: 5, textTransform: "uppercase", opacity: 0.75 }}>{String(i + 1).padStart(2, "0")} · {cat}</div>
    <div style={{ fontSize: 64, fontWeight: 800 }}>{name}</div>
  </div>
);
export const FxCatalog: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {items.map((it, i) => (
        <Sequence key={i} from={i * ITEM} durationInFrames={ITEM}>
          <Local node={it.node} /><Grade plan={{ look: { floor: "#06070d" } } as any} /><Label cat={it.cat} name={it.name} i={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const Local: React.FC<{ node: (f: number) => React.ReactNode }> = ({ node }) => <AbsoluteFill>{node(useCurrentFrame())}</AbsoluteFill>;
