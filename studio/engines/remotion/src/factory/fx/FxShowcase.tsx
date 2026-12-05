import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Atmosphere } from './ShotAtmosphere';
import { TypeFx } from './TypeFx';
import { TransitionCanvas } from './TransitionCanvas';
import { atmospheres, transitions, typography, type ShotFx } from './presets';
const cases: {label:string;fx:ShotFx}[]=[
  ...(Object.keys(transitions) as (keyof typeof transitions)[]).map(key=>({label:key,fx:{transition:key}})),
  ...typography.map(key=>({label:key,fx:{typography:key}})),
  ...atmospheres.filter(key=>key!=='screen_overlay').map(key=>({label:key,fx:{atmosphere:[key]}})),
];
export const FX_SHOWCASE_LENGTH=60*cases.length;
export const FxShowcase: React.FC=()=>{
  const n=useCurrentFrame(), c=cases[Math.floor(n/60)], f=n%60;
  const bass=Math.exp(-(((f%15)/3.5)**2));
  return <AbsoluteFill style={{background:'#081024',color:'#eaf3ff'}}>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 46% 56%,#b97068,#202d56 46%,#081024 76%)'}}/>
    {c.fx.transition ? <TransitionCanvas id={c.fx.transition} progress={Math.min(1,(f%30)/(transitions[c.fx.transition].frames-1))}/> : null}
    <Atmosphere opts={c.fx} frame={f} fps={30} bass={bass} />
    {c.fx.typography ? <TypeFx name={c.fx.typography} text="FOLLOW THE SOUND." bass={bass}/> : null}
    <div style={{position:'absolute',left:'7%',top:'10%',fontFamily:'sans-serif',fontSize:50}}>{c.label}</div>
  </AbsoluteFill>;
};
