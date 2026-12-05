// THE factory composition (FACTORY.md): one component draws every episode from its plan (lib/factory.mjs → public/factory/<episode>/plan.json).
// Props: { episode }. Length, shots, captions and sound all come from the plan; nothing here is per-film.
import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Freeze, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Transition, TRANSITIONS } from "./fx/transitions";
import { PictureFx } from "./fx/picture";
import { FxLayer } from "./fx/layers";
import { FxMap, bassAt, highAt, kickAt, midAt } from "./fx/rhythm";
import { loadFonts } from "./fonts";
import { SHOTS } from "./shots";
import { Card, Headline, Note, Sub, Tag } from "./overlays";
import { Captions } from "./captions";
import { Grade } from "./grade";
import { SLOT } from "./safe";
import { Atmosphere } from "./fx/ShotAtmosphere";
import { TypeFx } from "./fx/TypeFx";
import { TransitionCanvas } from "./fx/TransitionCanvas";
import { transitions } from "./fx/presets";
import { enterTransition } from "./fx/transition";
import { DepthParallax } from "./fx/DepthParallax";
import { sampleBeat, clamp, shake } from "./fx/core";
import type { Plan, Shot } from "./types";

type Props = { episode: string; plan?: Plan; map?: FxMap | null };

export const calculateFactoryMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const plan: Plan = props.plan || (await (await fetch(staticFile(`factory/${props.episode}/plan.json`))).json());
  if (plan.beatTrack && !plan.beatMap) {
    const response = await fetch(staticFile(plan.base + plan.beatTrack));
    if (!response.ok) throw new Error("Missing factory beat map");
    plan.beatMap = await response.json();
  }
  const map: FxMap | null = props.map ?? (plan.fxmap ? await (await fetch(staticFile(plan.base + plan.fxmap))).json() : null);
  return { durationInFrames: plan.total, fps: plan.fps, width: plan.width, height: plan.height, props: { ...props, plan, map } };
};

const Overlays: React.FC<{ shot: Shot; plan: Plan; map: FxMap | null }> = ({ shot, plan, map }) => {
  const frame = useCurrentFrame(), t = frame / plan.fps, accent = plan.look.accent || "#ff8a7a";
  const sub = shot.sub === undefined ? [] : Array.isArray(shot.sub) ? shot.sub : [shot.sub];
  return (
    <>
      {shot.headline ? shot.pictureFx?.typography ?
        <TypeFx name={shot.pictureFx.typography} text={shot.headline} color={accent}
          bass={plan.beatMap ? sampleBeat(plan.beatMap, shot.from + frame, plan.fps).bass : bassAt(map, shot.from + frame)}
          words={shot.pictureFx.typography === 'karaoke_word_sweep' ? plan.words?.filter(w => w.scene === shot.scene && w.from >= shot.from && w.to <= shot.from + shot.dur).map(w => ({text:w.text,from:w.from-shot.from,to:w.to-shot.from})) : undefined}
          matte={shot.pictureFx.matte ? staticFile(plan.base + shot.pictureFx.matte) : undefined} /> :
        <Headline text={shot.headline} accent={accent} t={t} /> : null}
      {shot.tag ? <Tag text={shot.tag} top={shot.headline ? SLOT.tagUnderHeadline.top : SLOT.tag.top} dim={!!shot.headline} /> : null}
      {shot.card ? <Card text={shot.card} label={shot.cardLabel} accent={accent} t={t} /> : null}
      {sub.length ? <Sub lines={sub} t={t} delay={(shot.subFrom ?? 30) / plan.fps} /> : null}
      {shot.note ? <Note text={shot.note} t={t} delay={shot.headline ? 0 : Math.min(2.6, (shot.dur / plan.fps) * 0.5)} /> : null}
      
    </>
  );
};

