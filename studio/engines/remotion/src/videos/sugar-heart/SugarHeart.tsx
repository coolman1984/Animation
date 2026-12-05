// "Sugar and your heart" — YouTube Short (1080×1920, 30 fps, ~26 s), V2 (2026-12-05) cut on billy's visual kit and edit plan (Inbox shared/2026-12-05-sugar-heart/visual-upgrade):
// 1 heart key art from the first frame · 2 artery cutaway → blood flow (billy's Blender plates, "medical illustration") · 3 ×2 over the softened heart (CDC) ·
// 4 real footage: plate, movement · 5 takeaway on the warm walk. Hard cuts, no flashes, no sugar inside the body. Timing from timing.json (tools/build_audio.py).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import timing from "./timing.json";

const FPS = 30;
const T = timing as { total: number; scenes: number[]; beats: number[]; lines: { text: string; start: number; end: number }[] };
export const SUGAR_TOTAL = T.total;
const S = T.scenes;
const C = { bg: "#0a0f24", bg2: "#1a1033", red: "#d7263d", deep: "#7a0f22", sugar: "#f4f7ff", gold: "#ffc56b", teal: "#5ce1c6" };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ss = (x: number) => { const u = clamp(x); return u * u * u * (u * (u * 6 - 15) + 10); };   // smootherstep
/** heartbeat envelope at time t: lub (1.0) + dub (0.55), fast attack, ~0.18 s decay */
const pulse = (t: number) => {
  let p = 0;
  for (const b of T.beats) { const d = t - b; if (d >= 0 && d < 0.6) p += Math.exp(-d / 0.09) + 0.55 * (d > 0.17 ? Math.exp(-(d - 0.17) / 0.08) : 0); }
  return Math.min(1.3, p);
};
const sceneAt = (f: number) => { let i = 0; for (let k = 0; k < S.length; k++) if (f >= S[k]) i = k; return i; };

// ---------- fonts (OFL: Inter, Geist; public/fonts)
const fontHandle = typeof document !== "undefined" ? delayRender("fonts") : 0;
if (typeof document !== "undefined") {
  Promise.all([new FontFace("Inter", `url(${staticFile("fonts/Inter-latin.woff2")})`, { weight: "100 900" }).load(),
    new FontFace("Geist", `url(${staticFile("fonts/Geist-500-latin.woff2")})`, { weight: "500" }).load()])
    .then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(fontHandle); }, () => continueRender(fontHandle));
}

const rand = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// ---------- scene 4: "×2" assembled from sugar grains
const textPoints = (txt: string, n: number) => {
  const c = document.createElement("canvas"); c.width = 400; c.height = 240; const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.font = "900 210px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 200, 128);
  const d = g.getImageData(0, 0, 400, 240).data, pts: [number, number][] = [];
  for (let y = 0; y < 240; y += 3) for (let x = 0; x < 400; x += 3) if (d[(y * 400 + x) * 4 + 3] > 128) pts.push([(x - 200) / 70, -(y - 120) / 70]);
  return Array.from({ length: n }, (_, i) => pts[Math.floor(rand(i, 40) * pts.length)] ?? [0, 0]);
};
const Times2: React.FC<{ t: number }> = ({ t }) => {
  const pts = useMemo(() => textPoints("×2", 900), []);
  const p = pulse(t);
  return (
    <group scale={0.5 * (1 + 0.04 * p)} position={[0, 0.75, 0]}>
      {pts.map(([x, y], i) => {
        const k = ss((t - rand(i, 41) * 0.5) / 1.1), sx = (rand(i, 42) - 0.5) * 9, sy = (rand(i, 43) - 0.5) * 14, sz = (rand(i, 44) - 0.5) * 6;
        return <mesh key={i} position={[sx + (x - sx) * k, sy + (y - sy) * k, sz * (1 - k)]} rotation={[i + t, i * 2, 0]} scale={0.05}><octahedronGeometry /><meshStandardMaterial color={i % 7 ? C.sugar : C.red} emissive={i % 7 ? "#ffffff" : C.red} emissiveIntensity={0.25 + 0.4 * p} /></mesh>;
      })}
    </group>
  );
};

