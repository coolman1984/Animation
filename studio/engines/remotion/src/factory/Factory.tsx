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
import type { Plan, Shot } from "./types";

type Props = { episode: string; plan?: Plan };

export const calculateFactoryMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const plan: Plan = props.plan || (await (await fetch(staticFile(`factory/${props.episode}/plan.json`))).json());
  return { durationInFrames: plan.total, fps: plan.fps, width: plan.width, height: plan.height, props: { ...props, plan } };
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

export const Factory: React.FC<Props> = ({ plan }) => {
  loadFonts();
  if (!plan) return <AbsoluteFill style={{ background: "#000" }} />;
  return (
    <AbsoluteFill style={{ background: plan.look.bg || "#000" }}>
      {plan.shots.map((s, i) => {
        const Kind = SHOTS[s.kind];
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
            <AbsoluteFill><Kind shot={s} plan={plan} /></AbsoluteFill>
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
