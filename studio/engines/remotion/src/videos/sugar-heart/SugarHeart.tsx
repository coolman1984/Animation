// "Sugar and your heart" — 30 s YouTube Short (1080×1920, 30 fps). One hero object (the heartbeat) through six scenes:
// 1 the heart counts · 2 inside the artery, sugar like sandpaper · 3 cross-section: the wall stiffens, the nerve rhythm breaks ·
// 4 ×2 built from sugar grains (CDC) · 5 the good news: the vessel heals · 6 "Check your number" (loops to scene 1).
// Timing comes from timing.json (tools/build_audio.py): scene starts follow the voice; every pulse sits on a heartbeat of the score.
// Every value is a function of the frame. Real licensed photos (public/sugar-heart, CREDITS.md there): the opening sugar and the three habits in scene 5.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, Img, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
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

// ---------- shared geometry
const heartGeometry = () => {
  const s = new THREE.Shape();
  for (let i = 0; i <= 200; i++) {
    const a = (i / 200) * Math.PI * 2;
    const x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelSegments: 16, bevelSize: 5, bevelThickness: 6, curveSegments: 64 });
  g.center(); g.scale(0.034, 0.034, 0.034); g.computeVertexNormals();
  return g;
};
const rand = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- scene 1 + 6: the heart
const Heart: React.FC<{ t: number; glow: number }> = ({ t, glow }) => {
  const geo = useMemo(heartGeometry, []);
  const p = pulse(t), sc = 1 + 0.07 * p;
  return (
    <group rotation={[0.12, Math.sin(t * 0.5) * 0.35, 0]} scale={[sc, sc * (1 + 0.02 * p), sc]}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color={C.red} emissive={C.deep} emissiveIntensity={0.25 + 0.6 * p * glow} roughness={0.32} clearcoat={1} clearcoatRoughness={0.25} sheen={0.6} sheenColor={"#ff8a9a"} />
      </mesh>
    </group>
  );
};
const Sugar: React.FC<{ t: number; until: number }> = ({ t, until }) => {
  // three sugar cubes falling into frame and dissolving into grains before the heart takes the frame
  const u = clamp(t / until);
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const fall = 2.4 - ss(clamp((t - i * 0.18) / 0.9)) * 2.4, dis = clamp((t - 0.7 - i * 0.1) / 0.8), s = 0.42 * (1 - dis);
        return s > 0.01 ? (
          <mesh key={i} position={[(i - 1) * 0.62, fall - 0.2 + i * 0.05, 0.4 - i * 0.2]} rotation={[0.4 + i, 0.6 + t * 0.4, 0.2 * i]} scale={s}>
            <boxGeometry args={[1, 1, 1, 4, 4, 4]} />
            <meshPhysicalMaterial color={C.sugar} roughness={0.55} transmission={0.25} thickness={0.5} />
          </mesh>
        ) : null;
      })}
      {Array.from({ length: 160 }, (_, i) => {
        const born = 0.75 + rand(i) * 0.9, a = clamp((t - born) / 1.2);
        if (a <= 0 || u >= 1) return null;
        const r = 0.2 + a * (1.2 + rand(i, 1)), th = rand(i, 2) * 6.283 + a * 2;
        return <mesh key={i} position={[Math.cos(th) * r, -0.2 + (rand(i, 3) - 0.5) * 1.4 * a, Math.sin(th) * r * 0.4]} scale={0.03 * (1 - a)}><octahedronGeometry /><meshBasicMaterial color={C.sugar} /></mesh>;
      })}
    </group>
  );
};

