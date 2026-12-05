// Episode contract: <episode>/script.json is the one file between writing and directing (docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md §1).
// Each scene carries its narration, emotion, camera, lighting and effects; the voice is generated first and becomes the
// clock (audio drives code): scene times come from the real voice durations, never from hand-typed seconds.
//
//   validateEpisode(ep)              → [errors]      structure (schema: templates/script.schema.json, "studio.episode/1")
//   retention(ep, { durations })     → { metrics, warnings }   the guide's retention rules, measured (skill retention-writer)
//   estimateDurations(ep)            → seconds per scene from word count at the format's pace (before any voice exists)
//   timeline(ep, durations)          → [{ id, start, end, voiceStart }] scenes on the film clock (pauses included)
//   toVoiceLines(ep, dir)            → lib/voice.mjs generate() jobs, one per scene
//   buildEpisode(name, steps)        → takes/<name>/audio/{voiceover.wav, words.json, lipsync.json, timeline.json} + output/thumbnail.png
//
// Episodes live in studio/episodes/<name>/ (script.json + research.md, committed). Renders go to studio/takes/<name>/ (never committed).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { STUDIO } from './capabilities.mjs';
import { run } from './render.mjs';
import { tokenize, offsetWords } from './wordtime.mjs';

export const SCHEMA_ID = 'studio.episode/1';
export const EPISODES = join(STUDIO, 'episodes');
export const FORMATS = Object.freeze({
  // words per second (guide §2 "Zero Fluff"), the longest gap between pattern interrupts, hook budget.
  short: { wps: [3.5, 4], interruptMax: 4, interruptMin: 2, hookMax: 3, maxDuration: 180 },
  long: { wps: [2.5, 3], interruptMax: 20, interruptMin: 10, promiseBy: 15, minDuration: 300 },
});
export const BEATS = ['hook', 'promise', 'escalation', 'pivot', 'twist', 'body', 'reveal', 'payoff', 'cta'];
export const SHOTS = ['extreme-wide', 'wide', 'medium', 'close', 'extreme-close', 'over-shoulder', 'top', 'pov', 'insert'];
export const MOVES = ['static', 'push-in', 'pull-out', 'orbit', 'pan', 'tilt', 'dolly', 'truck', 'crane', 'handheld', 'shake', 'whip', 'rack-focus'];
export const ANGLES = ['eye', 'low', 'high', 'dutch', 'top', 'worm'];
export const LIGHTS = ['high-key', 'low-key', 'rim', 'silhouette', 'neon', 'natural', 'practical', 'god-rays', 'flash'];
export const EFFECTS = ['sfx', 'vfx', 'text', 'graphic', 'shake', 'flash', 'particles', 'zoom', 'music-hit', 'silence'];
export const INTERRUPTS = ['visual', 'audio', 'graphic', 'angle', 'lighting', 'cut'];
const HEX = /^#[0-9a-f]{6}$/i;

// Greetings and filler openers the guide bans ("no greeting, no intro"), Arabic (MSA + Egyptian) and English.
export const GREETINGS = ['السلام عليكم', 'مرحبا', 'أهلا', 'اهلا', 'أهلاً', 'اهلاً', 'إزيكم', 'ازيكم', 'يا جماعة', 'في فيديو النهارده', 'في الفيديو ده', 'قبل ما نبدأ', 'متنساش تشترك', 'hello', 'hi ', 'hey guys', 'welcome', 'in this video', "today we're", 'today we are', 'before we start', "don't forget to subscribe"];
export const FLUFF = ['بدون مقدمات', 'بدون إطالة', 'كما نعلم جميعا', 'كما تعلمون', 'في الحقيقة', 'بصراحة كده', 'زي ما قلنا', 'without further ado', 'as we all know', 'it goes without saying', 'needless to say', 'at the end of the day', 'basically', 'let me tell you'];
const norm = (s) => String(s || '').toLowerCase().normalize('NFC');

