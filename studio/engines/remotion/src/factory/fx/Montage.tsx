// Montage — hype edit of action footage on real music (FX.md §3b; plan written by lib/montage.mjs into public/fx/<name>/montage.json).
// Vertical frame: the footage blurred behind, a square band of the footage in the middle (2.3× upscale, not 4×), titles above it.
// Every output frame shows source frame spec.srcOf[f] (hook → sped-up build → action with speed ramps → freeze), so picture and sound plan agree.
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Transition, TransitionSpec } from "./transitions";
import { FxLayer, LayerSpec } from "./layers";
import { RGBSplit } from "./filters";
import { Slam } from "./typography";
import { LightSweep } from "./lighting";
import { FxMap, kickAt, bassAt, midAt, highAt, pump } from "./rhythm";
import { Grade } from "../grade";
import { clamp01, noise1 } from "./noise";

export type MontageSpec = { name: string; src: string; width: number; height: number; fps: number; total: number; accent: string; drop: number;
  band: { y: number; aspect: number }; srcOf: number[]; hit: number[]; beat: FxMap; ramps: { at: number; h: number }[];
  transitions: (TransitionSpec & { at: number; to?: number })[]; layers: (LayerSpec & { from: number; to: number })[];
  titles: { text: string; from: number; to: number; style: string; pulse?: boolean }[];
  overlays?: { img: string; from: number; to: number; kind: "burst" | "pop"; opacity?: number; scale?: number; mask?: "edges" }[];
  smooth?: { file: string; from: number; to: number; factor: number }[]; punches?: number[]; fine?: ({ clip: number; k: number } | null)[] };
// Shorts text band (lib/youtube.mjs SHORTS_SAFE): x 48–888 (the right column is the like/comment buttons), y 288–1248
const SAFE = { left: 48, top: 300, width: 840 };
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
  const punch = (spec.punches ?? []).reduce((m, p) => (f >= p ? Math.max(m, Math.exp(-(f - p) / 3.5)) : m), 0);
  const z = pump(spec.beat, f, after ? 0.045 : 0.018) * (1 + 0.07 * hit) * (1 + 0.09 * slow) * (1 + 0.11 * punch);
  const sh = (after ? 10 : 3) * Math.max(hit, kick * 0.6) ** 2, sx = noise1(f * 0.9, 11) * sh, sy = noise1(f * 0.9, 23) * sh;
  const bw = W, bh = Math.round(W / spec.band.aspect), top = Math.round(spec.band.y * H - bh / 2);
  const tr = spec.transitions.find((t) => { const h = (t.frames ?? 10) / 2; return f >= t.at - h && f < t.at + h; });
  // inside a ramp, read the optical-flow clip (3 frames per source frame) instead of repeating source frames
  const picAt = (g: number) => { const q = spec.fine?.[g]; const c = q ? spec.smooth?.[q.clip] : null;
    return q && c ? <Freeze frame={0}><OffthreadVideo src={staticFile(c.file)} muted trimBefore={q.k} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Freeze> : frame(at(g)); };
  let pic: React.ReactNode = picAt(f);
  if (tr) { const h = (tr.frames ?? 10) / 2; pic = <Transition spec={tr} p={(f - (tr.at - h)) / (2 * h)} frame={f} a={picAt(Math.min(f, tr.at - 1))} b={tr.to !== undefined ? frame(at(tr.to)) : picAt(Math.max(f, tr.at))} />; }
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
        <AbsoluteFill style={{ background: "#fff", opacity: 0.2 * hit * hit + 0.12 * punch, mixBlendMode: "screen" }} />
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
        // each pop is turned and mirrored differently so repeats never look copied
        const rot = burst ? 0 : [0, 38, -27, 64, -51][i % 5], flip = !burst && i % 2 ? -1 : 1, k = (o.scale ?? 1) * (burst ? 1 + 0.3 * p : 0.75 + 0.6 * Math.sqrt(p));
        // mask "edges": the centre of the band (crosshair, the hit) stays clean; the light lives at the edges (Grok review 2026-12-05)
        const ring = "radial-gradient(ellipse 42% 30% at 50% 52.6%, transparent 55%, #000 100%)";
        const edge = o.mask === "edges" ? { WebkitMaskImage: ring, maskImage: ring } : {};
        return <AbsoluteFill key={`o${i}`} style={{ mixBlendMode: "screen", opacity: op * (o.opacity ?? 1), ...edge }}>
          <AbsoluteFill style={{ transform: `translateY(${(spec.band.y - 0.47) * H}px) rotate(${rot}deg) scale(${flip * k}, ${k})` }}>
            <Img src={staticFile(o.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
        </AbsoluteFill>;
      })}
      {spec.titles.map((t, i) => (
        // a title that starts the film is already landing on frame 0 (the hook must be readable on the first frame)
        <Sequence key={i} from={t.from === 0 ? -8 : t.from} durationInFrames={Math.max(1, t.to - t.from + (t.from === 0 ? 8 : 0))} layout="none">
          <div style={{ position: "absolute", inset: 0, direction: "rtl", opacity: clamp01((t.to - f) / 4),
            transform: t.pulse ? `scale(${1 + 0.05 * kick})` : undefined, transformOrigin: `${SAFE.left + SAFE.width / 2}px ${SAFE.top + 70}px` }}>
            <Slam text={t.text} font="Lalezar" size={78} top={SAFE.top} left={SAFE.left} width={SAFE.width} color="#fff" />
          </div>
          {t.pulse ? <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top - 10, width: SAFE.width, height: 170, overflow: "hidden", mixBlendMode: "overlay" }}>
            <LightSweep p={clamp01((f - t.from) / Math.max(1, t.to - t.from))} opacity={0.9} />
          </div> : null}
        </Sequence>
      ))}
      <Grade plan={{ look: { floor: "#08070a" } } as any} />
    </AbsoluteFill>
  );
};
