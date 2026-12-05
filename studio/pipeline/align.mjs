import {createHash} from 'node:crypto';
import {mkdtemp,realpath,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {caption,WORD_TIMING} from '../lib/whisper.mjs';
import {inside,readJSON,sha256,streamData} from './compile.mjs';
import {estimateWords} from '../lib/wordtime.mjs';

export async function align(folder,out,{backend='faster-whisper',model,estimate=false,log=()=>{}}={}){
  const root=await realpath(folder);
  const ep=await readJSON(await inside(root,'script.json'));
  const manifest=await readJSON(await inside(root,'production.json'));
  const output={schema:'studio.words/1',scenes:Object.create(null)};
  const stash=new Map();
  const dir=await mkdtemp(join(tmpdir(),'studio-align-'));
  try{
    for(const [i,s] of ep.scenes.entries()){
      const a=manifest.assets[manifest.scenes[s.id].voice];
      const f=await inside(root,a.file);
      const audioSha256=await sha256(f),textSha256=createHash('sha256').update(s.text).digest('hex');
      if(a.sha256!==audioSha256) throw Error(`${s.id}: voice failed its approved SHA-256`);
      const key=[audioSha256,textSha256,s.language??ep.language].join(':');
      if(stash.has(key)){output.scenes[s.id]=stash.get(key);continue;}
      log(`Aligning ${s.id}`);
      const duration=Number((await streamData(f)).streams.find(v=>v.codec_type==='audio')?.duration);
      if(!Number.isFinite(duration)||duration<=0)throw Error(`${s.id}: invalid audio duration`);
      let words, method, source;
      if(estimate){
        const r=estimateWords(s.text,duration,{lang:s.language??ep.language});
        words=r.map(w=>({word:w.w??w.word,start:w.start,end:w.end}));
        method='estimated';source='repo wordtime heuristic';
      }else{
        const r=caption(f,{backend,model,lang:s.language??ep.language,out:join(dir,String(i))});
        if(!r.ok)throw Error(r.message);
        words=r.transcript.words.map(w=>({word:w.w,start:Math.max(0,w.start),end:Math.min(w.end,duration)})).filter(w=>w.end>w.start);
        method=[WORD_TIMING.fast,WORD_TIMING.cpp].includes(r.wordTiming)?'asr':'estimated';
        source=r.wordTiming??r.backend;
      }
      const item={audioSha256,textSha256,method,source,words};
      stash.set(key,item);output.scenes[s.id]=item;
    }
    await writeFile(out,JSON.stringify(output,null,2)+'\n',{flag:'wx'});
  }finally{await rm(dir,{recursive:true,force:true});}
  return output;
}