export function loadEpisode(name) {
  const dir = resolveEpisodeDir(name), file = join(dir, 'script.json');
  if (!existsSync(file)) throw new Error(`no episode script: ${file} (start from studio/episodes/example-honey/script.json)`);
  return { dir, file, ep: JSON.parse(readFileSync(file, 'utf8')) };
}
export function resolveEpisodeDir(name) {
  if (!name) throw new Error('episode name required');
  if (existsSync(join(name, 'script.json'))) return resolve(name);
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(name)) throw new Error(`episode name must be a folder name in studio/episodes (got ${name})`);
  return join(EPISODES, name);
}

// ---------- structure ----------
export function validateEpisode(ep) {
  const e = [];
  if (!ep || typeof ep !== 'object') return ['script.json must be a JSON object'];
  if (ep.schema !== SCHEMA_ID) e.push(`schema must be "${SCHEMA_ID}"`);
  if (!String(ep.title || '').trim()) e.push('title required');
  if (!FORMATS[ep.format]) e.push(`format must be ${Object.keys(FORMATS).join(' | ')}`);
  if (!['ar', 'en'].includes(ep.language)) e.push('language must be ar | en');
  if (ep.format === 'long' && !String(ep.promise || '').trim()) e.push('long episodes need "promise": what the title and thumbnail promise (confirmed in the first 15 s)');
  if (!Array.isArray(ep.scenes) || !ep.scenes.length) return [...e, 'scenes must be a non-empty array'];
  const ids = new Set(), facts = new Set();
  for (const f of ep.facts || []) {
    if (!f?.id || facts.has(f.id)) e.push(`fact id missing or duplicate: ${f?.id}`); facts.add(f?.id);
    if (!String(f?.claim || '').trim()) e.push(`fact ${f?.id}: claim required`);
    if (!String(f?.source || '').trim()) e.push(`fact ${f?.id}: source required (research first: a claim without a source is not a fact)`);
  }
  ep.scenes.forEach((s, i) => {
    const at = `scene ${s?.id || i + 1}`;
    if (!s?.id || ids.has(s.id)) e.push(`${at}: id missing or duplicate`); ids.add(s?.id);
    if (!String(s?.text || '').trim()) e.push(`${at}: text (narration) required`);
    if (s?.beat !== undefined && !BEATS.includes(s.beat)) e.push(`${at}: beat must be one of ${BEATS.join(', ')}`);
    if (!String(s?.emotion || '').trim()) e.push(`${at}: emotion required (what the viewer should feel)`);
    const c = s?.camera;
    if (!c || typeof c !== 'object') e.push(`${at}: camera { shot, move, angle } required`);
    else {
      if (!SHOTS.includes(c.shot)) e.push(`${at}: camera.shot must be one of ${SHOTS.join(', ')}`);
      if (!MOVES.includes(c.move)) e.push(`${at}: camera.move must be one of ${MOVES.join(', ')}`);
      if (c.angle !== undefined && !ANGLES.includes(c.angle)) e.push(`${at}: camera.angle must be one of ${ANGLES.join(', ')}`);
    }
    const l = s?.lighting;
    if (!l || typeof l !== 'object') e.push(`${at}: lighting { key } required`);
    else {
      if (!LIGHTS.includes(l.key)) e.push(`${at}: lighting.key must be one of ${LIGHTS.join(', ')}`);
      if (l.color !== undefined && !HEX.test(l.color)) e.push(`${at}: lighting.color must be #rrggbb`);
    }
    if (s?.effects !== undefined && !Array.isArray(s.effects)) e.push(`${at}: effects must be an array`);
    for (const [k, fx] of (Array.isArray(s?.effects) ? s.effects : []).entries()) {
      if (!EFFECTS.includes(fx?.type)) e.push(`${at}: effects[${k}].type must be one of ${EFFECTS.join(', ')}`);
      if (fx?.on !== undefined && !norm(s.text).includes(norm(fx.on))) e.push(`${at}: effects[${k}].on "${fx.on}" is not a word in the scene text (effects hit on spoken words)`);
      if (fx?.at !== undefined && !(fx.at >= 0)) e.push(`${at}: effects[${k}].at must be seconds >= 0 inside the scene`);
    }
    if (s?.interrupt !== undefined && !INTERRUPTS.includes(s.interrupt)) e.push(`${at}: interrupt must be one of ${INTERRUPTS.join(', ')}`);
    if (s?.pauseBefore !== undefined && !(s.pauseBefore >= 0 && s.pauseBefore <= 3)) e.push(`${at}: pauseBefore must be 0..3 seconds`);
    for (const f of s?.facts || []) if (!facts.has(f)) e.push(`${at}: fact ${f} is not in "facts"`);
  });
  for (const [k, loop] of (ep.loops || []).entries()) {
    if (!loop?.id || !String(loop.question || '').trim()) e.push(`loops[${k}]: id and question required`);
    if (!ids.has(loop?.opens)) e.push(`loop ${loop?.id}: opens must be a scene id`);
    if (!ids.has(loop?.closes)) e.push(`loop ${loop?.id}: closes must be a scene id`);
    if (ids.has(loop?.opens) && ids.has(loop?.closes) && sceneIndex(ep, loop.closes) <= sceneIndex(ep, loop.opens)) e.push(`loop ${loop.id}: must close in a later scene than it opens`);
  }
  if (ep.thumbnail !== undefined) e.push(...validateThumbnailSpec(ep.thumbnail).map(x => `thumbnail: ${x}`));
  return e;
}
const sceneIndex = (ep, id) => ep.scenes.findIndex(s => s.id === id);