// ---------- 2D overlays
const Ecg: React.FC<{ t: number; broken: number; color: string }> = ({ t, broken, color }) => {
  const W = 900, pts: string[] = [];
  for (let x = 0; x <= W; x += 6) {
    const tt = t - (W - x) / 300; let y = 0;
    for (const b of T.beats) {
      const k = T.beats.indexOf(b), skip = broken > 0.3 && k % 3 === 1, jit = broken * (k % 4 === 0 ? 0.06 : 0);
      const d = tt - b - jit; if (skip) continue;
      y += -70 * Math.exp(-(((d - 0.02) / 0.012) ** 2)) + 22 * Math.exp(-(((d + 0.03) / 0.015) ** 2)) + 26 * Math.exp(-(((d + 0.06) / 0.012) ** 2)) - 14 * Math.exp(-(((d - 0.25) / 0.05) ** 2));
    }
    y += broken * 6 * Math.sin(tt * 37);
    pts.push(`${x},${100 + y}`);
  }
  return <svg width={W} height={200} style={{ position: "absolute", left: 90, top: 1340 }}><polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} /></svg>;
};
const Caption: React.FC<{ f: number }> = ({ f }) => {
  // ≤ 5 words a chunk, timed by letters inside each spoken line
  const t = f / FPS;
  for (const l of T.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.25) continue;
    const words = l.text.split(" "), chunks: string[][] = []; let cur: string[] = [];
    const weak = /^(a|an|the|to|of|in|and|or|your|every|that|is)$/i;
    for (const w of words) { cur.push(w); if (/[,.?]$/.test(w)) { chunks.push(cur); cur = []; } else if (cur.length === 5) { const tail = weak.test(w) ? [cur.pop()!] : []; chunks.push(cur); cur = tail; } }
    if (cur.length) chunks.push(cur);
    const n = chunks.reduce((a, c) => a + c.join(" ").length, 0); let acc = 0;
    for (const c of chunks) {
      const a = l.start + ((l.end - l.start) * acc) / n; acc += c.join(" ").length; const b = l.start + ((l.end - l.start) * acc) / n;
      if (t >= a - 0.05 && t < b + 0.05) {
        const k = clamp((t - a + 0.05) / 0.12);
        return <div style={{ position: "absolute", top: 1010, left: 140, width: 800, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 70, lineHeight: 1.15, color: "#fff", letterSpacing: -1,
          textShadow: "0 4px 18px rgba(0,0,0,.65), 0 0 2px #000", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{c.join(" ").replace(/[,.]$/, "")}</div>;
      }
    }
  }
  return null;
};

const Tag: React.FC<{ text: string; top?: number; color?: string }> = ({ text, top = 300, color = "rgba(255,255,255,.8)" }) => (
  <div style={{ position: "absolute", top, left: 105, fontFamily: "Geist", fontSize: 28, letterSpacing: 4, textTransform: "uppercase", color, textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>{text}</div>
);
const BG = "radial-gradient(ellipse at 50% 40%, #2a0a1e 0%, #12040c 70%)";
/** one Blender plate frame (540×960 PNG with alpha, shown at 1080×1920) */
const Video: React.FC<{ src: string; rate?: number; from?: number; style?: React.CSSProperties }> = ({ src, rate = 1, from = 0, style }) => (
  <AbsoluteFill style={{ background: "#000" }}><OffthreadVideo src={staticFile(src)} playbackRate={rate} startFrom={from} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} /></AbsoluteFill>
);
const Habit: React.FC<{ text: string; t: number }> = ({ text, t }) => (
  <div style={{ position: "absolute", left: 105, top: 1240, opacity: clamp(t / 0.3), transform: `translateY(${(1 - ss(t / 0.4)) * 16}px)` }}>
    <div style={{ width: 44, height: 4, background: "#ff8a7a", marginBottom: 14 }} />
    <div style={{ fontFamily: "Geist", fontSize: 24, letterSpacing: 4, color: "rgba(255,255,255,.85)", textTransform: "uppercase" }}>Daily habits</div>
    <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 58, color: "#fff", letterSpacing: -1, textShadow: "0 3px 16px rgba(0,0,0,.6)" }}>{text}</div>
  </div>
);
const Stage: React.FC<{ children: React.ReactNode; cam: [number, number, number]; fov?: number; look?: [number, number, number] }> = ({ children, cam, fov = 35, look = [0, 0, 0] }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ fov, position: cam, near: 0.05, far: 200 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    onCreated={({ camera }) => camera.lookAt(...look)}>
    <CamAim cam={cam} look={look} />
    <ambientLight intensity={0.35} />
    <directionalLight position={[3, 5, 4]} intensity={2.4} color={"#fff1e6"} />
    <directionalLight position={[-4, -2, 2]} intensity={1.1} color={"#7aa2ff"} />
    <pointLight position={[0, 0, 3]} intensity={6} color={"#ff4d6d"} distance={8} />
    {children}
  </ThreeCanvas>
);
import { useThree } from "@react-three/fiber";
const CamAim: React.FC<{ cam: [number, number, number]; look: [number, number, number] }> = ({ cam, look }) => {
  const { camera } = useThree(); camera.position.set(...cam); camera.lookAt(...look); camera.updateMatrixWorld(); return null;
};

