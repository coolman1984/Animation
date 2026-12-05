// Editorial preflight is intentionally not a promise of audience retention.
// It checks the cut plan from measured narration, then asks a human to judge the pictures.
const canonical=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{M}\p{P}]/gu,'').replace(/\s+/g,' ').trim();
export function editorialReport(plan,story=null,facts=[]) {
  const review=[],fps=plan.fps;
  const need=(ok,msg)=>{if(!ok)review.push(msg);};
  const scenes=plan.scenes;
  if(!story) return {configured:false,review:['No editorial plan: record the hook, stakes, visual contrast and payoff before release.'],beats:[]};
  const scene=id=>scenes.find(x=>x.id===id);
  const cuts=scenes.flatMap(s=>s.shots.map(v=>({scene:s.id,asset:v.asset,motion:v.motion,start:(s.startFrame+v.startFrame)/fps,end:(s.startFrame+v.endFrame)/fps})));
  const beatRoles=plan.format==='short'?['hook','mechanism','stakes','hope','action']:['hook','mechanism','stakes','action'];
  const beats=beatRoles.map(role=>({role,scene:story.beats?.[role],at:scene(story.beats?.[role])?.startFrame/fps}));
  need(beats.every((b,i)=>Number.isFinite(b.at)&&(!i||b.at>beats[i-1].at)),'Name the distinct story beats in order; one fact after another is not a story.');
  need(beats[0]?.at===0,'The subject and promise belong in frame 0.');
  const h=scene(story.beats?.hook),q=story.question;
  const firstFrameQuestion=h?.events?.find(e=>e.type==='callout'&&e.treatment==='hook'&&e.localFrame===0);
  need(typeof q==='string'&&/[?؟]/.test(q)&&!!firstFrameQuestion&&canonical(firstFrameQuestion.text)===canonical(q),
    'Put one readable question on frame 0. Declare it as the hook treatment, rather than delaying text to the first recognized word.');
  need(typeof story.subject==='string'&&story.subject.trim().length>3,
    'Describe which subject should be immediately recognizable, then verify it in the first-frame still.');
  const stakes=scene(story.beats?.stakes);
  if(story.stat){
    const reveal=stakes?.events?.find(e=>e.type==='callout'&&e.treatment==='stat');
    const fact=facts.find(f=>f.id===story.stat.factId);
    need(reveal&&canonical(reveal.context)===canonical(story.stat.comparedWith)&&!!canonical(story.stat.comparedWith)&&/^https:\/\//i.test(fact?.source??''),
      'Give the key number its own visual, include the comparison group on-screen, and connect it to a sourced fact.');
  }
  const w=plan.allWords;
  const start=w[0]?.startMs/1000, finish=w.at(-1)?.endMs/1000;
  const tail=plan.seconds-finish;
  if(plan.format==='short') {
    need(Number.isFinite(start)&&start<=0.55,'The first spoken line starts late; remove dead air.');
    need(Number.isFinite(tail)&&tail<=2,'The Short has more than two seconds after the final words. End on the takeaway instead of a logo hold.');
    for (const [i,shot] of cuts.entries()) {
      const previous=cuts[i-1];
      if(previous&&plan.assets[previous.asset]?.sha256===plan.assets[shot.asset]?.sha256)
        need(false,`Cut ${i+1} repeats the previous picture; choose a new visual idea rather than a different asset name.`);
      if(shot.end-shot.start>5.05&&!story.holds?.some(h=>h.scene===shot.scene&&h.asset===shot.asset&&typeof h.reason==='string'&&h.reason.trim().length>=12))
        need(false,`Cut ${i+1} (${shot.scene}) holds longer than five seconds; add a meaningful visual beat or justify the hold.`);
    }
    need(typeof story.contrast==='string'&&story.contrast.trim().length>=12,'Describe the visual contrast from explanation to real life.');
  }
  return {configured:true,format:plan.format,question:q,subject:story.subject,contrast:story.contrast,beats,cuts,firstVoiceSec:start,endTailSec:tail,review,
    externalReview:'Inspect stills including frame zero, ask an independent reviewer who is authorized to see the cut, and fix the most consequential note first.'};
}