// Thumbnail rules from the guide: a dedicated 3D scene, dramatic angle, high contrast, ≤ 3 visual elements and ≤ 3 words.
export const THUMB_ANGLES = ['low', 'high', 'dutch', 'hero', 'top', 'close'];
export const THUMB_KINDS = ['sphere', 'box', 'cylinder', 'cone', 'torus', 'pillar', 'coin', 'jar', 'crystal', 'arrow', 'model', 'image'];
export function validateThumbnailSpec(t) {
  const e = [];
  if (!t || typeof t !== 'object') return ['must be an object { words, angle, elements, palette }'];
  const words = tokenize(t.words);
  if (!words.length) e.push('words required (1 to 3)');
  if (words.length > 3) e.push(`at most 3 words (got ${words.length}: "${t.words}")`);
  if (!THUMB_ANGLES.includes(t.angle)) e.push(`angle must be one of ${THUMB_ANGLES.join(', ')} (dramatic, never flat eye level)`);
  if (!Array.isArray(t.elements) || !t.elements.length) e.push('elements required (1 to 3)');
  else if (t.elements.length > 3) e.push(`at most 3 visual elements (got ${t.elements.length})`);
  for (const [i, el] of (Array.isArray(t.elements) ? t.elements : []).entries()) {
    if (!THUMB_KINDS.includes(el?.kind)) e.push(`elements[${i}].kind must be one of ${THUMB_KINDS.join(', ')}`);
    if (el?.color !== undefined && !HEX.test(el.color)) e.push(`elements[${i}].color must be #rrggbb`);
    if ((el?.kind === 'model' || el?.kind === 'image') && !/^[\w./-]+\.(glb|gltf|png|jpe?g|webp)$/i.test(el?.src || '')) e.push(`elements[${i}].src must be a studio-relative .glb/.gltf/.png/.jpg/.webp path`);
    if (/\.\./.test(el?.src || '')) e.push(`elements[${i}].src must stay inside studio/`);
  }
  const p = t.palette || {};
  for (const k of ['bg', 'key', 'rim', 'text', 'stroke']) if (p[k] !== undefined && !HEX.test(p[k])) e.push(`palette.${k} must be #rrggbb`);
  const ratio = contrastRatio(p.text || '#ffffff', p.stroke || '#000000');
  if (ratio < 7) e.push(`text/stroke contrast ${ratio.toFixed(1)}:1 is too low for a thumbnail (need >= 7:1 at 25 % size)`);
  if (t.side !== undefined && !['left', 'right'].includes(t.side)) e.push('side must be left | right');
  return e;
}
export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(a, b) { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); }

