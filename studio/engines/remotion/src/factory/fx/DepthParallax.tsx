import React from 'react';
import { useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useLoader } from '@react-three/fiber';
import { TextureLoader, Vector2 } from 'three';
const vertexShader = `
varying vec2 tex;
void main() {
  tex=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`;
const fragmentShader = `
uniform sampler2D photo, depth;
uniform vec2 travel;
varying vec2 tex;
void main() {
  vec2 safeUV=(tex-.5)*.955+.5;
  float z=texture2D(depth,safeUV).r;
  vec2 q=safeUV+travel*(z-.5);
  gl_FragColor=texture2D(photo,clamp(q,vec2(0.),vec2(1.)));
}`;
const Panel:React.FC<{image:string;depth:string;frame:number;amount:number}>=({image,depth,frame,amount})=>{
  const [photo,map]=useLoader(TextureLoader,[image,depth]);
  const travel=new Vector2(Math.sin(frame*.026)*amount,Math.cos(frame*.017)*amount*.63);
  return <mesh frustumCulled={false}>
    <planeGeometry args={[2,2]}/>
    <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader}
      uniforms={{photo:{value:photo},depth:{value:map},travel:{value:travel}}} />
  </mesh>;
};
export const DepthParallax:React.FC<{image:string;depth:string;frame:number;amount?:number}>=({image,depth,frame,amount=.027})=>{
  const {width,height}=useVideoConfig();
  return <ThreeCanvas width={width} height={height}><Panel image={image} depth={depth} frame={frame} amount={Math.max(0,Math.min(.04,amount))}/></ThreeCanvas>;
};
