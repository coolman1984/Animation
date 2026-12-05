import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile, realpath, stat} from 'node:fs/promises';
import {isAbsolute, relative, resolve, sep} from 'node:path';
import {validateEpisode, retention} from '../lib/episode.mjs';
import {tokenize} from '../lib/wordtime.mjs';
import {run} from '../lib/render.mjs';
import {editorialReport} from './editorial.mjs';

export const RATE = 48000;
export const PROFILES = {
  short: {width:1080,height:1920,min:1,max:180},
  long: {width:1920,height:1080,min:600.0001,max:14400}
};
const SAFE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
const IMAGE = new Set(['image','video']);
const LICENSES = new Set(['original','commissioned','CC0-1.0','CC-BY-4.0','CC-BY-3.0','OFL-1.1','Pexels','Unsplash','Pixabay','Sonniss','licensed']);
const METHODS = new Set(['asr','manual','forced','estimated']);
const isObj = (x) => x && typeof x==='object' && !Array.isArray(x);
const need = (ok,msg)=>{ if(!ok) throw Error(msg); };
const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/[\p{P}\p{M}\u0640]/gu,'').replace(/[أإآٱ]/gu,'ا').replace(/ى/gu,'ي');
const ms = s => Math.round(s * 1000);
export const sha256 = async file => {
  const h=createHash('sha256');for await(const b of createReadStream(file)) h.update(b);return h.digest('hex');
};
export async function inside(root,name) {
  need(typeof name==='string' && name && !isAbsolute(name) && !name.includes('\\') && !name.split('/').some(p=>p==='..'||p===''),`expected episode-relative path: ${name}`);
  const actual=await realpath(resolve(root,name));
  const r=relative(root,actual);
  need(r && r!=='..' && !r.startsWith('..'+sep) && !isAbsolute(r),`path escapes episode: ${name}`);
  need((await stat(actual)).isFile(),`not a file: ${name}`);
  return actual;
}
export const readJSON = async file=>JSON.parse(await readFile(file,'utf8'));

export function anchor(words,a,label='cue') {
  need(isObj(a) && typeof a.word==='string' && norm(a.word) && !/\s/.test(a.word),`${label}: one anchor word is required`);
  const hits=words.filter(w=>norm(w.word)===norm(a.word));
  if(a.occurrence==null) need(hits.length===1,`${label}: "${a.word}" has ${hits.length} matches; specify occurrence or fix alignment`);
  const i=a.occurrence??1;
  need(Number.isInteger(i) && i>=1 && i<=hits.length,`${label}: no occurrence ${i} for "${a.word}"`);
  return hits[i-1].startSample;
}

export function wordsInSamples(record, voiceSamples, label) {
  need(isObj(record) && METHODS.has(record.method) && Array.isArray(record.words) && record.words.length,`${label}: missing timed words/method`);
  let last=0;
  return record.words.map(w=>{
    need(isObj(w)&&typeof w.word==='string'&&norm(w.word)&&!/[\r\n]/.test(w.word),`${label}: invalid word`);
    need(Number.isFinite(w.start)&&Number.isFinite(w.end),`${label}: invalid word timestamp`);
    const startSample=Math.round(w.start*RATE),endSample=Math.round(w.end*RATE);
    need(startSample>=last&&endSample>startSample&&endSample<=voiceSamples,`${label}: out-of-order words or words outside measured audio: ${w.word}`);
    last=endSample;
    return {word:w.word,startSample,endSample,startMs:ms(startSample/RATE),endMs:ms(endSample/RATE)};
  });
}

export async function streamData(file) {
  const {out}=await run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]);return JSON.parse(out);
}
async function audioSamples(file) {
  const s=(await streamData(file)).streams.find(s=>s.codec_type==='audio');
  need(s && s.codec_name.startsWith('pcm_') && s.sample_rate && s.duration_ts && s.time_base,`narration must be a measurable PCM WAV: ${file}`);
  const [a,b]=s.time_base.split('/').map(Number);
  const n=Math.round(+s.duration_ts*a/b*RATE);
  need(n>0&&n<=RATE*900,`invalid narration duration (max 15 minutes per scene): ${file}`);
  return n;
}

