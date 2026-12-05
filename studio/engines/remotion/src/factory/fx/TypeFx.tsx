import React from 'react';
import { AbsoluteFill, Img, spring, useVideoConfig, useCurrentFrame } from 'remotion';
import { clamp, expo, slam } from './core';
import type { Typography } from './presets';
type Word = { text: string; from: number; to: number };
type Props = { name: Typography; text: string; color?: string; bass?: number; matte?: string; words?: Word[] };
export const TypeFx: React.FC<Props> = ({ name,text,color='#ffbf89',bass=0,matte,words }) => {
  const frame=useCurrentFrame(), {fps}=useVideoConfig(), p=expo(frame/12);
  const style: React.CSSProperties = { position:'absolute', top:'46%', left:'7%', width:'82%', overflowWrap:'anywhere',
    fontFamily:'Inter, sans-serif', fontWeight:800,fontSize:'6.2cqw',lineHeight:1.12,color:'#f6f9ff', transformOrigin:'50% 50%' };
  let content: React.ReactNode=text;
  switch(name){
    case 'masked_slide_up':
      style.clipPath=`inset(${(1-p)*100}% 0 0 0)`;
      style.transform=`translateY(${(1-p)*36}px)`; break;
    case 'kinetic_3d_slam':
      style.transform=`perspective(900px) scale(${Math.min(1.2,slam(frame))}) rotateX(${(1-p)*12}deg)`; break;
    case 'capcut_pop_bounce':
      style.transform=`scale(${spring({frame,fps,config:{ damping:11,stiffness:220 }})})`; break;
    case 'karaoke_word_sweep': {
      const units=words?.length ? words : text.split(/\s+/).map((word,i)=>({text:word,from:i*8,to:(i+1)*8}));
      content=units.map((w,i)=><React.Fragment key={i}><span style={{color:frame>=w.from && frame<w.to ? color : 'inherit'}}>{w.text}</span>{' '}</React.Fragment>);
      break;
    }
    case 'glitch_typewriter':content=Array.from(text).slice(0,Math.ceil(frame/2)).join(''); style.textShadow=frame%5===0 ? '3px 0 #21c7df, -3px 0 #f05d87' : undefined; break;
    case 'neon_beat_pulse':style.textShadow=`0 0 ${6+bass*24}px ${color}`;break;
    case 'gradient_shimmer_text':
      Object.assign(style,{color:'transparent',backgroundImage:`linear-gradient(${95+clamp(frame/35)*46}deg,#fff 12%,${color} 48%,#effaff 72%)`,backgroundClip:'text'});break;
    case 'tracking_expand_out':style.letterSpacing=`${clamp(frame/50)*.13}em`;break;
    case 'safe_zone_auto_fitter':style.fontSize=`min(6.2cqw,${150/Math.max(text.length,1)}cqw)`;break;
    case 'text_behind_subject':break;
  }
  return <AbsoluteFill style={{containerType:'inline-size',pointerEvents:'none'}}>
    <div style={style}>{content}</div>
    {name==='text_behind_subject' && matte ? <Img src={matte} style={{width:'100%',height:'100%',objectFit:'cover',position:'absolute'}}/> : null}
  </AbsoluteFill>;
};