// ---------- scene 2: inside the artery
const wallTexture = () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#8e1b2c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${200 + rand(i) * 55},${40 + rand(i, 1) * 50},${60 + rand(i, 2) * 40},${0.08 + rand(i, 3) * 0.12})`; g.beginPath(); g.ellipse(rand(i, 4) * 512, rand(i, 5) * 512, 4 + rand(i, 6) * 26, 2 + rand(i, 7) * 8, rand(i, 8) * 3, 0, 6.283); g.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 6); tx.colorSpace = THREE.SRGBColorSpace; return tx;
};
const Artery: React.FC<{ t: number; scratch: number }> = ({ t, scratch }) => {
  const tex = useMemo(wallTexture, []);
  const p = pulse(t), travel = t * 2.2 + p * 0.25;
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <cylinderGeometry args={[1.6, 1.6, 60, 64, 1, true]} />
        <meshStandardMaterial map={tex} side={THREE.BackSide} roughness={0.5} color={new THREE.Color("#ffffff").lerp(new THREE.Color("#b88a7a"), scratch * 0.5)} emissive={"#3a0610"} emissiveIntensity={0.4 + 0.5 * p} />
      </mesh>
      {Array.from({ length: 70 }, (_, i) => {
        const z = ((rand(i) * 40 + travel * (1 + rand(i, 1) * 0.4)) % 40) - 34, r = 0.3 + rand(i, 2) * 1.0, a = rand(i, 3) * 6.283 + t * 0.3;
        return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, z]} rotation={[rand(i, 4) * 3 + t, rand(i, 5) * 3, 0]} scale={[0.26, 0.09, 0.26]}><sphereGeometry args={[1, 20, 12]} /><meshPhysicalMaterial color={"#e0303f"} roughness={0.35} clearcoat={0.6} /></mesh>;
      })}
      {Array.from({ length: 46 }, (_, i) => {
        const z = ((rand(i, 9) * 40 + travel * 1.15) % 40) - 34, a = rand(i, 10) * 6.283 + Math.sin(t * 3 + i) * 0.2, r = 1.25 + 0.25 * rand(i, 11);
        return <mesh key={`s${i}`} position={[Math.cos(a) * r, Math.sin(a) * r, z]} rotation={[t * 2 + i, t + i, 0]} scale={0.07 + 0.05 * rand(i, 12)}><octahedronGeometry /><meshPhysicalMaterial color={C.sugar} emissive={"#ffffff"} emissiveIntensity={0.35 + 0.5 * p} roughness={0.1} metalness={0.2} /></mesh>;
      })}
    </group>
  );
};

