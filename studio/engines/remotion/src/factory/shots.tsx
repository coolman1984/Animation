// One component per shot kind (FACTORY.md §2). Every value is f(frame); noise is seeded. New kinds are added here, never inside an episode.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, Loop, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { SketchBars } from "../lib/Sketch";
import { rand, smoother, SAFE, SAFE_W } from "./safe";
import type { Plan, Shot } from "./types";

type P = { shot: Shot; plan: Plan };
const src = (plan: Plan, s: string) => staticFile(plan.base + s);

/** living camera for flat media: push-in / pull-out 3 %, or a slow seeded drift; static only when asked */
const camera = (move: Shot["move"], k: number, seed: number) => {
  if (move === "static") return "none";
  if (move === "pull-out") return `scale(${1.04 - 0.03 * k})`;
  if (move === "drift") return `scale(1.05) translate(${(rand(seed, 1) - 0.5) * 30 * k}px, ${(rand(seed, 2) - 0.5) * 30 * k}px)`;
  return `scale(${1.0 + 0.03 * k})`;
};

export const Still: React.FC<P & { filter?: string; extra?: number }> = ({ shot, plan, filter, extra = 0 }) => {
  const f = useCurrentFrame(), k = f / Math.max(1, shot.dur);
  return (
    <AbsoluteFill style={{ background: plan.look.bg || "#000", overflow: "hidden" }}>
      <Img src={src(plan, shot.src || shot.bg!)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `${camera(shot.move, k, shot.from)}${extra ? ` scale(${1 + extra})` : ""}`, filter }} />
    </AbsoluteFill>
  );
};

// start = seconds into the clip to begin at (trim); loop = the clip's cycle in seconds (a seamless loop like a 60 bpm heartbeat repeats).
export const Plate: React.FC<P> = ({ shot, plan }) => {
  const v = <OffthreadVideo src={src(plan, shot.src!)} playbackRate={shot.rate || 1} muted trimBefore={shot.start ? Math.round(shot.start * plan.fps) : undefined}
    style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shot.loop ? <Loop durationInFrames={Math.max(1, Math.round(shot.loop * plan.fps))} layout="none">{v}</Loop> : v}
    </AbsoluteFill>
  );
};

// ---- number: a figure assembled from particles (the sugar-heart ×2), with a soft 66 bpm pulse
const textPoints = (txt: string, n: number) => {
  const c = document.createElement("canvas"); c.width = 400; c.height = 240; const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.font = "900 210px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 200, 128);
  const d = g.getImageData(0, 0, 400, 240).data, pts: [number, number][] = [];
  for (let y = 0; y < 240; y += 3) for (let x = 0; x < 400; x += 3) if (d[(y * 400 + x) * 4 + 3] > 128) pts.push([(x - 200) / 70, -(y - 120) / 70]);
  return Array.from({ length: n }, (_, i) => pts[Math.floor(rand(i, 40) * pts.length)] ?? [0, 0]);
};
const beat = (t: number, bpm = 66) => { const d = t % (60 / bpm); return Math.exp(-d / 0.09) + 0.55 * (d > 0.17 ? Math.exp(-(d - 0.17) / 0.08) : 0); };
const Aim: React.FC<{ z: number }> = ({ z }) => { const { camera: c } = useThree(); c.position.set(0, 0, z); c.lookAt(0, 0, 0); c.updateMatrixWorld(); return null; };
const Particles: React.FC<{ value: string; t: number; accent: string }> = ({ value, t, accent }) => {
  const pts = useMemo(() => textPoints(value, 900), [value]), p = beat(t);
  return (
    <group scale={0.5 * (1 + 0.04 * p)} position={[0, 0.75, 0]}>
      {pts.map(([x, y], i) => {
        const k = smoother((t - rand(i, 41) * 0.5) / 1.1), sx = (rand(i, 42) - 0.5) * 9, sy = (rand(i, 43) - 0.5) * 14, sz = (rand(i, 44) - 0.5) * 6;
        return <mesh key={i} position={[sx + (x - sx) * k, sy + (y - sy) * k, sz * (1 - k)]} rotation={[i + t, i * 2, 0]} scale={0.05}><octahedronGeometry />
          <meshStandardMaterial color={i % 7 ? "#f4f7ff" : accent} emissive={i % 7 ? "#ffffff" : accent} emissiveIntensity={0.25 + 0.4 * p} /></mesh>;
      })}
    </group>
  );
};
export const NumberShot: React.FC<P> = ({ shot, plan }) => {
  const f = useCurrentFrame(), t = f / plan.fps, k = f / Math.max(1, shot.dur);
  return (
    <AbsoluteFill>
      {shot.bg ? <Still shot={{ ...shot, src: shot.bg, move: "push-in" }} plan={plan} filter="blur(14px) brightness(.4)" extra={0.12} /> : <AbsoluteFill style={{ background: plan.look.bg || "#000" }} />}
      <AbsoluteFill>
        <ThreeCanvas width={plan.width} height={plan.height} camera={{ fov: 35, position: [0, 0, 7.5], near: 0.05, far: 200 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
          <Aim z={7.5 - 0.6 * smoother(k)} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[3, 5, 4]} intensity={2.4} color={"#fff1e6"} />
          <directionalLight position={[-4, -2, 2]} intensity={1.1} color={"#7aa2ff"} />
          <pointLight position={[0, 0, 3]} intensity={6} color={"#ff4d6d"} distance={8} />
          <Particles value={shot.value || "?"} t={t - Math.max(0, (shot.landFrame ?? 48) / plan.fps - 1.6)} accent={"#d7263d"} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- sketch: a hand-drawn bar chart on paper (Rough.js kit)
export const SketchShot: React.FC<P> = ({ shot, plan }) => {
  const f = useCurrentFrame(), p = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${plan.look.paper || "#fbf6ea"} 0%, #efe6d2 100%)` }}>
      <svg width={plan.width} height={plan.height}>
        <SketchBars x={SAFE.left + 25} y={480} w={SAFE_W - 50} h={620} progress={p(4, Math.min(shot.dur - 10, 70))} ink={plan.look.ink || "#1d1b2e"} data={shot.bars || []} max={shot.max} />
      </svg>
    </AbsoluteFill>
  );
};

// ---- title: words on the film's colour
export const TitleShot: React.FC<P> = ({ plan }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${plan.look.bg ? plan.look.bg + "cc" : "#222"} 0%, ${plan.look.bg || "#000"} 75%)` }} />
);

export const SHOTS: Record<Shot["kind"], React.FC<P>> = { still: Still, plate: Plate, number: NumberShot, sketch: SketchShot, title: TitleShot };
