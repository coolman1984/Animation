import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Img, useDelayRender, useVideoConfig } from 'remotion';
import { shaderPlayer } from './webgl';
import { clamp } from './core';
import type { ShotFx, Transition } from './presets';
type Props = { id:Transition; progress:number; sources?:[string,string]; direction?:ShotFx['direction'] };
function texture(which:number) {
  const c=document.createElement('canvas');
  c.width=540; c.height=960;
  const d=c.getContext('2d')!;
  const background=d.createRadialGradient(which?320:175,which?361:540,12,270,493,633);
  background.addColorStop(0,which?'#d99262':'#598cff');
  background.addColorStop(1,'#081024');
  d.fillStyle=background;d.fillRect(0,0,c.width,c.height);
  d.strokeStyle=which?'#ffd3a0':'#b0dcff';d.lineWidth=6;
  for(let i=0;i<5;i++){
    d.beginPath();
    d.arc(which?310:220,which?355:560,45+33*i,-1.8,4.2);
    d.stroke();
  }
  return c;
}
function load(src:string):Promise<HTMLImageElement>{
  return new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(new Error('Could not load transition plate'));
    im.src=src;
  });
}
export const TransitionCanvas:React.FC<Props>=({id,progress,sources,direction='right'})=>{
  const canvas=useRef<HTMLCanvasElement>(null), player=useRef<ReturnType<typeof shaderPlayer>>(null);
  const [ready,setReady]=useState(false), [fallback,setFallback]=useState(false);
  const {delayRender,continueRender}=useDelayRender();
  const {width,height}=useVideoConfig();
  const a=sources?.[0],b=sources?.[1];
  useEffect(()=>{
    const handle=delayRender('Load WebGL transition plates');
    let active=true;
    Promise.resolve().then(()=>a&&b?Promise.all([load(a),load(b)]):[texture(0),texture(1)]).then(([outgoing,incoming])=>{
      if(!active||!canvas.current)return;
      player.current=shaderPlayer(canvas.current,outgoing,incoming);
      setFallback(!player.current);
      setReady(true);
    }).catch(error=>{
      if(active){console.warn(error);setFallback(true);setReady(true);}
    }).finally(()=>{if(active)continueRender(handle);});
    return ()=>{active=false;player.current?.dispose();player.current=null;continueRender(handle);};
  },[a,b,continueRender,delayRender]);
  useLayoutEffect(()=>{
    const axes:[number,number]= direction==='left' ? [-1,0] : direction==='right' ? [1,0] : direction==='up' ? [0,1] : [0,-1];
    if(ready)player.current?.draw(id,clamp(progress),axes);
  },[ready,id,progress,direction]);
  if(fallback && sources) return <AbsoluteFill>{sources.map((src,i)=><Img key={i} src={src} style={{position:'absolute',width:'100%',height:'100%',objectFit:'cover',opacity:i?progress:1}}/>)}</AbsoluteFill>;
  return <canvas ref={canvas} width={width} height={height} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:fallback?0:1}}/>;
};