const Still: React.FC<{ src: string; k: number; filter?: string }> = ({ src, k, filter }) => (
  <AbsoluteFill style={{ background: "#12040c", overflow: "hidden" }}><Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${k})`, filter }} /></AbsoluteFill>
);
export const SugarHeart: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, sc = sceneAt(f), lf = f - S[sc], ts = lf / FPS, len = (S[sc + 1] ?? T.total) - S[sc];
  const p = pulse(t);
  let scene: React.ReactNode = null, overlay: React.ReactNode = null;
  if (sc === 0) {          // hook: the heart from the first frame, 2 % push, a faint beat
    scene = <Still src="sugar-heart/v2/hero.jpg" k={1.0 + 0.02 * (lf / len) + 0.005 * p} />;
    overlay = <><div style={{ position: "absolute", top: 230, left: 105, width: 870, fontFamily: "Inter", fontWeight: 800, fontSize: 66, lineHeight: 1.08, color: "#fff", letterSpacing: -1.5, textShadow: "0 3px 18px rgba(0,0,0,.6)" }}>What high blood sugar does to your <span style={{ color: "#ff8a7a" }}>heart</span></div>
      <Tag text="Illustration" top={1450} color="rgba(255,255,255,.55)" /></>;
  } else if (sc === 1) {   // over time: artery cutaway, then the flow inside (billy's Blender plates)
    scene = lf < 82 ? <Sequence from={S[1]} layout="none"><Video src="sugar-heart/v2/cutaway.mp4" /></Sequence> : <Sequence from={S[1] + 82} layout="none"><Video src="sugar-heart/v2/flow.mp4" /></Sequence>;
    overlay = <Tag text={lf < 82 ? "Medical illustration · artery" : "Medical illustration · blood flow"} top={230} />;
  } else if (sc === 2) {   // ×2 card over the softened heart
    scene = <><Still src="sugar-heart/v2/hero.jpg" k={1.12 + 0.03 * (lf / len)} filter="blur(14px) brightness(.4)" />
      <AbsoluteFill><Stage cam={[0, 0, 7.5 - 0.6 * ss(lf / len)]}><Times2 t={ts} /></Stage></AbsoluteFill></>;
    overlay = <>
      <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 54, color: "#fff", opacity: clamp((ts - 1.0) / 0.4) }}>the risk of heart disease</div>
      <div style={{ position: "absolute", top: 1320, width: "100%", textAlign: "center", fontFamily: "Geist", fontSize: 28, color: "rgba(255,255,255,.7)", opacity: clamp((ts - 1.2) / 0.4) }}>vs. people without diabetes · Source: CDC</div></>;
  } else if (sc === 3) {   // real life: the plate, then movement
    if (lf < 90) { scene = <Sequence from={S[3]} layout="none"><Video src="sugar-heart/v2/meal.mp4" /></Sequence>; overlay = <Habit text="A balanced plate" t={ts} />; }
    else { scene = <Sequence from={S[3] + 90} layout="none"><Video src="sugar-heart/v2/move.mp4" /></Sequence>; overlay = <Habit text="Move in ways that suit you" t={(lf - 90) / FPS} />; }
  } else {                 // takeaway on the warm walk, ends clean
    scene = <Still src="sugar-heart/v2/walk.jpg" k={1.02 + 0.03 * (lf / len)} />;
    overlay = <div style={{ position: "absolute", top: 1450, left: 105, width: 870, fontFamily: "Geist", fontSize: 24, color: "rgba(255,255,255,.75)", opacity: clamp((ts - 2.6) / 0.4) }}>Not medical advice · Source: CDC, “Diabetes and Your Heart”</div>;
  }
  return (
    <AbsoluteFill style={{ background: "#12040c" }}>
      {scene}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 45%, rgba(0,0,0,.5) 100%)" }} />
      {overlay}
      <Caption f={f} />
    </AbsoluteFill>
  );
};