// ---------- timing (audio drives code) ----------
export function estimateDurations(ep) {
  const f = FORMATS[ep.format] || FORMATS.short, wps = (f.wps[0] + f.wps[1]) / 2;
  return ep.scenes.map(s => +(tokenize(s.text).length / wps).toFixed(3));
}
// Scenes placed back to back on the voice: each scene's pauseBefore is silence before its first word.
// voice.lead (s before the first word) and voice.gap (a breath between lines, e.g. 0.6 for a calm explainer) are optional, default 0.
export function timeline(ep, durations = estimateDurations(ep)) {
  let t = 0;
  const lead = +(ep.voice?.lead || 0), gap = +(ep.voice?.gap || 0);
  return ep.scenes.map((s, i) => {
    const start = t, voiceStart = +(start + (i === 0 ? lead : gap) + (s.pauseBefore || 0)).toFixed(3), end = +(voiceStart + durations[i]).toFixed(3);
    t = end;
    return { id: s.id, beat: s.beat || null, start: +start.toFixed(3), voiceStart, end, duration: +(end - start).toFixed(3) };
  });
}

// ---------- retention rules (guide §2), measured ----------
const changed = (a, b) => ['shot', 'move', 'angle'].some(k => a.camera?.[k] !== b.camera?.[k]) || a.lighting?.key !== b.lighting?.key || a.lighting?.color !== b.lighting?.color;
export function retention(ep, { durations } = {}) {
  const f = FORMATS[ep.format] || FORMATS.short, tl = timeline(ep, durations || estimateDurations(ep));
  const total = tl.at(-1)?.end || 0, words = ep.scenes.reduce((a, s) => a + tokenize(s.text).length, 0);
  const warnings = [], warn = (rule, message, at) => warnings.push({ rule, message, ...(at !== undefined ? { at: +(+at).toFixed(2) } : {}) });
  const first = ep.scenes[0], firstText = norm(first.text);
  // 1. Hook
  for (const g of GREETINGS) if (firstText.startsWith(norm(g)) || (ep.format === 'short' && firstText.includes(norm(g)))) { warn('hook', `the first line greets or introduces ("${g.trim()}"): open on the hook itself`, 0); break; }
  if (ep.format === 'short') {
    if (first.beat !== 'hook') warn('hook', 'shorts open on a scene with beat "hook" (a paradox, no greeting)');
    if (tl[0].end > f.hookMax) warn('hook', `the hook takes ~${tl[0].end.toFixed(1)} s; a short's paradox must land in under ${f.hookMax} s (cut words)`, 0);
    for (const b of ['escalation', 'pivot', 'twist']) if (!ep.scenes.some(s => s.beat === b)) warn('structure', `no "${b}" beat: shorts run hook → escalation → pivot → twist`);
    if (total > f.maxDuration) warn('structure', `~${total.toFixed(0)} s is long for a short (max ${f.maxDuration} s)`);
  } else {
    const promise = tl.find((x, i) => ['promise', 'hook'].includes(ep.scenes[i].beat));
    if (!promise || promise.start > f.promiseBy) warn('promise', `confirm the title/thumbnail promise in the first ${f.promiseBy} s (a "promise" or "hook" beat starting by ${f.promiseBy} s)`);
    if (total < f.minDuration) warn('structure', `~${(total / 60).toFixed(1)} min: long-form rules assume 10+ minutes (min ${f.minDuration / 60} min); check the format`);
  }
  // 2. Open loops: a main question answered only in the last quarter (long), and nested loops with no gap.
  const loops = (ep.loops || []).map(l => ({ ...l, o: tl[sceneIndex(ep, l.opens)], c: tl[sceneIndex(ep, l.closes)] })).filter(l => l.o && l.c).sort((a, b) => a.o.start - b.o.start);
  if (!loops.length) warn('loops', 'no open loops: ask a question the viewer needs answered, and answer it later');
  const main = loops.find(l => l.main) || loops[0];
  if (main && ep.format === 'long') {
    if (main.o.start > f.promiseBy) warn('loops', `the main question "${main.question}" opens at ${main.o.start.toFixed(1)} s; open it with the promise (first ${f.promiseBy} s)`, main.o.start);
    if (main.c.start < total * 0.75) warn('loops', `the main question is answered at ${main.c.start.toFixed(1)} s, before the last quarter (${(total * 0.75).toFixed(1)} s)`, main.c.start);
  }
  const lastClose = Math.max(...loops.map(l => l.c.start));
  for (const l of loops) {
    if (l.c.start >= lastClose) continue; // the final answer may end the video
    const bridged = loops.some(m => m !== l && m.o.start <= l.c.start && m.c.start > l.c.start);
    if (!bridged) warn('loops', `loop "${l.id}" closes at ${l.c.start.toFixed(1)} s with no other question still open: open the next question BEFORE answering this one`, l.c.start);
  }
  // 3. Pattern interrupts: a scene change in camera or light, an explicit interrupt, or an effect inside a scene.
  const events = [0];
  ep.scenes.forEach((s, i) => {
    if (i && (changed(s, ep.scenes[i - 1]) || s.interrupt)) events.push(tl[i].start);
    // factory shots (FACTORY.md): a later shot cut on a word is a visual interrupt too
    (s.shots || []).slice(1).forEach(sh => events.push(sh.at !== undefined ? tl[i].voiceStart + sh.at : sh.on !== undefined ? tl[i].voiceStart + wordOffset(s.text, sh.on, tl[i].end - tl[i].voiceStart) : tl[i].start));
    for (const fx of s.effects || []) {
      const at = fx.at !== undefined ? tl[i].voiceStart + fx.at : fx.on !== undefined ? tl[i].voiceStart + wordOffset(s.text, fx.on, tl[i].end - tl[i].voiceStart) : tl[i].start;
      events.push(Math.min(tl[i].end, at));
    }
  });
  events.push(total); events.sort((a, b) => a - b);
  let longestGap = 0;
  for (let i = 1; i < events.length; i++) {
    const gap = events[i] - events[i - 1]; longestGap = Math.max(longestGap, gap);
    if (gap > f.interruptMax + 0.01) warn('interrupts', `${gap.toFixed(1)} s with no visual/audio change (${ep.format}: one every ${f.interruptMin}–${f.interruptMax} s)`, events[i - 1]);
  }
  // 4. Research first, zero fluff, pace and pauses.
  if (!(ep.facts || []).length) warn('research', 'no facts: build research.md and a fact list before writing (real, specific details make the best paradoxes)');
  const unsourced = ep.scenes.filter(s => /\d/.test(s.text) && !(s.facts || []).length).map(s => s.id);
  if (unsourced.length) warn('research', `scenes with numbers but no fact reference: ${unsourced.join(', ')}`);
  for (const s of ep.scenes) for (const x of FLUFF) if (norm(s.text).includes(norm(x))) warn('fluff', `scene ${s.id}: cut the filler "${x}"`, tl[sceneIndex(ep, s.id)].start);
  const speech = tl.reduce((a, x) => a + (x.end - x.voiceStart), 0), wps = speech ? words / speech : 0;
  if (durations && (wps < f.wps[0] - 0.25 || wps > f.wps[1] + 0.25)) warn('pace', `${wps.toFixed(2)} words/s; target ${f.wps[0]}–${f.wps[1]} for ${ep.format}`);
  ep.scenes.forEach((s, i) => {
    if ((s.pauseBefore || 0) > 0 && !['twist', 'pivot', 'reveal', 'payoff'].includes(s.beat)) warn('pauses', `scene ${s.id}: dramatic pauses go before surprises only (beat twist/pivot/reveal/payoff)`, tl[i].start);
    if ((s.pauseBefore || 0) > 0.6) warn('pauses', `scene ${s.id}: ${s.pauseBefore} s pause; ~0.4 s is the dramatic beat, longer reads as dead air`, tl[i].start);
  });
  return { metrics: { duration: +total.toFixed(2), words, wps: +wps.toFixed(2), scenes: ep.scenes.length, loops: loops.length, interrupts: events.length - 2, longestGap: +longestGap.toFixed(2), timing: durations ? 'voice' : 'estimated' }, warnings, timeline: tl };
}
function wordOffset(text, word, dur) {
  const toks = tokenize(text), i = toks.findIndex(w => norm(w).includes(norm(word)));
  return i < 0 ? 0 : (i / Math.max(1, toks.length)) * dur;
}

