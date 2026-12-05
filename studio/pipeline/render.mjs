import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import {join} from 'node:path';
import {run} from '../lib/render.mjs';
import {black,frozen,loudness,probe} from '../lib/measure.mjs';
import {masterAudio,mux,captions,stillAt} from '../lib/finish.mjs';
import {RATE,sha256,streamData} from './compile.mjs';

export const json = (p,v)=>writeFile(p,JSON.stringify(v,null,2)+'\n');
const f = n=>Number(n).toFixed(8).replace(/0+$/,'').replace(/\.$/,'');
const ff=(args,cwd)=>run('ffmpeg',['-nostdin','-v','error','-y','-filter_threads','2','-filter_complex_threads','2',...args],{cwd});
const asset=(plan,id)=>plan.assets[id];
const clean=(s)=>String(s).replace(/[\r\n]/g,' ');
const fillColor='0x101527';
const imageOutput=['-frames:v','1','-update','1','-q:v','2'];
function frameFilter(s,w,h,still,n,fps) {
  const [x,y]=s.crop; const fit=s.fit==='contain'
    ? `scale=${w}:${h}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:${fillColor}`
    : `scale=${w}:${h}:force_original_aspect_ratio=increase:force_divisible_by=2:flags=lanczos,crop=${w}:${h}:(iw-ow)*${x}:(ih-oh)*${y}`;
  const zoom=s.motion==='push' && still
    ? `,scale=${w*2}:${h*2}:flags=lanczos,zoompan=z='1+0.035*(0.5-0.5*cos(PI*min(on/${Math.max(n-1,1)},1)))':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${n}:s=${w}x${h}:fps=${fps}`
    : `,fps=${fps}`;
  return `${fit}${zoom},setsar=1,format=yuv420p`;
}
function videoArgs(w,h,fps) {
  return ['-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','18',
    '-g',String(fps*2),'-pix_fmt','yuv420p','-r',String(fps),'-video_track_timescale','60000',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv'];
}
async function stillInput(a,sh,t) {
  if(a.kind==='image') return ['-loop','1','-i',a.path];
  const max=Math.max(0,a.duration-0.12);
  return ['-ss',f(Math.min(max,sh.seek+t)),'-i',a.path];
}
function wrap(text,n){
  const lines=[];let line='';
  for(const word of text.trim().split(/\s+/u)){
    if(line&&(line+' '+word).length>n){lines.push(line);line=word;}
    else line=line?line+' '+word:word;
  }
  if(line)lines.push(line);return lines.join('\n');
}
function drawtext(file,size,x,y,enable='1',opts='') {
  return `drawtext=fontfile=font.ttf:textfile=${file}:expansion=none:text_shaping=1:fontsize=${size}:fontcolor=0xFFF5EF:x=${x}:y=${y}:line_spacing=7:shadowcolor=black@0.95:shadowx=3:shadowy=3:enable='${enable}'${opts}`;
}
async function renderShot(plan,sc,sh,out,work,idx) {
  const {width:w,height:h}=plan.profile, fps=plan.fps,n=sh.endFrame-sh.startFrame,a=asset(plan,sh.asset),still=a.kind==='image';
  const args=still?(sh.motion==='push'?['-i',a.path]:['-loop','1','-framerate',String(fps),'-i',a.path])
    : ['-ss',f(sh.seek),'-i',a.path];
  let vf=frameFilter(sh,w,h,still,n,fps);
  if(!still)vf+=`,tpad=stop_mode=clone:stop_duration=${f(sh.hold?n/fps:1/fps)}`;
  const items=sc.events.filter(e=>e.type==='callout'&&e.localFrame<sh.endFrame&&e.endFrame>sh.startFrame);
  const portrait=plan.format==='short',margin=Math.round(w*(portrait?.104:.10));
  for(let j=0;j<items.length;j++){
    const e=items[j],name=`text-${idx}-${j}.txt`;
    const a0=Math.max(0,e.localFrame-sh.startFrame),b0=Math.min(n,e.endFrame-sh.startFrame)-1;
    const enable=`between(n,${a0},${b0})`;
    if(e.treatment==='stat'){
      await writeFile(join(work,name),e.text);
      const where=Math.round(h*.31),font=Math.round(w*.25),center=Math.round(w*(portrait?.455:.5));
      // Arrival happens on the narrated word; visual sizing rises smoothly without a flash.
      vf+=`,${drawtext(name,`'${font}*(0.82+0.18*(1-cos(PI*min(max((n-${a0})/9,0),1)))/2)'`,`${center}-text_w/2`,where,enable)}`;
      const cmp=`compare-${idx}-${j}.txt`;
      await writeFile(join(work,cmp),wrap(e.context,portrait?31:47));
      vf+=`,${drawtext(cmp,Math.round(w*(portrait?.038:.029)),`${center}-text_w/2`,Math.round(h*.47),enable)}`;
    } else{
      const hook=e.treatment==='hook',label=e.treatment==='label';
      await writeFile(join(work,name),wrap(e.text,portrait?(hook?23:31):45));
      vf+=`,${drawtext(name,Math.round(w*(portrait?(hook?.065:label?.034:.047):(hook?.052:label?.023:.033))),margin,Math.round(h*((hook||label)?(portrait?.117:.09):(portrait?.70:.79))),enable)}`;
    }
  }
  if(plan.burnCaptions){
    const g0=sc.startFrame+sh.startFrame,g1=sc.startFrame+sh.endFrame;
    const timeIndex=s=>Math.ceil(s*fps-1e-8);
    const cues=plan.captions.filter(c=>timeIndex(c.end)>g0&&timeIndex(c.start)<g1);
    for(const [j,c] of cues.entries()){
      const start=Math.max(0,timeIndex(c.start)-g0),end=Math.min(n,timeIndex(c.end)-g0)-1;
      if(end<start)continue;
      const name=`caption-${idx}-${j}.txt`,center=Math.round(w*(portrait?.455:.5));
      await writeFile(join(work,name),wrap(c.text,portrait?25:48));
      vf+=`,${drawtext(name,Math.round(w*(portrait?.057:.031)),`${center}-text_w/2`,Math.round(h*(portrait?.59:.78)),`between(n,${start},${end})`)}`;
    }
  }
  const filter=`filter-${idx}.txt`;
  await writeFile(join(work,filter),vf);
  await ff([...args,'-filter_script:v',filter,'-frames:v',String(n),...videoArgs(w,h,fps),out],work);
  const s=(await streamData(out)).streams.find(x=>x.codec_type==='video');
  if(+s?.nb_frames!==n)throw Error(`${sc.id}/${sh.asset}: decoded frame count ${s?.nb_frames} not ${n}; inspect plate length`);
}
export async function review(plan,out) {
  const dir=join(out,'qa');await mkdir(dir,{recursive:true});
  const list=[];
  for(const s of plan.scenes){
    for(const sh of s.shots){
      const num=list.length, name=`frame-${String(num).padStart(4,'0')}.jpg`, p=plan.format==='short';
      const w=p?216:320,h=p?384:180;
      const a=asset(plan,sh.asset);
      const mid=(sh.endFrame-sh.startFrame)/plan.fps/2;
      const args=await stillInput(a,sh,mid);
      let vf=frameFilter({...sh,motion:'none'},w,h,a.kind==='image',1,plan.fps);
      await ff([...args,'-vf',vf,...imageOutput,join(dir,name)]);
      list.push({shot:sh.asset,scene:s.id,frame:s.startFrame+sh.startFrame,time:+((s.startFrame+sh.startFrame)/plan.fps).toFixed(3),still:name});
    }
  }
  for(let i=0;i<list.length;i+=12){
    const count=Math.min(12,list.length-i);
    await ff(['-start_number',String(i),'-framerate','1','-i',join(dir,'frame-%04d.jpg'),
      '-vf',`tile=4x${Math.ceil(count/4)}:nb_frames=${count}:padding=10:margin=10:color=${fillColor}`,...imageOutput,join(dir,`sheet-${1+Math.floor(i/12)}.jpg`)]);
  }
  await json(join(dir,'index.json'),list);
  return list;
}
function bedIsSame(a,b) {return a&&b&&a.asset===b.asset&&a.gain===b.gain;}
async function audioScene(plan,s,i,out,work) {
  const total=s.frames*plan.samplesPerFrame;
  const args=['-i',asset(plan,s.voice).path];
  const nodes=[`[0:a]aresample=${RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS,highpass=f=65,adelay=${s.pause}S:all=1,apad=whole_len=${total},atrim=end_sample=${total}[voice]`];
  const parts=[];let n=1;
  for (const key of ['music','ambience']){
    if(!s[key])continue;
    const b=s[key],a=asset(plan,b.asset);
    if(!Number.isFinite(a.duration)||a.duration<=0)throw Error(`cannot loop ${b.asset}`);
    const seconds=total/RATE, phase=(s.startFrame/plan.fps)%a.duration;
    args.push('-stream_loop','-1','-ss',f(phase),'-i',a.path);
    const fade=Math.min(seconds/3,0.075);
    const inFade=bedIsSame(b,plan.scenes[i-1]?.[key])?'':`,afade=t=in:d=${f(fade)}`;
    const outFade=bedIsSame(b,plan.scenes[i+1]?.[key])?'':`,afade=t=out:st=${f(seconds-fade)}:d=${f(fade)}`;
    nodes.push(`[${n++}:a]aresample=${RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS,atrim=end_sample=${total}${inFade}${outFade},volume=${b.gain}dB[${key}]`);
    if(key==='music'){
      nodes.push('[voice]asplit=2[main][side]','[music][side]sidechaincompress=threshold=0.035:ratio=5:attack=18:release=190[duck]');
      parts.push('[duck]');
    }else parts.push('[ambience]');
  }
  for (const e of s.events.filter(e=>e.type==='sfx')){
    const label=`sfx${n}`;
    args.push('-i',asset(plan,e.asset).path);
    nodes.push(`[${n++}:a]aresample=${RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS,volume=${e.gain}dB,adelay=${e.sceneSample}S:all=1,atrim=end_sample=${total}[${label}]`);
    parts.push(`[${label}]`);
  }
  const v=s.music?'[main]':'[voice]';
  nodes.push(parts.length?`${v}${parts.join('')}amix=inputs=${parts.length+1}:duration=first:normalize=0:dropout_transition=0[m]`:`${v}anull[m]`);
  await ff([...args,'-filter_complex',nodes.join(';'),'-map','[m]','-c:a','pcm_f32le',out],work);
  const a=(await streamData(out)).streams.find(x=>x.codec_type==='audio');
  if(+a?.duration_ts!==total)throw Error(`${s.id}: voice/bed sample count did not match picture clock`);
}
async function concat(files,list,out,work,{video=false}={}) {
  await writeFile(join(work,list),files.map(x=>`file '${x.name}'${video?'\nduration '+f(x.duration):''}`).join('\n')+'\n');
  await ff(['-f','concat','-safe','1','-i',list,'-map',video?'0:v:0':'0:a:0','-c','copy',out],work);
}
function time(s) {
  const x=Math.floor(s),n=[Math.floor(x/3600),Math.floor(x/60)%60,x%60].map(z=>String(z).padStart(2,'0'));
  return n[0]==='00'?n.slice(1).join(':'):n.join(':');
}
function chapters(plan){
  const arr=plan.scenes.filter(s=>s.chapter);
  if(arr.length<3||arr[0].startFrame!==0||arr.some((s,i)=>(arr[i+1]?.startFrame??plan.frames)-s.startFrame<10*plan.fps))return '';
  return arr.map(s=>`${time(s.startFrame/plan.fps)} ${s.chapter}`).join('\n')+'\n';
}
export async function build(plan,out,{log=()=>{}}={}){
  const work=join(out,'work');await mkdir(work,{recursive:true});
  if(plan.font) await copyFile(asset(plan,plan.font).path,join(work,'font.ttf'));
  log('Rendering contact sheets first');
  await review(plan,out);
  const vf=[],af=[];
  for(let i=0;i<plan.scenes.length;i++){
    const s=plan.scenes[i];log(`Rendering ${i+1}/${plan.scenes.length}: ${s.id}`);
    for(const sh of s.shots){
      const name=`v-${vf.length}.mp4`;
      await renderShot(plan,s,sh,join(work,name),work,vf.length);
      vf.push({name,duration:(sh.endFrame-sh.startFrame)/plan.fps});
    }
    const name=`a-${i}.wav`;
    await audioScene(plan,s,i,join(work,name),work);
    af.push({name});
  }
  const picture=join(work,'picture.mp4'), mix=join(work,'mix.wav'), master=join(work,'master.wav'), output=join(out,'video.mp4');
  await concat(vf,'picture.ffconcat',picture,work,{video:true});
  await concat(af,'mix.ffconcat',mix,work);
  const p=(await streamData(picture)).streams.find(x=>x.codec_type==='video');
  const m=(await streamData(mix)).streams.find(x=>x.codec_type==='audio');
  if(+p?.nb_frames!==plan.frames||+m?.duration_ts!==plan.frames*plan.samplesPerFrame)throw Error('concatenated streams diverge from the narration clock');
  await masterAudio(mix,master,{lufs:-14,tp:-1.5});
  await mux(picture,master,output);
  await ff(['-xerror','-i',output,'-map','0:v','-map','0:a','-f','null','-']);
  const info=await probe(output), sound=await loudness(output);
  if(info.width!==plan.profile.width||info.height!==plan.profile.height||Math.abs(info.duration-plan.seconds)>1/plan.fps+0.03||Math.abs(info.fps-plan.fps)>0.01||info.vcodec!=='h264'||info.acodec!=='aac'||info.sampleRate!==RATE||!Number.isFinite(sound.I)||Math.abs(sound.I+14)>1||!Number.isFinite(sound.TP)||sound.TP>-1)
    throw Error(`technical QC failed: ${JSON.stringify({info,sound})}`);
  const [blackSpans,frozenSpans]=await Promise.all([black(output),frozen(output)]);
  const plannedHolds=plan.scenes.flatMap(s=>s.shots.filter(sh=>sh.hold||asset(plan,sh.asset).kind==='image').map(sh=>[(s.startFrame+sh.startFrame)/plan.fps,(s.startFrame+sh.endFrame)/plan.fps]));
  const oddFreezes=frozenSpans.filter(a=>!plannedHolds.some(([start,end])=>a.start>=start-0.12&&(a.end??info.duration)<=end+0.12));
  await json(join(out,'picture-qc.json'),{blackSpans,frozenSpans,oddFreezes,plannedHolds});
  const observed=join(out,'qa','rendered');await mkdir(observed);
  for(const s of plan.scenes)for(const [i,sh] of s.shots.entries()){
    const selected=s.events.find(e=>e.type==='callout'&&e.endFrame>sh.startFrame&&e.localFrame<sh.endFrame);
    const a=selected?Math.max(sh.startFrame,selected.localFrame):sh.startFrame;
    const b=selected?Math.min(sh.endFrame,selected.endFrame):sh.endFrame;
    await stillAt(output,(s.startFrame+Math.floor((a+b-1)/2)+0.1)/plan.fps,join(observed,`${s.id}-${i+1}.jpg`));
  }
  captions(plan.captions,join(out,'captions'));
  await writeFile(join(out,'chapters.txt'),chapters(plan));
  const t=plan.thumbnail?asset(plan,plan.thumbnail):null;const posterBase=join(work,'poster.jpg');
  if(!t)await stillAt(output,Math.min(0.5,plan.seconds/2),posterBase);
  if(t&&t.kind!=='image')throw Error('thumbnail must reference an approved image asset');
  await ff(['-i',t?.path??posterBase,'-vf',`scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1280:720:(ow-iw)/2:(oh-ih)/2:${fillColor}`,...imageOutput,join(out,'thumbnail.jpg')]);
  const credits=Object.entries(plan.assets).map(([id,a])=>`- ${clean(id)}: ${clean(a.creator)} | ${clean(a.license)} | ${clean(a.source)}`);
  await writeFile(join(out,'CREDITS.md'),`# Asset credits\n\n${credits.join('\n')}\n`);
  const delivery={status:'review-required',technical:'pass',demo:plan.demo,releaseBlocks:[...plan.timingWarnings,...plan.editorial.review,...(blackSpans.length?['unexpected dark frames detected; inspect picture-qc.json']:[]),...(oddFreezes.length?['unexpected frozen spans detected; inspect picture-qc.json']:[]),...(plan.demo?['demo material']:[])],sha256:await sha256(output),info,sound,frames:plan.frames,review:'Inspect all shots, listen to the export, verify claims and licenses, and approve the exact video hash. Nothing is uploaded.'};
  await json(join(out,'delivery.json'),delivery);return delivery;
}
