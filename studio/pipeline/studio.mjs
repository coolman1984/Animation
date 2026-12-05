#!/usr/bin/env node
import {mkdir} from 'node:fs/promises';
import {resolve,relative,sep,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {compile,sha256,readJSON} from './compile.mjs';
import {build,json,review} from './render.mjs';

const usage=`Usage from studio/:
  npm run produce -- align EPISODE --out=EPISODE/audio/words.json --model=/path/to/whisper-model
  npm run produce -- check EPISODE
  npm run produce -- review EPISODE --out=NEW_REVIEW_DIR
  npm run produce -- build EPISODE --out=NEW_RENDER_DIR
  npm run produce -- check-release RENDER_DIR --approval=APPROVAL.json
Flags: --backend=faster-whisper|whisper.cpp|sherpa-onnx, --estimate (preview only), --allow-demo (never publishable).
Builds only local files. There is no upload operation.`;

export async function main(argv){
  const {values:v,positionals}=parseArgs({args:argv,allowPositionals:true,options:{
    out:{type:'string'},backend:{type:'string'},model:{type:'string'},estimate:{type:'boolean'},
    'allow-demo':{type:'boolean'},approval:{type:'string'},help:{type:'boolean',short:'h'}
  }});
  const [cmd,folder]=positionals;
  if(v.help||!cmd){console.log(usage);return;}
  if(!folder||positionals.length!==2)throw Error(usage);
  if(cmd==='check-release'){
    if(!v.approval)throw Error('provide a manual signed-off review record via --approval');
    const plan=await readJSON(join(folder,'delivery.json')), record=await readJSON(resolve(v.approval));
    const hash=await sha256(join(folder,'video.mp4'));
    if(plan.demo||plan.technical!=='pass'||plan.releaseBlocks?.length||hash!==plan.sha256||hash!==record.videoSha256||
        !record.reviewer?.trim()||Number.isNaN(Date.parse(record.reviewedAt))||
        !['watch','listen','scriptAndFacts','assetRights','captionAndDisclosure'].every(k=>record[k]===true))
      throw Error('Release check refused; inspect QA, flagged timings, demo status, and reviewer/hash fields');
    console.log('Release checklist accepted for the exact local video. No upload performed.');return;
  }
  if(!['align','check','review','build'].includes(cmd))throw Error(usage);
  if(cmd==='align'){
    if(!v.out)throw Error('align needs --out, pointing to a new file');
    const {align}=await import('./align.mjs');
    const result=await align(folder,resolve(v.out),{backend:v.backend,model:v.model,estimate:v.estimate,log:console.log});
    console.log(`Wrote timings for ${Object.keys(result.scenes).length} scenes`);return;
  }
  const p=await compile(folder,{allowDemo:v['allow-demo']});
  const result={schema:p.schema,title:p.title,language:p.language,format:p.format,demo:p.demo,width:p.profile.width,height:p.profile.height,
    fps:p.fps,duration:p.seconds,frames:p.frames,scenes:p.scenes,retention:p.retention,editorial:p.editorial,timingWarnings:p.timingWarnings};
  if(cmd==='check'){console.log(JSON.stringify(result,null,2));return;}
  if(!v.out)throw Error(`${cmd} needs --out for a fresh output directory`);
  const dest=resolve(v.out);
  const r=relative(p.root,dest);
  if(r===''||(!r.startsWith('..'+sep)&&r!=='..'&&!r.includes(':')))throw Error('output must be separate from episode inputs');
  await mkdir(dest); // Fresh run: never clobber review evidence or a previous export.
  await json(join(dest,'timeline.json'),result);
  await json(join(dest,'words.json'),p.allWords);
  await json(join(dest,'editorial.json'),p.editorial);
  if(cmd==='review'){await review(p,dest);console.log(`Preflight sheets: ${join(dest,'qa')}`);return;}
  const done=await build(p,dest,{log:console.log});console.log(JSON.stringify(done,null,2));
}

if(process.argv[1] && resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){
  main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
}
