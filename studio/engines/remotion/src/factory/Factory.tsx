// THE factory composition (FACTORY.md): one component draws every episode from its plan (lib/factory.mjs → public/factory/<episode>/plan.json).
// Props: { episode }. Length, shots, captions and sound all come from the plan; nothing here is per-film.
import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Freeze, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Transition, TRANSITIONS } from "./fx/transitions";
import { FxLayer } from "./fx/layers";
import { FxMap, bassAt, highAt, kickAt, midAt } from "./fx/rhythm";
import { loadFonts } from "./fonts";
import { SHOTS } from "./shots";
import { Card, Headline, Note, Sub, Tag } from "./overlays";
import { Captions } from "./captions";
import { Grade } from "./grade";
import { SLOT } from "./safe";
import type { Plan, Shot } from "./types";

type Props = { episode: string; plan?: Plan; map?: FxMap | null };

export const calculateFactoryMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const plan: Plan = props.plan || (await (await fetch(staticFile(`factory/${props.episode}/plan.json`))).json());
  const map: FxMap | null = props.map ?? (plan.fxmap ? await (await fetch(staticFile(plan.base + plan.fxmap))).json() : null);
  return { durationInFrames: plan.total, fps: plan.fps, width: plan.width, height: plan.height, props: { ...props, plan, map } };
};

const Overlays: React.FC<{ shot: Shot; plan: Plan }> = ({ shot, plan }) => {
  const t = useCurrentFrame() / plan.fps, accent = plan.look.accent || "#ff8a7a";
  const sub = shot.sub === undefined ? [] : Array.isArray(shot.sub) ? shot.sub : [shot.sub];
  return (
    <>
      {shot.headline ? <Headline text={shot.headline} accent={accent} t={t} /> : null}
      {shot.tag ? <Tag text={shot.tag} top={shot.headline ? SLOT.tagUnderHeadline.top : SLOT.tag.top} dim={!!shot.headline} /> : null}
      {shot.card ? <Card text={shot.card} label={shot.cardLabel} accent={accent} t={t} /> : null}
      {sub.length ? <Sub lines={sub} t={t} delay={(shot.subFrom ?? 30) / plan.fps} /> : null}
      {shot.note ? <Note text={shot.note} t={t} delay={shot.headline ? 0 : Math.min(2.6, (shot.dur / plan.fps) * 0.5)} /> : null}
      
    </>
  );
};

// One shot as a node: its own Sequence (local time), its overlays and FX layers; `hold` freezes it on one absolute frame (a transition's held edge).
const ShotNode: React.FC<{ shot: Shot; plan: Plan; map: FxMap | null; hold?: number }> = ({ shot, plan, map, hold }) => {
  const Kind = SHOTS[shot.kind];
  const body = (
    <Sequence from={shot.from} durationInFrames={shot.dur} layout="none">
      <AbsoluteFill><Kind shot={shot} plan={plan} /></AbsoluteFill>
      <ShotFx shot={shot} map={map} />
      {/* top and bottom shade so white text reads on any picture */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)" }} />
      <Overlays shot={shot} plan={plan} />
    </Sequence>
  );
  return <AbsoluteFill>{hold === undefined ? body : <Freeze frame={hold}>{body}</Freeze>}</AbsoluteFill>;
};
// FX layers on a shot (presets.json "layers"): smoke, haze, lasers, sparks…, each optionally driven by the episode's beat (fxmap of the mix).
const ShotFx: React.FC<{ shot: Shot; map: FxMap | null }> = ({ shot, map }) => {
  const lf = useCurrentFrame(), af = lf + shot.from;
  return <>{(shot.fx || []).map((l, i) => {
    const d = l.drive === "kick" ? kickAt(map, af) : l.drive === "bass" ? bassAt(map, af) : l.drive === "mid" ? midAt(map, af) : l.drive === "high" ? highAt(map, af) : 0;
    return <FxLayer key={i} spec={l} p={lf / Math.max(1, shot.dur)} d={d} />;
  })}</>;
};

export const Factory: React.FC<Props> = ({ plan, map }) => {
  loadFonts();
  const f = useCurrentFrame();
  if (!plan) return <AbsoluteFill style={{ background: "#000" }} />;
  const S = plan.shots, k = Math.max(0, S.findIndex((s) => f >= s.from && f < s.from + s.dur));
  const half = (i: number) => (S[i]?.transition ? Math.floor((S[i].transition!.frames ?? TRANSITIONS[S[i].transition!.type]?.frames ?? 0) / 2) : 0);
  const node = (i: number, hold?: number) => <ShotNode shot={S[i]} plan={plan} map={map ?? null} hold={hold} />;
  let picture: React.ReactNode = node(k);
  // a transition INTO shot j spans [S[j].from - h, S[j].from + h): the outgoing shot holds its last frame, the incoming its first
  const into = (j: number) => { const h = half(j); return j > 0 && h > 0 && f >= S[j].from - h && f < S[j].from + h ? h : 0; };
  const j = into(k + 1) ? k + 1 : into(k) ? k : -1;
  if (j > 0) {
    const h = half(j), p = (f - (S[j].from - h)) / (2 * h);
    const a = f < S[j].from ? node(j - 1) : node(j - 1, S[j].from - 1), b = f < S[j].from ? node(j, S[j].from) : node(j);
    picture = <Transition spec={S[j].transition!} p={p} frame={f} a={a} b={b} />;
  }
  return (
    <AbsoluteFill style={{ background: plan.look.bg || "#000", overflow: "hidden" }}>
      {picture}
      <Grade plan={plan} />
      <Captions plan={plan} map={map ?? null} />
      {plan.audio ? <Audio src={staticFile(plan.base + plan.audio)} /> : null}
    </AbsoluteFill>
  );
};