const ShotPicture: React.FC<{shot: Shot; plan: Plan; map: FxMap | null}> = ({shot, plan, map}) => {
  const frame = useCurrentFrame(), Kind = SHOTS[shot.kind], opts = shot.pictureFx;
  const absolute = shot.from + frame;
  const bass = plan.beatMap ? sampleBeat(plan.beatMap, absolute, plan.fps).bass : bassAt(map, absolute);
  const kick = plan.beatMap ? bass : kickAt(map, absolute);
  const id = opts?.transition;
  const gpu = id && opts?.fromStill && opts.toStill && Object.hasOwn(transitions, id) && frame < transitions[id].frames;
  const effects = opts && !gpu ? enterTransition(opts, frame) : null;
  const [x, y] = shake(frame, Math.min(12, Math.max(0, opts?.shakePx || 0)));
  const pump = 1 + Math.min(.07, Math.max(0, opts?.kickPump || 0)) * clamp(kick) +
    Math.min(.025, Math.max(Math.abs(x), Math.abs(y)) * .003);
  const activeMotion = pump > 1 || x !== 0 || y !== 0;
  return <AbsoluteFill style={{ overflow: 'hidden' }}>
    <AbsoluteFill style={{ transform: activeMotion ? `scale(${pump}) translate(${x}px,${y}px)` : undefined }}>
      <AbsoluteFill style={effects?.plate}>
        {opts?.depth && shot.kind === 'still' && shot.src ? <DepthParallax frame={frame} amount={opts.depthAmount}
          image={staticFile(plan.base + shot.src)} depth={staticFile(plan.base + opts.depth)}/> : <Kind shot={shot} plan={plan}/>}
      </AbsoluteFill>
    </AbsoluteFill>
    {effects ? <AbsoluteFill style={effects.overlay}/> : null}
    {gpu && id && opts?.fromStill && opts.toStill ? <TransitionCanvas id={id}
      direction={opts.direction} progress={frame / (transitions[id].frames - 1)}
      sources={[staticFile(plan.base + opts.fromStill), staticFile(plan.base + opts.toStill)]}/> : null}
    {opts ? <Atmosphere opts={opts} frame={frame} fps={plan.fps} bass={bass}
      overlay={opts.overlay ? staticFile(plan.base + opts.overlay) : undefined} /> : null}
  </AbsoluteFill>;
};

// One shot as a node: its own Sequence (local time), its overlays and FX layers; `hold` freezes it on one absolute frame (a transition's held edge).
const ShotNode: React.FC<{ shot: Shot; plan: Plan; map: FxMap | null; hold?: number }> = ({ shot, plan, map, hold }) => {
  const body = (
    <Sequence from={shot.from} durationInFrames={shot.dur} layout="none">
      <ShotLook shot={shot} plan={plan} map={map}><ShotPicture shot={shot} plan={plan} map={map} /></ShotLook>
      <ShotFx shot={shot} plan={plan} map={map} />
      {/* top and bottom shade so white text reads on any picture */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)" }} />
      <Overlays shot={shot} plan={plan} map={map} />
    </Sequence>
  );
  return <AbsoluteFill>{hold === undefined ? body : <Freeze frame={hold}>{body}</Freeze>}</AbsoluteFill>;
};
// Picture effects (FX.md §2b–c): shot.filters (glow, halation, rack focus, turbulent displace, echo…) then shot.grade (a Resolve primary node).
const ShotLook: React.FC<{ shot: Shot; plan: Plan; map: FxMap | null; children: React.ReactNode }> = ({ shot, plan, map, children }) => {
  const lf = useCurrentFrame();
  if (!shot.filters?.length && !shot.grade) return <>{children}</>;
  return <PictureFx filters={shot.filters} grade={shot.grade} frame={lf} dur={shot.dur} drive={bassAt(map, shot.from + lf)}>{children}</PictureFx>;
};
// FX layers on a shot (presets.json "layers"): smoke, haze, lasers, sparks…, each optionally driven by the episode's beat (fxmap of the mix).
const ShotFx: React.FC<{ shot: Shot; plan: Plan; map: FxMap | null }> = ({ shot, plan, map }) => {
  const lf = useCurrentFrame(), af = lf + shot.from;
  return <>{(shot.fx || []).map((l, i) => {
    // optional span inside the shot: `at` / `dur` in seconds (a trim path drawn on a word, a burst on a hit)
    const a = l.at !== undefined ? Math.round(Number(l.at) * plan.fps) : 0, e = l.dur !== undefined ? a + Math.round(Number(l.dur) * plan.fps) : shot.dur;
    if (lf < a || lf >= e) return null;
    const d = l.drive === "kick" ? kickAt(map, af) : l.drive === "bass" ? bassAt(map, af) : l.drive === "mid" ? midAt(map, af) : l.drive === "high" ? highAt(map, af) : 0;
    return <FxLayer key={i} spec={l} p={(lf - a) / Math.max(1, e - a)} d={d} />;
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