// ---------- scene 3 + 5: cross-section of the vessel
const Section: React.FC<{ t: number; damage: number }> = ({ t, damage }) => {
  const p = pulse(t), inner = 0.95 - 0.42 * damage, outer = 1.55 + 0.05 * p * (1 - damage);
  const wall = new THREE.Color("#e8637a").lerp(new THREE.Color("#7d3a33"), damage);
  return (
    <group rotation={[0.55, 0.0, 0]}>
      <mesh><cylinderGeometry args={[outer, outer, 1.4, 96, 1, true]} /><meshPhysicalMaterial color={wall} roughness={0.45} clearcoat={0.4} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.7, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[inner, outer, 96]} /><meshPhysicalMaterial color={wall.clone().offsetHSL(0, 0, 0.08)} roughness={0.6} side={THREE.DoubleSide} /></mesh>
      <mesh><cylinderGeometry args={[inner, inner, 1.4, 96, 1, true]} /><meshStandardMaterial color={new THREE.Color("#ff9aa8").lerp(new THREE.Color("#a8746a"), damage)} side={THREE.BackSide} roughness={0.7} /></mesh>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[inner * 0.98, inner * 0.98, 0.7, 64]} /><meshPhysicalMaterial color={"#b0122a"} transparent opacity={0.85} roughness={0.2} emissive={"#5a0010"} emissiveIntensity={0.5 * p} /></mesh>
      {Array.from({ length: Math.round(60 * damage) }, (_, i) => {
        const a = rand(i, 20) * 6.283, r = inner + 0.02 + rand(i, 21) * (outer - inner) * 0.5;
        return <mesh key={i} position={[Math.cos(a) * r, 0.71, Math.sin(a) * r]} rotation={[i, i * 2, 0]} scale={0.05}><octahedronGeometry /><meshStandardMaterial color={C.sugar} emissive={"#ffffff"} emissiveIntensity={0.3} /></mesh>;
      })}
      {/* the nerve that keeps the rhythm: a gold strand around the vessel; it flickers and breaks as damage grows */}
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * 6.283, on = rand(i, 30) > damage * 0.75 || damage < 0.15, flick = damage > 0.2 ? 0.5 + 0.5 * Math.sin(t * 22 + i * 3) : 1;
        return on ? <mesh key={`n${i}`} position={[Math.cos(a) * (outer + 0.12), -0.2 + Math.sin(a * 3) * 0.08, Math.sin(a) * (outer + 0.12)]} scale={0.06}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={C.gold} transparent opacity={flick} /></mesh> : null;
      })}
    </group>
  );
};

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
        return <div style={{ position: "absolute", top: 1010, left: 70, width: 800, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 70, lineHeight: 1.15, color: "#fff", letterSpacing: -1,
          textShadow: "0 4px 18px rgba(0,0,0,.65), 0 0 2px #000", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{c.join(" ").replace(/[,.]$/, "")}</div>;
      }
    }
  }
  return null;
};
const Tag: React.FC<{ text: string; top?: number; color?: string }> = ({ text, top = 300, color = "rgba(255,255,255,.75)" }) => (
  <div style={{ position: "absolute", top, left: 70, fontFamily: "Geist", fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color }}>{text}</div>
);

// ---------- scene 5: three real photos (walk, plate, meter), each with a slow push
const PHOTOS = ["sugar-heart/walk.jpg", "sugar-heart/plate.jpg", "sugar-heart/meter.jpg"];
const PhotoSlot: React.FC<{ i: number; label: string; t: number }> = ({ i, label, t }) => {
  const k = ss((t - i * 0.35) / 0.6);
  return (
    <div style={{ position: "absolute", left: 70 + i * 270, top: 1300, width: 250, height: 330, borderRadius: 28, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 60}px)`, boxShadow: "0 18px 40px rgba(0,0,0,.45)", background: "#222" }}>
      <Img src={staticFile(PHOTOS[i])} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.12 - 0.08 * clamp(t / 4)})` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)" }} />
      <div style={{ position: "absolute", bottom: 18, left: 18, right: 18, fontFamily: "Inter", fontWeight: 800, fontSize: 34, color: "#fff" }}>{label}</div>
    </div>
  );
};
// ---------- scene 1 opener: a real photo of sugar cubes, pushing in, then dissolving into the 3D sugar
const SugarPhoto: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ opacity: 1 - ss((t - 1.0) / 0.5), overflow: "hidden" }}>
    <Img src={staticFile("sugar-heart/sugar.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.0 + 0.1 * t})`, filter: `blur(${4 * ss((t - 1.0) / 0.5)}px)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,4,12,.15) 0%, rgba(10,4,12,.55) 100%)" }} />
  </AbsoluteFill>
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

