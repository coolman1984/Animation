import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,symlink,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {anchor,captionCues,inside,wordsInSamples,PROFILES} from '../pipeline/compile.mjs';

test('anchors preserve Arabic word matching and reject ambiguous or missing cues',()=>{
  const w=[{word:'أثَّر،',startSample:901},{word:'السكر',startSample:1234},{word:'أثر',startSample:2010}];
  assert.throws(()=>anchor(w,{word:'اثر'}),/2 matches/);
  assert.equal(anchor(w,{word:'اثر',occurrence:2}),2010);
  assert.equal(anchor(w,{word:'السكر'}),1234);
  assert.throws(()=>anchor(w,{word:'القلب'}),/0 matches/);
  assert.throws(()=>anchor(w,{word:'اثر',occurrence:0}),/no occurrence/);
});
test('word timing is sample-based, bounded and monotonic',()=>{
  const r={method:'asr',words:[{word:'start',start:.001,end:.200},{word:'there',start:.200,end:.9}]};
  const out=wordsInSamples(r,48000,'s');
  assert.deepEqual(out.map(w=>[w.startSample,w.endSample]),[[48,9600],[9600,43200]]);
  assert.throws(()=>wordsInSamples(r,40000,'s'),/outside measured audio/);
  assert.throws(()=>wordsInSamples({...r,words:[r.words[1],r.words[0]]},48000,'s'),/out-of-order/);
});
test('captions never span an edit even if words are close together',()=>{
  const a={word:'One',scene:'a',startMs:10,endMs:200},b={word:'Two',scene:'b',startMs:220,endMs:400};
  assert.deepEqual(captionCues([a,b]),[{text:'One',start:.01,end:.2},{text:'Two',start:.22,end:.4}]);
  assert.deepEqual(captionCues([]),[]);
});
test('profile geometries are correct and long requires more than 10 minutes',()=>{
  assert.deepEqual([PROFILES.short.width,PROFILES.short.height],[1080,1920]);
  assert.deepEqual([PROFILES.long.width,PROFILES.long.height],[1920,1080]);
  assert.ok(PROFILES.long.min>600);
});
test('absolute paths, traversal, and symlinks outside the episode are rejected',async t=>{
  const d=await mkdtemp(join(tmpdir(),'studio-path-test-'));
  t.after(()=>rm(d,{recursive:true,force:true}));
  const ep=join(d,'episode');await mkdir(ep);
  const external=join(d,'private.txt');await writeFile(external,'no');
  await assert.rejects(inside(ep,external),/episode-relative/);
  await assert.rejects(inside(ep,'../private.txt'),/episode-relative/);
  const safe=join(ep,'public.txt');await writeFile(safe,'ok');
  assert.equal(await inside(ep,'public.txt'),await inside(ep,'public.txt'));
  if(process.platform!=='win32'){
    await symlink(external,join(ep,'link.txt'));
    await assert.rejects(inside(ep,'link.txt'),/escapes episode/);
  }
});

import {editorialReport} from '../pipeline/editorial.mjs';
test('editorial review distinguishes a first-frame question and a sourced statistic from decorative edits',()=>{
  const scenes=['open','why','number','hope','end'].map((id,i)=>({id,startFrame:i*120,events:[],
    shots:[{asset:'art'+i,motion:'none',startFrame:0,endFrame:120}]}));
  scenes[0].events.push({type:'callout',treatment:'hook',localFrame:0,text:'What happens to your heart?'});
  scenes[2].events.push({type:'callout',treatment:'stat',context:'vs people without diabetes'});
  const plan={fps:30,format:'short',seconds:20,scenes,allWords:[{startMs:220,endMs:18900}],assets:Object.fromEntries(scenes.map((s,i)=>['art'+i,{sha256:String(i)}]))};
  const story={beats:{hook:'open',mechanism:'why',stakes:'number',hope:'hope',action:'end'},question:'What happens to your heart?',subject:'Clear heart silhouette',contrast:'Cool explanation then warm outdoors',stat:{factId:'risk',comparedWith:'vs people without diabetes'}};
  const facts=[{id:'risk',source:'https://example.com/fact'}];
  assert.deepEqual(editorialReport(plan,story,facts).review,[]);
  scenes[0].events[0].localFrame=5;
  scenes[2].events[0].context='';
  scenes[1].shots[0].asset='art0';
  plan.seconds=23;
  assert.match(editorialReport(plan,story,facts).review.join('|'),/frame 0.*comparison group.*two seconds.*repeats/);
});
