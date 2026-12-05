// THE factory composition (FACTORY.md): one component draws every episode from its plan (lib/factory.mjs → public/factory/<episode>/plan.json).
// Props: { episode }. Length, shots, captions and sound all come from the plan; nothing here is per-film.
import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "./fonts";
import { SHOTS } from "./shots";
import { Card, Headline, Note, Sub, Tag } from "./overlays";
import { Captions } from "./captions";
import { Grade } from "./grade";
import { SLOT } from "./safe";
import { Atmosphere } from "./fx/Atmosphere";
import { TypeFx } from "./fx/TypeFx";
import { TransitionCanvas } from "./fx/TransitionCanvas";
import { transitions } from "./fx/presets";
import { enterTransition } from "./fx/transition";
import { DepthParallax } from "./fx/DepthParallax";
import { sampleBeat, clamp, shake } from "./fx/core";
import type { Plan, Shot } from "./types";

type Props = { episode: string; plan?: Plan };

export const calculateFactoryMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const plan: Plan = props.plan || (await (await fetch(staticFile(`factory/${props.episode}/plan.json`))).json());
  if (plan.beatTrack && !plan.beatMap) {
    const response = await fetch(staticFile(plan.base + plan.beatTrack));
    if (!response.ok) throw new Error("Missing factory beat map");
    plan.beatMap = await response.json();
  }
  return { durationInFrames: plan.total, fps: plan.fps, width: plan.width, height: plan.height, props: { ...props, plan } };
};

const Overlays: React.FC<{ shot: Shot; plan: Plan }> = ({ shot, plan }) => {
  const frame = useCurrentFrame(), t = frame / plan.fps, accent = plan.look.accent || "#ff8a7a";
  const sub = shot.sub === undefined ? [] : Array.isArray(shot.sub) ? shot.sub : [shot.sub];
  return (
    <>
      {shot.headline ? shot.fx?.typography ?
        <TypeFx name={shot.fx.typography} text={shot.headline} color={accent}
          bass={sampleBeat(plan.beatMap, shot.from + frame, plan.fps).bass}
          words={shot.fx.typography === 'karaoke_word_sweep' ? plan.words?.filter(w => w.scene === shot.scene && w.from >= shot.from && w.to <= shot.from + shot.dur).map(w => ({text:w.text,from:w.from-shot.from,to:w.to-shot.from})) : undefined}
          matte={shot.fx.matte ? staticFile(plan.base + shot.fx.matte) : undefined} /> :
        <Headline text={shot.headline} accent={accent} t={t} /> : null}
      {shot.tag ? <Tag text={shot.tag} top={shot.headline ? SLOT.tagUnderHeadline.top : SLOT.tag.top} dim={!!shot.headline} /> : null}
      {shot.card ? <Card text={shot.card} label={shot.cardLabel} accent={accent} t={t} /> : null}
      {sub.length ? <Sub lines={sub} t={t} delay={(shot.subFrom ?? 30) / plan.fps} /> : null}
      {shot.note ? <Note text={shot.note} t={t} delay={shot.headline ? 0 : Math.min(2.6, (shot.dur / plan.fps) * 0.5)} /> : null}
      
    </>
  );
};

const ShotPicture: React.FC<{shot: Shot; plan: Plan}> = ({shot, plan}) => {
  const frame = useCurrentFrame(), Kind = SHOTS[shot.kind], opts = shot.fx;
  const beat = sampleBeat(plan.beatMap, shot.from + frame, plan.fps);
  const id = opts?.transition;
  const gpu = id && opts?.fromStill && opts.toStill && Object.hasOwn(transitions, id) && frame < transitions[id].frames;
  const effects = opts && !gpu ? enterTransition(opts, frame) : null;
  const [x, y] = shake(frame, Math.min(12, Math.max(0, opts?.shakePx || 0)));
  const pump = 1 + Math.min(.07, Math.max(0, opts?.kickPump || 0)) * clamp(beat.bass) +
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
    {opts ? <Atmosphere opts={opts} frame={frame} fps={plan.fps} bass={beat.bass}
      overlay={opts.overlay ? staticFile(plan.base + opts.overlay) : undefined} /> : null}
  </AbsoluteFill>;
};

export const Factory: React.FC<Props> = ({ plan }) => {
  loadFonts();
  if (!plan) return <AbsoluteFill style={{ background: "#000" }} />;
  return (
    <AbsoluteFill style={{ background: plan.look.bg || "#000" }}>
      {plan.shots.map((s, i) => {
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
            <ShotPicture shot={s} plan={plan} />
            {/* grade: top and bottom shade so white text reads on any picture */}
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)" }} />
            <Overlays shot={s} plan={plan} />
          </Sequence>
        );
      })}
      <Grade plan={plan} />
      <Captions plan={plan} />
      {plan.audio ? <Audio src={staticFile(plan.base + plan.audio)} /> : null}
    </AbsoluteFill>
  );
};
