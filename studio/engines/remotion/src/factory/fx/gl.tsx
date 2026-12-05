// One full-frame WebGL fragment shader as a layer (smoke, haze, lasers, god rays, light leaks). Drawn synchronously for the current
// frame (u_time = frame / fps), rendered at `scale` of the canvas size (soft effects need far fewer pixels) and blended with CSS.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
export const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*vnoise(p);p=m*p;a*=.5;}return v;}
`;
type U = Record<string, number | number[]>;
type GLState = { gl: WebGLRenderingContext; prog: WebGLProgram; frag: string };

export const ShaderLayer: React.FC<{ frag: string; uniforms?: U; scale?: number; blend?: React.CSSProperties["mixBlendMode"]; opacity?: number; seed?: number }> =
  ({ frag, uniforms = {}, scale = 0.5, blend = "screen", opacity = 1, seed = 0 }) => {
  const ref = useRef<HTMLCanvasElement>(null), st = useRef<GLState | null>(null);
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig();
  const w = Math.max(2, Math.round(width * scale)), h = Math.max(2, Math.round(height * scale));
  useLayoutEffect(() => {
    const c = ref.current!; let s = st.current;
    if (!s || s.frag !== frag) {
      const gl = c.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false })!;
      const sh = (t: number, src: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, src); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(o)); return o; };
      const prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "precision highp float;uniform vec2 u_res;uniform float u_time;uniform float u_seed;" + GLSL_NOISE + frag));
      gl.linkProgram(prog); gl.useProgram(prog);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      s = st.current = { gl, prog, frag };
    }
    const { gl, prog } = s; gl.viewport(0, 0, w, h);
    const set = (n: string, v: number | number[]) => { const l = gl.getUniformLocation(prog, n); if (!l) return;
      if (typeof v === "number") gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else gl.uniform4f(l, v[0], v[1], v[2], v[3]); };
    set("u_res", [w, h]); set("u_time", frame / fps); set("u_seed", seed);
    for (const [k, v] of Object.entries(uniforms)) set(k, v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  return <AbsoluteFill style={{ mixBlendMode: blend, opacity, pointerEvents: "none" }}><canvas ref={ref} width={w} height={h} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