// ---------- voice + words + lip-sync + thumbnail ----------
export function toVoiceLines(ep, dir) {
  return ep.scenes.map(s => ({ id: s.id, text: s.text, language: s.language || ep.language, dialect: s.dialect || ep.dialect,
    voice: s.voice?.voice ?? ep.voice?.voice, provider: s.voice?.provider ?? ep.voice?.provider ?? 'auto',
    performance: { ...(ep.voice?.performance || {}), ...(s.voice?.performance || {}) }, out: join(dir, `${s.id}.wav`) }));
}

async function voiceover(lines, out) {
  const inputs = lines.flatMap(l => ['-i', l.file]);
  const graph = `${lines.map((l, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=mono,adelay=${Math.round(l.t * 1000)}:all=1[v${i}]`).join(';')};${lines.map((_, i) => `[v${i}]`).join('')}amix=inputs=${lines.length}:normalize=0:duration=longest[out]`;
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', graph, '-map', '[out]', '-c:a', 'pcm_s16le', out]);
  return out;
}

// steps: { voice: true, lipsync: false, thumbnail: false, mode: 'draft'|'final' }. Writes episode.json (what was made).
export async function buildEpisode(name, { voice = true, lipsync = false, thumbnail = false, mode = 'draft', log = console.log } = {}) {
  const { dir, ep } = loadEpisode(name), errs = validateEpisode(ep);
  if (errs.length) throw new Error(`script.json: ${errs.join('; ')}`);
  if (ep.research && !existsSync(join(dir, ep.research))) throw new Error(`research file ${ep.research} is missing: research first, then write`);
  const id = ep.id || name.replace(/.*[\\/]/, ''), take = join(STUDIO, 'takes', id), audio = join(take, 'audio'), output = join(take, 'output');
  mkdirSync(audio, { recursive: true }); mkdirSync(output, { recursive: true });
  const made = { episode: id, schema: SCHEMA_ID, mode, outputs: {} };
  let manifest = null, durations;
  if (voice || lipsync) {
    const { generate } = await import('./voice.mjs');
    log('voice: generating one line per scene');
    const res = await generate(toVoiceLines(ep, join(audio, 'lines')), { mode, tighten: ep.voice?.tighten ?? true });
    durations = res.map(r => r.duration);
    const tl = timeline(ep, durations);
    const lines = res.map((r, i) => ({ ...r, t: tl[i].voiceStart, end: tl[i].end }));
    manifest = { film: id, mode, lines };
    const words = lines.flatMap(l => (l.words && existsSync(l.words) ? offsetWords(JSON.parse(readFileSync(l.words, 'utf8')).words, l.t, { scene: l.id }) : []));
    writeFileSync(join(audio, 'words.json'), JSON.stringify({ episode: id, wordTiming: 'estimated', words }, null, 2));
    writeFileSync(join(audio, 'timeline.json'), JSON.stringify({ episode: id, clock: 'voice', fps: ep.fps || 30, scenes: tl.map((x, i) => ({ ...x, startFrame: Math.round(x.start * (ep.fps || 30)), camera: ep.scenes[i].camera, lighting: ep.scenes[i].lighting, effects: ep.scenes[i].effects || [] })) }, null, 2));
    writeFileSync(join(audio, 'manifest.json'), JSON.stringify(manifest, null, 2));
    await voiceover(lines, join(audio, 'voiceover.wav'));
    Object.assign(made.outputs, { voiceover: join(audio, 'voiceover.wav'), words: join(audio, 'words.json'), timeline: join(audio, 'timeline.json') });
    made.voices = [...new Set(lines.map(l => l.voice))];
    made.notes = lines.flatMap(l => l.notes || []);
  }
  if (lipsync) {
    const { lipsyncScript } = await import('./lipsync.mjs');
    log('lip-sync: Rhubarb per line');
    made.outputs.lipsync = (await lipsyncScript(manifest, { dir: audio })).file;
  }
  if (thumbnail) {
    if (!ep.thumbnail) throw new Error('script.json has no "thumbnail" spec');
    const { renderThumbnail } = await import('./thumbnail.mjs');
    log('thumbnail: 1280×720 3D scene');
    const r = await renderThumbnail(ep.thumbnail, { out: join(output, 'thumbnail.png'), language: ep.language });
    made.outputs.thumbnail = r.file; made.thumbnail = r.metrics;
  }
  made.retention = retention(ep, { durations });
  writeFileSync(join(take, 'episode.json'), JSON.stringify(made, null, 2));
  return made;
}
