// ATMOSPHERE — smoke, steam, stage haze, light leaks (GLSL, screen-blended: black is invisible, light adds), bokeh, dust, sparks/embers (seeded particles).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ShaderLayer } from "./gl";
import { hash, hexRgb, noise1 } from "./noise";

type Common = { opacity?: number; tint?: string; seed?: number; drive?: number };

// Rising smoke / steam: domain-warped fbm scrolled upward; density falls off toward `top`.
const SMOKE = `uniform vec3 u_tint;uniform float u_density;uniform float u_speed;uniform float u_scale;uniform float u_drive;
void main(){vec2 uv=gl_FragCoord.xy/u_res;vec2 p=vec2(uv.x*u_res.x/u_res.y,uv.y)*u_scale;float t=u_time*u_speed;
  p.y-=t;p+=vec2(fbm(p+vec2(u_seed,t*.3)),fbm(p+vec2(5.2+u_seed,1.3-t*.2)))*1.6;
  float d=fbm(p*1.3+vec2(0.,-t*.5));d=smoothstep(.22,.85,d)*u_density*(1.+.6*u_drive);
  d*=mix(1.,smoothstep(1.05,.15,uv.y),.7);gl_FragColor=vec4(u_tint*d,1.);}`;
export const Smoke: React.FC<Common & { density?: number; speed?: number; scale?: number }> = ({ opacity = 0.6, tint = "#9fb4d8", density = 1, speed = 0.08, scale = 2.2, seed = 0, drive = 0 }) => (
  <ShaderLayer frag={SMOKE} seed={seed} opacity={opacity} scale={0.35} uniforms={{ u_tint: hexRgb(tint), u_density: density, u_speed: speed, u_scale: scale, u_drive: drive }} />
);
export const Steam: React.FC<Common> = (p) => <Smoke opacity={0.45} tint="#e8eef5" density={0.8} speed={0.16} scale={3.2} {...p} />;
export const Haze: React.FC<Common> = ({ opacity = 0.35, tint = "#5a6fa8", seed = 0, drive = 0 }) =>
  <Smoke opacity={opacity} tint={tint} density={0.7} speed={0.025} scale={1.1} seed={seed} drive={drive} />;

// Light leak: warm film-burn blobs drifting across; `amount` 0..1 (transitions push it to 1).
const LEAK = `uniform vec3 u_a;uniform vec3 u_b;uniform float u_amount;uniform float u_dir;
void main(){vec2 uv=gl_FragCoord.xy/u_res;float t=u_time*.25+u_seed;
  float x=uv.x*u_dir+(1.-u_dir)*.5*(1.-uv.x)*2.;float n=fbm(vec2(uv.x*1.5+t,uv.y*.8-t*.4));
  float edge=smoothstep(1.,.0,abs(uv.x-(.15+.7*fract(t*.2)))*1.3);float k=pow(n,2.)*(.35+edge)*u_amount*1.2;
  vec3 c=mix(u_b,u_a,smoothstep(.3,.8,n));gl_FragColor=vec4(c*k,1.);}`;
export const LightLeak: React.FC<Common & { amount?: number; colors?: [string, string] }> = ({ opacity = 1, amount = 0.6, colors = ["#ffb347", "#ff3d6e"], seed = 0 }) => (
  <ShaderLayer frag={LEAK} seed={seed} opacity={opacity} scale={0.25} uniforms={{ u_a: hexRgb(colors[0]), u_b: hexRgb(colors[1]), u_amount: amount, u_dir: 1 }} />
);

// Bokeh: soft out-of-focus discs drifting slowly (seeded, cheap radial gradients).
export const Bokeh: React.FC<Common & { count?: number }> = ({ opacity = 0.7, tint = "#ffd9a0", count = 22, seed = 0, drive = 0 }) => {
  const f = useCurrentFrame(), { width, height, fps } = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = 30 + hash(i, seed + 1) * 110, x = hash(i, seed + 2) * width + noise1(t * 0.15 + i, seed) * 60, y = hash(i, seed + 3) * height - t * (8 + hash(i, 9) * 18);
        const yy = ((y % height) + height) % height, a = (0.25 + 0.5 * hash(i, seed + 4)) * (1 + 0.5 * drive);
        return <div key={i} style={{ position: "absolute", left: x - r, top: yy - r, width: r * 2, height: r * 2, borderRadius: "50%",
          background: `radial-gradient(circle, ${tint} 0%, ${tint}aa 45%, ${tint}00 70%)`, opacity: a }} />;
      })}
    </AbsoluteFill>
  );
};
// Dust motes: tiny bright specks in a light beam.
export const Dust: React.FC<Common & { count?: number }> = ({ opacity = 0.8, tint = "#ffffff", count = 70, seed = 3 }) => {
  const f = useCurrentFrame(), { width, height, fps } = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const x = hash(i, seed) * width + noise1(t * 0.3 + i * 3, seed) * 40, y = hash(i, seed + 1) * height + noise1(t * 0.25 + i * 7, seed + 1) * 40;
        const s = 2 + hash(i, seed + 2) * 4, tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (2 + hash(i, 5) * 3) + i));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: tint, opacity: tw, boxShadow: `0 0 ${s * 2}px ${tint}` }} />;
      })}
    </AbsoluteFill>
  );
};
// Sparks / embers: particles born at the bottom, rising on a curve, cooling from white-yellow to red, flickering. drive = bass (more sparks on hits).
export const Sparks: React.FC<Common & { count?: number; rise?: number }> = ({ opacity = 1, count = 60, rise = 520, seed = 7, drive = 0 }) => {
  const f = useCurrentFrame(), { width, height, fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const life = 1.6 + hash(i, seed) * 1.6, birth = hash(i, seed + 1) * life, age = ((f / fps + birth) % life) / life;
        const x0 = hash(i + Math.floor((f / fps + birth) / life) * 97, seed + 2) * width, x = x0 + noise1(age * 3 + i, seed) * 80 + (age * age) * 60 * (hash(i, 8) - 0.5);
        const y = height - age * rise * (0.7 + hash(i, seed + 3)) - 20, s = (3 + hash(i, 4) * 5) * (1 - age * 0.5);
        const col = age < 0.25 ? "#fff3c4" : age < 0.6 ? "#ffb13d" : "#ff4d1f", fl = 0.6 + 0.4 * Math.sin(f * 1.7 + i * 2.3);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s * 2.2, borderRadius: "40%", background: col,
          opacity: (1 - age) * fl * (0.6 + 0.6 * drive), boxShadow: `0 0 ${6 + s * 3}px ${col}` }} />;
      })}
    </AbsoluteFill>
  );
};
// Rain streaks on glass (thin falling lines).
export const Rain: React.FC<Common & { count?: number }> = ({ opacity = 0.5, count = 120, seed = 11, tint = "#cfe3ff" }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const sp = 38 + hash(i, seed) * 30, y = ((hash(i, seed + 1) * height + f * sp) % (height + 200)) - 100, x = hash(i, seed + 2) * width + y * 0.08;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2, height: 40 + hash(i, 3) * 50, background: `linear-gradient(${tint}00, ${tint})`, transform: "rotate(-5deg)" }} />;
      })}
    </AbsoluteFill>
  );
};
