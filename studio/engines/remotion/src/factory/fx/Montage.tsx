// Montage — hype edit of action footage on real music (FX.md §3b; plan written by lib/montage.mjs into public/fx/<name>/montage.json).
// Vertical frame: the footage blurred behind, a square band of the footage in the middle (2.3× upscale, not 4×), titles above it.
// Every output frame shows source frame spec.srcOf[f] (hook → sped-up build → action with speed ramps → freeze), so picture and sound plan agree.
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Transition, TransitionSpec } from "./transitions";
import { FxLayer, LayerSpec } from "./layers";
import { RGBSplit } from "./filters";
import { Slam } from "./typography";
import { FxMap, kickAt, bassAt, midAt, highAt, pump } from "./rhythm";
import { Grade } from "../grade";
import { clamp01, noise1 } from "./noise";

export type MontageSpec = { name: string; src: string; width: number; height: number; fps: number; total: number; accent: string; drop: number;
  band: { y: number; aspect: number }; srcOf: number[]; hit: number[]; beat: FxMap; ramps: { at: number; h: number }[];
  transitions: (TransitionSpec & { at: number })[]; layers: (LayerSpec & { from: number; to: number })[]; titles: { text: string; from: number; to: number; style: string }[];
  overlays?: { img: string; from: number; to: number; kind: "burst" | "pop" }[] };
type Props = { name: string; spec?: MontageSpec };

export const calculateMontageMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const spec: MontageSpec = props.spec || (await (await fetch(staticFile(`fx/${props.name}/montage.json`))).json());
  return { durationInFrames: spec.total, fps: spec.fps, width: spec.width, height: spec.height, props: { ...props, spec } };
};

let fontOk = false;
const useLalezar = () => {
  if (fontOk || typeof document === "undefined") return; fontOk = true;
  const h = delayRender("Lalezar");
  new FontFace("Lalezar", `url(${staticFile("fonts/Lalezar-Regular.ttf")})`).load().then((x) => { document.fonts.add(x); continueRender(h); }, () => continueRender(h));
};

const drive = (m: FxMap, k: string | null | undefined, f: number) => (k === "kick" ? kickAt(m, f) : k === "bass" ? bassAt(m, f) : k === "mid" ? midAt(m, f) : k === "high" ? highAt(m, f) : 0);
const bell = (f: number, at: number, h: number) => (Math.abs(f - at) >= h ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * (f - at)) / h));

export const Montage: React.FC<Props> = ({ spec }) => {
  useLalezar();
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig();
  if (!spec) return <AbsoluteFill style={{ background: "#000" }} />;
  const src = staticFile(spec.src), at = (n: number) => spec.srcOf[Math.max(0, Math.min(spec.total - 1, n))];
  const frame = (n: number, style: React.CSSProperties = {}) => (
    // Freeze(n) alone clamps n to this composition's length (the montage is shorter than its source): freeze at 0 and trim the source instead
    <Freeze frame={0}><OffthreadVideo src={src} muted trimBefore={n} style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} /></Freeze>
  );
  const after = f >= spec.drop, hit = spec.hit[f] ?? 0, kick = kickAt(spec.beat, f);
  const slow = spec.ramps.reduce((m, r) => Math.max(m, bell(f, r.at, r.h)), 0);
  // band motion: punch on the music's kick (stronger after the drop), punch on the footage's hits, a slow push inside each ramp, shake on hits
  const z = pump(spec.beat, f, after ? 0.045 : 0.018) * (1 + 0.07 * hit) * (1 + 0.09 * slow);
  const sh = (after ? 10 : 3) * Math.max(hit, kick * 0.6) ** 2, sx = noise1(f * 0.9, 11) * sh, sy = noise1(f * 0.9, 23) * sh;
  const bw = W, bh = Math.round(W / spec.band.aspect), top = Math.round(spec.band.y * H - bh / 2);
  const tr = spec.transitions.find((t) => { const h = (t.frames ?? 10) / 2; return f >= t.at - h && f < t.at + h; });
  let pic: React.ReactNode = frame(at(f));
  if (tr) { const h = (tr.frames ?? 10) / 2; pic = <Transition spec={tr} p={(f - (tr.at - h)) / (2 * h)} frame={f} a={frame(at(Math.min(f, tr.at - 1)))} b={frame(at(Math.max(f, tr.at)))} />; }
  const split = Math.max(hit > 0.35 ? hit * 9 : 0, slow > 0.85 ? 4 : 0);
  const glow = 0.35 + 0.65 * Math.max(kick, hit);
  return (
    <AbsoluteFill style={{ background: "#07070a", overflow: "hidden" }}>
      {/* the footage, blurred and dark, behind everything (fills the tall frame without upscaling the band) */}
      <AbsoluteFill style={{ transform: `scale(${1.25 * (1 + 0.02 * kick)})`, filter: "blur(38px) brightness(.42) saturate(1.3)" }}>{frame(at(f))}</AbsoluteFill>
      {/* the band */}
      <div style={{ position: "absolute", left: 0, top, width: bw, height: bh, overflow: "hidden", transform: `translate(${sx}px, ${sy}px)`,
        boxShadow: `0 0 ${40 + 60 * glow}px rgba(0,0,0,.75)` }}>
        <AbsoluteFill style={{ transform: `scale(${z})` }}>{split > 0.5 ? <RGBSplit px={split}>{pic}</RGBSplit> : pic}</AbsoluteFill>
        <AbsoluteFill style={{ background: "#fff", opacity: 0.2 * hit * hit, mixBlendMode: "screen" }} />
      </div>
      {/* accent edges that flash with the beat */}
      {[top - 3, top + bh - 3].map((y, i) => (
        <div key={i} style={{ position: "absolute", left: 0, width: W, top: y + sy, height: 6, background: spec.accent, opacity: after ? glow : 0.35,
          boxShadow: `0 0 ${18 + 40 * glow}px ${spec.accent}` }} />
      ))}
      {spec.layers.filter((l) => f >= l.from && f < l.to).map((l, i) => {
        const p = clamp01((f - l.from) / Math.max(1, l.to - l.from)), fade = clamp01(Math.min(f - l.from, l.to - f) / 10);
        return <AbsoluteFill key={i} style={{ opacity: fade }}><FxLayer spec={l} p={p} d={drive(spec.beat, l.drive, f)} /></AbsoluteFill>;
      })}
      {(spec.overlays ?? []).filter((o) => f >= o.from && f < o.to).map((o, i) => {
        const p = (f - o.from) / (o.to - o.from), burst = o.kind === "burst";
        const op = burst ? (1 - p) ** 1.5 * (0.7 + 0.3 * noise1(f * 2.1, 5 + i)) : (1 - p) ** 2;
        return <AbsoluteFill key={`o${i}`} style={{ mixBlendMode: "screen", opacity: op, transform: `translateY(${(spec.band.y - 0.47) * H}px) scale(${burst ? 1 + 0.3 * p : 0.75 + 0.6 * Math.sqrt(p)})` }}>
          <Img src={staticFile(o.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>;
      })}
      {spec.titles.map((t, i) => (
        <Sequence key={i} from={t.from} durationInFrames={Math.max(1, t.to - t.from)} layout="none">
          <div style={{ position: "absolute", inset: 0, direction: "rtl", opacity: clamp01((t.to - f) / 4) }}>
            <Slam text={t.text} font="Lalezar" size={100} top={Math.round(top * 0.38)} color="#fff" />
          </div>
        </Sequence>
      ))}
      <Grade plan={{ look: { floor: "#08070a" } } as any} />
    </AbsoluteFill>
  );
};