export const SugarHeart: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, sc = sceneAt(f), ts = (f - S[sc]) / FPS, len = ((S[sc + 1] ?? T.total) - S[sc]) / FPS;
  const fadeIn = clamp((f - S[sc]) / 6), push = ss(ts / len);
  const bgGlow = 0.25 + 0.35 * pulse(t);
  let scene: React.ReactNode = null, overlay: React.ReactNode = null;
  if (sc === 0 || sc === 5) {
    const sugar = sc === 0 && ts < 1.7, loopOut = sc === 5 ? clamp((t - (T.total / FPS - 0.9)) / 0.9) : 0;
    scene = <Stage cam={[0, -0.15, 7.4 - 0.9 * push]} look={[0, 0.25, 0]}>{sugar ? <Sugar t={ts} until={1.7} /> : null}{!sugar || ts > 1.35 ? <group scale={sc === 0 ? ss((ts - 1.35) / 0.5) : 1 - 0.3 * loopOut}><Heart t={t} glow={1} /></group> : null}</Stage>;
    if (sc === 0 && ts > 1.4) {
      const n = Math.round(interpolate(ts, [1.4, 3.2], [0, 100000], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" }));
      overlay = <><div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 120, color: "#fff", letterSpacing: -3 }}>{n.toLocaleString("en-US")}</div><div style={{ position: "absolute", top: 480, width: "100%", textAlign: "center", fontFamily: "Geist", fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: "rgba(255,255,255,.75)" }}>beats a day</div></>;
    }
    if (sc === 5) overlay = <><div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 96, color: "#fff", letterSpacing: -2, opacity: clamp(ts / 0.4) }}>Check your number.</div>
      <Ecg t={t} broken={0} color={C.teal} /><div style={{ position: "absolute", bottom: 330, width: "100%", textAlign: "center", fontFamily: "Geist", fontSize: 24, color: "rgba(255,255,255,.6)" }}>Not medical advice · talk to your doctor · sources: CDC, NIDDK</div></>;
  } else if (sc === 1) {
    scene = <Stage cam={[0.2 * Math.sin(ts), 0.1, 2.0 - 1.2 * push]} look={[0, 0, -8]} fov={60}><Artery t={t} scratch={push} /></Stage>;
    overlay = <Tag text="Illustration" />;
  } else if (sc === 2) {
    const dmg = ss(ts / (len * 0.85));
    scene = <Stage cam={[0, 4.6 - 0.6 * push, 8.6 - 1.0 * push]} look={[0, 0.2, 0]}><Section t={t} damage={dmg} /></Stage>;
    overlay = <><Tag text="Vessel wall · nerve" /><Ecg t={t} broken={dmg} color={dmg > 0.4 ? "#ff6b6b" : C.teal} /></>;
  } else if (sc === 3) {
    scene = <Stage cam={[0, 0, 7.5 - 0.6 * push]}><Times2 t={ts} /></Stage>;
    overlay = <><div style={{ position: "absolute", top: 1300, width: "100%", textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 54, color: "#fff", opacity: clamp((ts - 1.2) / 0.4) }}>heart disease or stroke</div>
      <Tag text="People with diabetes" top={330} /><div style={{ position: "absolute", top: 1390, width: "100%", textAlign: "center", fontFamily: "Geist", fontSize: 26, color: "rgba(255,255,255,.6)", opacity: clamp((ts - 1.4) / 0.4) }}>Source: CDC</div></>;
  } else if (sc === 4) {
    const heal = 1 - ss(ts / (len * 0.7));
    scene = <Stage cam={[0, 4.4, 8.4 - 0.8 * push]} look={[0, 0.6, 0]}><Section t={t} damage={0.85 * heal} /></Stage>;
    overlay = <>{["Walk", "Eat well", "Check"].map((l, i) => <PhotoSlot key={l} i={i} label={l} t={ts} />)}<Tag text="The good news" color={C.gold} /></>;
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${sc === 4 || sc === 5 ? "#3a1430" : C.bg2} 0%, ${C.bg} 62%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, rgba(215,38,61,${(bgGlow * 0.35).toFixed(3)}) 0%, rgba(0,0,0,0) 45%)` }} />
      <AbsoluteFill style={{ opacity: fadeIn }}>{scene}</AbsoluteFill>
      {sc === 0 && ts < 1.6 ? <SugarPhoto t={ts} /> : null}
      {overlay}
      <Caption f={f} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)", pointerEvents: "none" }} />
      {f - S[sc] < 3 && sc > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.25 * (1 - (f - S[sc]) / 3) }} /> : null}
    </AbsoluteFill>
  );
};
