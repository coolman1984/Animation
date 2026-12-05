import React from 'react';
import { AbsoluteFill, OffthreadVideo } from 'remotion';
import { noise } from './core';
import type { ShotFx } from './presets';
export const Atmosphere: React.FC<{ opts: ShotFx; frame: number; fps:number; bass:number; overlay?: string }> = ({ opts,frame,fps,bass,overlay }) => {
  const t=frame/fps, tint=opts.tint||'#9bcbff', a=Math.max(0,Math.min(1,opts.amount ?? .26));
  return <AbsoluteFill style={{pointerEvents:'none',overflow:'hidden',mixBlendMode:'screen'}}>
    {(opts.atmosphere??[]).map((kind,i)=>{
      let style: React.CSSProperties={opacity:a};
      if(kind==='screen_overlay')return overlay ? <OffthreadVideo key={i} src={overlay} muted style={{position:'absolute',width:'100%',height:'100%',objectFit:'cover',opacity:a}}/> : null;
      if(kind==='bokeh')return <AbsoluteFill key={i}>{Array.from({length:18},(_,j)=><div key={j} style={{
        position:'absolute',left:`${noise(j,57)*100}%`,top:`${(noise(j,17)*100+100-t*2.7%100)%100}%`,width:5+noise(j,82)*21,aspectRatio:1,
        borderRadius:'50%',background:tint,opacity:a*(.20+.6*noise(j,93)),filter:'blur(5px)'}} />)}</AbsoluteFill>;
      if(kind==='stage_haze')style.background=`radial-gradient(ellipse 73% 13% at ${51+16*Math.sin(t*.70)}% 76%,${tint},transparent 79%), radial-gradient(ellipse 79% 12% at ${26+11*Math.sin(t*.91)}% 79%,${tint},transparent 71%)`;
      if(kind==='volumetric_beam')Object.assign(style,{
        background:`linear-gradient(98deg,transparent 32%,${tint} 49%,transparent 64%)`,
        clipPath:'polygon(42% 8%,55% 8%,83% 94%,21% 94%)',filter:'blur(36px)',
        transform:`rotate(${17*Math.sin(t*.96)}deg) translateX(-28%)`,opacity:a*(.58+.42*bass)});
      if(kind==='anamorphic_flare')style.background=`radial-gradient(ellipse 40% 1.8% at ${42+22*Math.sin(t)}% 43%,${tint},transparent 84%)`;
      if(kind==='kick_glow')Object.assign(style,{opacity:a*bass,background:`linear-gradient(90deg,${tint},transparent 10% 90%,${tint})`});
      if(kind==='specular_sweep')style.background=`linear-gradient(113deg,transparent ${(t*42)%145-25}%,${tint} ${(t*42)%145-12}%,transparent ${(t*42)%145}%)`;
      return <AbsoluteFill key={i} style={style}/>;
    })}
  </AbsoluteFill>;
};
