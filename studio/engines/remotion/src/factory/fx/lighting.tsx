// LIGHTING — volumetric lasers and god rays (GLSL), anamorphic flare, specular light sweep, beat strobe, bloom halo. All additive (screen).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ShaderLayer } from "./gl";
import { clamp01, hexRgb, noise1 } from "./noise";

// Lasers fanning from an emitter; beams sweep with a seeded drift; `drive` (kick/bass) brightens and widens them; faint haze makes them volumetric.
const LASERS = `uniform vec3 u_col;uniform vec2 u_src;uniform float u_n;uniform float u_drive;uniform float u_spread;
void main(){vec2 uv=gl_FragCoord.xy/u_res;vec2 p=(uv-u_src)*vec2(u_res.x/u_res.y,1.);float a=atan(p.x,-p.y);float r=length(p);
  float acc=0.;for(int i=0;i<12;i++){if(float(i)>=u_n)break;float fi=float(i);
    float ang=(fi/(u_n-1.)-.5)*u_spread+.35*sin(u_time*(.6+.13*fi)+fi*1.7+u_seed);
    float d=abs(sin(a-ang))*r;acc+=exp(-d*d*9000./(1.+u_drive*2.))*(.6+.4*sin(fi*3.1+u_time*2.));}
  float haze=.55+.45*fbm(uv*3.+vec2(u_time*.1,0.));acc*=haze*smoothstep(1.6,0.,r)*(.55+.9*u_drive);
  gl_FragColor=vec4(u_col*acc+u_col*exp(-r*r*60.)*(.5+u_drive),1.);}`;
export const Lasers: React.FC<{ color?: string; beams?: number; spread?: number; origin?: [number, number]; drive?: number; opacity?: number; seed?: number }> =
  ({ color = "#00d4ff", beams = 7, spread = 1.6, origin = [0.5, 1.02], drive = 0, opacity = 1, seed = 0 }) => (
  <ShaderLayer frag={LASERS} seed={seed} opacity={opacity} scale={0.5} uniforms={{ u_col: hexRgb(color), u_src: origin, u_n: beams, u_drive: drive, u_spread: spread }} />
);
// God rays: radial shafts from a light point, flickering through haze.
const RAYS = `uniform vec3 u_col;uniform vec2 u_src;uniform float u_drive;
void main(){vec2 uv=gl_FragCoord.xy/u_res;vec2 p=(uv-u_src)*vec2(u_res.x/u_res.y,1.);float a=atan(p.y,p.x);float r=length(p);
  float s=fbm(vec2(a*6.,u_time*.25+u_seed))*fbm(vec2(a*14.,-u_time*.15));s=smoothstep(.2,.7,s);
  float k=s*exp(-r*1.4)*(1.+u_drive)+exp(-r*r*30.)*.6;gl_FragColor=vec4(u_col*k,1.);}`;
export const GodRays: React.FC<{ color?: string; origin?: [number, number]; drive?: number; opacity?: number; seed?: number }> =
  ({ color = "#ffe2a8", origin = [0.7, 0.95], drive = 0, opacity = 0.8, seed = 0 }) => (
  <ShaderLayer frag={RAYS} seed={seed} opacity={opacity} scale={0.4} uniforms={{ u_col: hexRgb(color), u_src: origin, u_drive: drive }} />
);
// Anamorphic flare: a thin horizontal streak + core glow + a few ghosts, crossing with progress p (0..1).
export const AnamorphicFlare: React.FC<{ p?: number; y?: number; color?: string; intensity?: number }> = ({ p, y = 0.4, color = "#7fc8ff", intensity = 1 }) => {
  const f = useCurrentFrame(), { width, height, durationInFrames } = useVideoConfig(), q = p ?? f / Math.max(1, durationInFrames - 1);
  const x = -0.2 * width + q * 1.4 * width, cy = y * height;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", opacity: intensity }}>
      <div style={{ position: "absolute", left: 0, top: cy - 3, width, height: 6, background: `linear-gradient(90deg, transparent, ${color}55 ${clamp01(x / width - 0.3) * 100}%, #ffffff ${clamp01(x / width) * 100}%, ${color}55 ${clamp01(x / width + 0.3) * 100}%, transparent)`, filter: "blur(2px)" }} />
      <div style={{ position: "absolute", left: x - 160, top: cy - 160, width: 320, height: 320, borderRadius: "50%", background: `radial-gradient(circle, #ffffff 0%, ${color}88 18%, ${color}00 62%)` }} />
      {[0.35, -0.5, 0.8].map((g, i) => { const gx = width / 2 + (x - width / 2) * -g, s = 40 + i * 30;
        return <div key={i} style={{ position: "absolute", left: gx - s, top: cy + (height / 2 - cy) * g * 0.4 - s, width: s * 2, height: s * 2, borderRadius: "50%", border: `2px solid ${color}44`, background: `${color}14` }} />; })}
    </AbsoluteFill>
  );
};
// Specular light sweep: a bright diagonal band passing over everything below it (titles, logos), progress p.
export const LightSweep: React.FC<{ p: number; angle?: number; width?: number; color?: string; opacity?: number }> = ({ p, angle = 20, width = 18, color = "#ffffff", opacity = 0.75 }) => {
  const pos = -30 + p * 160;
  return <AbsoluteFill style={{ mixBlendMode: "overlay", opacity, pointerEvents: "none",
    background: `linear-gradient(${90 + angle}deg, transparent ${pos - width}%, ${color}cc ${pos}%, transparent ${pos + width}%)` }} />;
};
// Strobe / exposure flash: `amount` 0..1 (driven by the kick envelope or a transition curve).
export const Strobe: React.FC<{ amount: number; color?: string }> = ({ amount, color = "#ffffff" }) =>
  amount > 0.005 ? <AbsoluteFill style={{ background: color, opacity: Math.min(1, amount), mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
// Bloom halo: a soft glow from the bright parts (a blurred, brightened copy screened on top). Children = the picture.
export const Bloom: React.FC<{ children: React.ReactNode; strength?: number; radius?: number }> = ({ children, strength = 0.5, radius = 24 }) => (
  <AbsoluteFill>
    {children}
    {strength > 0.01 ? <AbsoluteFill style={{ mixBlendMode: "screen", opacity: strength, filter: `blur(${radius}px) brightness(1.6) contrast(1.8)`, pointerEvents: "none" }}>{children}</AbsoluteFill> : null}
  </AbsoluteFill>
);
export const flicker = (f: number, seed = 0) => 0.85 + 0.15 * noise1(f * 0.4, seed);