export function captionCues(words) {
  const cues=[]; let group=[];
  function flush() { if(group.length){cues.push({start:group[0].startMs/1000,end:group.at(-1).endMs/1000,text:group.map(x=>x.word).join(' ')});group=[];} }
  for (const word of words) {
    const old=group.at(-1), candidate=[...group,word].map(x=>x.word).join(' ');
    if(old && (word.scene!==old.scene || word.startMs-old.endMs>400 || candidate.length>35 || group.length>=5 || word.endMs-group[0].startMs>3300)) flush();
    group.push(word);
    if(/[.!?؟]$/.test(word.word) && group.length>2) flush();
  }
  flush();
  return cues;
}

export async function compile(folder,{format,allowDemo=false}={}) {
  const root=await realpath(folder);
  const ep=await readJSON(await inside(root,'script.json'));
  need(isObj(ep) && Array.isArray(ep.facts??[]) && Array.isArray(ep.loops??[]) && Array.isArray(ep.scenes) && ep.scenes.every(s=>isObj(s)&&Array.isArray(s.facts??[])), 'script.json: bad episode structure');
  const errs=validateEpisode(ep);
  need(!errs.length,`script.json: ${errs.join('; ')}`);
  format??=ep.format;
  need(format===ep.format&&PROFILES[format], 'render profile must match script.json format; author alternate cuts as separate episodes');
  const manifest=await readJSON(await inside(root,'production.json'));
  need(isObj(manifest)&&manifest.schema==='studio.production/1', 'production.json schema must be studio.production/1');
  need(!manifest.demo || allowDemo,'demo episode requires --allow-demo and cannot be approved for publishing');
  need(await readFile(await inside(root, ep.research||'research.md'),'utf8').then(x=>x.trim().length>15), 'research notes missing or empty');
  need((ep.facts||[]).every(f=>/^https?:\/\//i.test(f.source)), 'claims require a source URL');
  const fps=manifest.fps??30;
  need([24,25,30,50,60].includes(fps), 'fps must divide the 48 kHz mix clock');
  const samplesPerFrame=RATE/fps;
  need(isObj(manifest.assets)&&isObj(manifest.scenes),'assets and scenes must be keyed objects');
  const assets={};
  for (const [id,a] of Object.entries(manifest.assets)) {
    need(SAFE.test(id) && !Object.hasOwn(Object.prototype,id) && isObj(a) && ['audio','image','video','font'].includes(a.kind),`invalid asset ${id}`);
    need(a.approved===true && LICENSES.has(a.license) && typeof a.creator==='string' && a.creator.trim().length && typeof a.source==='string' && (/^https?:\/\//i.test(a.source) || (/^(original:|recorded:|local-model:)/.test(a.source)&&['original','commissioned','licensed'].includes(a.license))),`asset ${id}: unapproved, unverifiable or disallowed license`);
    if(['licensed','commissioned'].includes(a.license)) need(typeof a.licenseEvidence==='string' && a.licenseEvidence.trim().length>=12,`asset ${id}: archive license/consent evidence`);
    const path=await inside(root,a.file);
    need(/^[a-f0-9]{64}$/.test(a.sha256)&&a.sha256===await sha256(path),`asset ${id}: missing or changed SHA-256`);
    const data = a.kind==='font'?null:await streamData(path);
    if (data) need(data.streams.some(x=>x.codec_type===(a.kind==='audio'?'audio':'video')),`asset ${id}: missing declared stream`);
    assets[id]={...a,path,duration:data?Number(data.format.duration):null};
  }
  function asset(id,kinds,label){need(Object.hasOwn(assets,id)&&kinds.has(assets[id].kind),`${label}: unknown asset or wrong type: ${id}`);return assets[id];}
  const wordsData=await readJSON(await inside(root,manifest.words??'audio/words.json'));
  need(wordsData.schema==='studio.words/1' && isObj(wordsData.scenes), 'audio/words.json must use studio.words/1');
  let nextFrame=0;
  const allWords=[], scenes=[], timingWarnings=[];
  for(const s of ep.scenes) {
    need(SAFE.test(s.id)&&!Object.hasOwn(Object.prototype,s.id)&&Object.hasOwn(manifest.scenes,s.id),`invalid or unconfigured scene: ${s.id}`);
    const config=manifest.scenes[s.id];need(isObj(config),`bad configuration: ${s.id}`);
    const voice=asset(config.voice,new Set(['audio']),s.id);
    const n=await audioSamples(voice.path);
    const record=Object.hasOwn(wordsData.scenes,s.id)?wordsData.scenes[s.id]:undefined;
    need(record?.audioSha256===voice.sha256,`${s.id}: word timing doesn't match this narration; re-align after changing audio`);
    const textHash=createHash('sha256').update(s.text).digest('hex');
    need(record?.textSha256===textHash,`${s.id}: script changed; record and re-align revised narration`);
    const lw=wordsInSamples(record,n,s.id);
    const inScript=tokenize(s.text).map(norm).filter(Boolean), observed=lw.map(w=>norm(w.word));
    const same=inScript.length===observed.length&&inScript.every((w,i)=>w===observed[i]);
    if (!same) timingWarnings.push(`${s.id}: transcript differs from the script; compare and correct manually before approval`);
    if(record.method==='estimated') timingWarnings.push(`${s.id}: word timestamps are estimates`);
    const pause=Math.round((s.pauseBefore??0)*RATE), start=nextFrame*samplesPerFrame;
    const tail=Math.round((config.tail??0)*RATE);
    need(Number.isFinite(tail)&&tail>=0&&tail<=RATE*5,`${s.id}: tail must be 0..5s`);
    const frames=Math.ceil((n+pause+tail)/samplesPerFrame);
    const sceneEnd=frames*samplesPerFrame;
    const ref=(a,label)=>anchor(lw,a,`${s.id} ${label}`)+pause;
    const toFrame=sample=>Math.ceil(sample/samplesPerFrame); // Fire at the first frame not earlier than speech.
    const shots=Array.isArray(config.shots)?config.shots:config.visual?[{asset:config.visual,fit:config.fit,crop:config.crop}]:[];
    need(shots.length>0&&shots.length<=40,`${s.id}: at least one visual, at most 40 shots`);
    const list=shots.map((v,i)=>{
      need(isObj(v),`${s.id}: missing shot object`);
      asset(v.asset,IMAGE,`${s.id} shot`);
      need(i>0 ? Boolean(v.on) : !v.on,`${s.id}: first shot has no anchor; later shots require one`);
      need(['cover','contain'].includes(v.fit??'cover'),`${s.id}: fit cover or contain required`);
      const crop=v.crop??[0.5,0.5];
      need(Array.isArray(crop)&&crop.length===2&&crop.every(x=>Number.isFinite(x)&&x>=0&&x<=1),`${s.id}: crop must be [x,y] in 0..1`);
      need(Number.isFinite(v.seek??0)&&(v.seek??0)>=0,`${s.id}: invalid seek`);
      return { asset:v.asset,fit:v.fit??'cover',crop,startFrame:i?toFrame(ref(v.on,'shot')):0,seek:v.seek??0,hold:v.hold===true,motion:v.motion??'none' };
    });
    for(const [i,v] of list.entries()){
      v.endFrame=list[i+1]?.startFrame??frames;
      need(v.endFrame>v.startFrame && v.endFrame<=frames && ['none','push'].includes(v.motion),`${s.id}: shots must be in chronological order with valid motion`);
      const a=assets[v.asset];
      if(a.kind==='video'){
        need(v.motion==='none',`${s.id}: bake live-video camera motion in the source engine`);
        need(Number.isFinite(a.duration)&&v.seek<a.duration,`${s.id}: video seek exceeds plate length`);
        need(v.hold || v.seek+(v.endFrame-v.startFrame)/fps <= a.duration+1/fps,`${s.id}: shot ${v.asset} is too short; use a longer plate or explicitly allow a hold`);
      } else need(v.seek===0,`${s.id}: still images cannot seek`);
    }
    need(Array.isArray(config.events??[]),`${s.id}: events must be an array`);
    const events=(config.events||[]).map(e=>{
      need(isObj(e)&&['sfx','callout'].includes(e.type),`${s.id}: unsupported timed event`);
      const treatment=e.treatment??'default';
      need(['default','hook','label','stat'].includes(treatment),`${s.id}: unknown callout treatment`);
      need(e.atStart!==true||(e.type==='callout'&&['hook','label'].includes(treatment)&&!e.on),`${s.id}: first-frame callouts must be hooks or labels without a word anchor`);
      const local=e.atStart===true?0:ref(e.on,e.type);const frame=toFrame(local);
      need(frame<frames,`${s.id}: event outside scene`);
      if(e.type==='sfx'){asset(e.asset,new Set(['audio']),s.id);const gain=e.gain??-12;
        need(Number.isFinite(gain)&&gain>=-60&&gain<=0,`${s.id}: SFX gain must be -60..0dB`);
        return {type:'sfx',asset:e.asset,gain,sceneSample:local,frame:nextFrame+frame,timeMs:ms((start+local)/RATE)};
      }
      const count=Math.round((e.duration??1.5)*fps);
      need(typeof e.text==='string'&&e.text.trim()&&e.text.length<=44&&!/[\r\n]/.test(e.text)&&Number.isFinite(count)&&count>0,`${s.id}: invalid callout (one line, ≤44 characters)`);
      if(treatment==='stat')need(e.text.length<=10&&typeof e.context==='string'&&e.context.trim()&&e.context.length<=78&&!/[\r\n]/.test(e.context),`${s.id}: statistic needs a short numeral and readable comparison context`);
      return {type:'callout',text:e.text,treatment,context:e.context??null,localFrame:frame,endFrame:Math.min(frames,frame+count),frame:nextFrame+frame,timeMs:ms((start+local)/RATE)};
    });
    const captionsInPicture=events.filter(e=>e.type==='callout').sort((a,b)=>a.localFrame-b.localFrame);
    need(captionsInPicture.every((e,i)=>!i||e.localFrame>=captionsInPicture[i-1].endFrame), `${s.id}: callouts share one caption lane and may not overlap`);
    for(const w of lw) allWords.push({word:w.word,scene:s.id,startMs:ms((start+pause+w.startSample)/RATE),endMs:ms((start+pause+w.endSample)/RATE)});
    const bed=(key,dflt)=>{
      const v=config[key]??manifest[key];if(v==null)return null;
      need(isObj(v),`${s.id}: ${key} must specify asset and gain`);
      asset(v.asset,new Set(['audio']),s.id);const gain=v.gain??dflt;
      need(Number.isFinite(gain)&&gain>=-60&&gain<=0,`${s.id}: invalid ${key} gain`);
      return {asset:v.asset,gain};
    };
    scenes.push({id:s.id,text:s.text,chapter:config.chapter??null,voice:config.voice,startFrame:nextFrame,endFrame:nextFrame+frames,frames,n,pause,timing:record.method,
      camera:s.camera,lighting:s.lighting,specEffects:s.effects??[],shots:list,events,music:bed('music',-22),ambience:bed('ambience',-30)});
    nextFrame+=frames;
  }
  const seconds=nextFrame/fps, profile=PROFILES[format];
  need(seconds>=profile.min && seconds<=profile.max,`${format} duration ${seconds.toFixed(2)}s not in ${profile.min}..${profile.max}s from measured narration`);
  if(manifest.thumbnail)asset(manifest.thumbnail,new Set(['image']),'thumbnail');
  const font=manifest.font??null;
  if(font)asset(font,new Set(['font']),'font');
  if(manifest.burnCaptions||scenes.some(s=>s.events.some(e=>e.type==='callout')))need(font,'callouts and burned captions need a declared font');
  const chapters=scenes.filter(s=>s.chapter!==null);
  need(chapters.every(s=>typeof s.chapter==='string'&&s.chapter.length<=90&&s.chapter.trim()&&!/[\r\n]/.test(s.chapter)), 'chapter labels must be short single lines');
  const plan={schema:'studio.compiled/1',title:ep.title,format,language:ep.language,demo:!!manifest.demo,fps,profile,root,seconds,frames:nextFrame,samplesPerFrame,scenes,assets,allWords,font,
    timingWarnings,retention:retention(ep,{durations:scenes.map(s=>s.n/RATE)}), thumbnail:manifest.thumbnail??null,
    captions:captionCues(allWords),burnCaptions:manifest.burnCaptions===true,research:ep.research??'research.md'};
  plan.editorial=editorialReport(plan,manifest.editorial,ep.facts);
  const audition=manifest.voiceReview;
  const speechHashes=new Set(scenes.map(s=>assets[s.voice].sha256));
  if(!isObj(audition)||typeof audition.reviewer!=='string'||!audition.reviewer.trim()||
     !Array.isArray(audition.voiceSha256)||[...speechHashes].some(h=>!audition.voiceSha256.includes(h))||
     audition.naturalPacing!==true||audition.pronunciation!==true||audition.rights!==true)
    plan.editorial.review.push('Voice audition approval missing for these exact recordings; listen dry to the opener and the difficult words before release.');
  return plan;
}
