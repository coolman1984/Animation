// Mechanical exercise only: generated test tone and color cards. Do not publish.
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {run} from '../lib/render.mjs';
import {sha256} from './compile.mjs';
import {json} from './render.mjs';

const [profile='short',target]=process.argv.slice(2);
if(!target||!['short','long'].includes(profile))throw Error('Usage: node pipeline/demo.mjs short|long NEW_DEMO_DIR');
const dir=resolve(target);await mkdir(dir);await mkdir(join(dir,'audio'));
const n=profile==='short'?3:31, span=profile==='short'?2:20;
const voice=join(dir,'audio','tone.wav');
await run('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i',`sine=frequency=255:sample_rate=48000:duration=${span}`,'-c:a','pcm_s16le',voice]);
const assets={tone:{kind:'audio',file:'audio/tone.wav',creator:'Animation fixture',license:'original',source:'original:test non-speech tone',approved:true,sha256:await sha256(voice)}};
for(let k=0;k<3;k++){
  const w=320,h=240, rgb=Buffer.alloc(w*h*3);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
    const at=(y*w+x)*3,t=Math.round(48*Math.sin(x/w*Math.PI)+35*y/h);
    rgb[at]=18+t+(k===0?64:0);rgb[at+1]=25+t+(k===1?64:0);rgb[at+2]=41+t+(k===2?48:0);
  }
  const name=`card${k}.ppm`,path=join(dir,name);
  await writeFile(path,Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`),rgb]));
  assets[`card${k}`]={kind:'image',file:name,creator:'Animation fixture',license:'original',source:'original:test color plate',approved:true,sha256:await sha256(path)};
}
const clip={schema:'studio.episode/1',format:profile,title:'Mechanical test only',promise:'Duration and clock stability, not viewer content.',language:'en',scenes:[]};
const prod={schema:'studio.production/1',demo:true,fps:30,assets,scenes:{}};
const w={schema:'studio.words/1',scenes:{}};
for(let i=0;i<n;i++){
  const id=`s${i+1}`,text='Test only';
  clip.scenes.push({id,text,emotion:'neutral',camera:{shot:'wide',move:'static'},lighting:{key:'natural'}});
  prod.scenes[id]={voice:'tone',visual:`card${i%3}`,...([0,10,20].includes(i)?{chapter:`Test section ${i+1}`}:{})};
  w.scenes[id]={audioSha256:assets.tone.sha256,textSha256:createHash('sha256').update(text).digest('hex'),
    method:'estimated',source:'demo synthetic markers, no spoken words',words:[{word:'Test',start:.1,end:.3},{word:'only',start:.4,end:.6}]};
}
await json(join(dir,'script.json'),clip);
await json(join(dir,'production.json'),prod);
await json(join(dir,'audio','words.json'),w);
await writeFile(join(dir,'research.md'),'Mechanical fixture. No public facts are asserted. Never publish.\n');
console.log(`Created ${profile} demo (${n*span}s planned); build with --allow-demo`);
