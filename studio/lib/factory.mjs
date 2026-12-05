// FACTORY — the one production line (studio/FACTORY.md, agreed by the owner 2026-12-05).
// One episode folder (episodes/<name>/script.json + research.md), one engine (engines/remotion/src/factory/), one output folder (takes/<name>/factory/).
// Six stages, each with a gate; a failed gate sends the work back to its own stage, never forward:
//
//   check   script + factory fields: structure, research, hook, pace, honesty words, shot kinds, assets on disk, credits   (no render)
//   voice   the voice is the clock: lines → words.json + timeline.json (lib/episode.mjs) → plan.json (frames) → mix.wav (5 buses)
//   stills  one frame per shot (Remotion stills) + contact sheet; numeric gates: no flat/empty frame, black floor (warning)
//   draft   540×960 full length with the mix: watch for rhythm and story
//   final   1080×1920 → BT.709 yuv420p mux → no frozen run > 1.5 s → −14 LUFS master (youtube --fix)
//   pack    description with sources + credits + AI labels, review note for the outside reviewer
//
// Pure parts (validateFactory, plan, chunkCaptions, duckExpr, mixArgs) are unit-tested in test/factory.test.mjs; stage runners call ffmpeg/Remotion.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { STUDIO } from './capabilities.mjs';
import { run } from './render.mjs';
import { loadEpisode, validateEpisode, retention, timeline, estimateDurations, buildEpisode } from './episode.mjs';
import transitionRegistry from '../engines/remotion/src/factory/fx/transitions.json' with { type: 'json' };
import { tokenize } from './wordtime.mjs';

export const STAGES = ['check', 'voice', 'stills', 'draft', 'final', 'pack'];
// The FX library registry (FX.md): transitions, layers, caption styles and looks a shot or episode may name.
export const FX = JSON.parse(readFileSync(join(STUDIO, 'engines', 'remotion', 'src', 'factory', 'fx', 'presets.json'), 'utf8'));
// Shot kinds the engine draws (engines/remotion/src/factory/shots.tsx). `three` is reserved for live 3D (FACTORY.md §6 step 5).
export const SHOT_KINDS = ['still', 'plate', 'number', 'sketch', 'title'];
export const PLANNED_KINDS = ['three'];
// Overlays any shot may carry: tag (small label), headline (big top text), card (label + line), note (small bottom line), sub (lines under a number).
export const OVERLAYS = ['tag', 'headline', 'card', 'note', 'sub'];
export const MOVES = ['push-in', 'pull-out', 'drift', 'static'];
// Shorts canvas and the text safe zone (platform UI covers the rest): FACTORY.md §3.
export const CANVAS = Object.freeze({ width: 1080, height: 1920 });
export const SAFE = Object.freeze({ x: [105, 875], y: [220, 1500] });
// Timing rules (FACTORY.md §3 "voice drives the edit").
export const RULES = Object.freeze({ lead: 0.25, hitFrames: 2, soundFrames: 3, tail: 0.3, captionWords: 5, wps: [2.8, 3.6], hookMax: 3, freezeMax: 1.5, duckDb: 10 });
// Words that promise more than a health/explainer film may: an error in `check` (honesty rule).
export const OVERPROMISE = ['cure', 'cures', 'guarantee', 'guaranteed', 'miracle', 'reverse diabetes', 'instantly', '100%', 'never get', 'يعالج', 'علاج نهائي', 'مضمون', 'معجزة', 'فورا', 'نهائيا'];

const norm = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}%×]+/gu, '');
const asArr = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);

// ---------- paths ----------
export function factoryPaths(name, ep) {
  const { dir } = loadEpisode(name), id = ep?.id || String(name).replace(/.*[\\/]/, '');
  const take = join(STUDIO, 'takes', id), out = join(take, 'factory');
  const assets = resolve(dir, ep?.factory?.assets || 'assets');
  const pub = join(STUDIO, 'engines', 'remotion', 'public', 'factory', id);
  return { id, dir, take, out, audio: join(take, 'audio'), assets, pub, base: `factory/${id}/` };
}

// ---------- stage 1: check (pure) ----------
// Returns { errors, warnings }. `exists(path)` and `credits` (text of CREDITS.json/CREDITS.md) are injectable for tests.
export function validateFactory(ep, { assets = null, exists = existsSync, credits = null } = {}) {
  const errors = [], warnings = [];
  const f = ep?.factory;
  if (!f || typeof f !== 'object') return { errors: ['factory: add a "factory" block (assets, look, sound): FACTORY.md'], warnings };
  const used = new Set();
  const fxData = new Set();
  const fxAsset = (set, value, label) => {
    if (value === undefined) return;
    if (typeof value !== 'string' || !/^[\w./-]+$/.test(value) || value.startsWith('/') || value.split('/').includes('..')) {
      errors.push(`${label}: expected a relative path within assets`);
      return;
    }
    set.add(value);
  };
  fxAsset(fxData, f.beatTrack, 'beatTrack');
  (ep.scenes || []).forEach((s, i) => {
    const at = `scene ${s?.id || i + 1}`;
    const shots = s?.shots;
    if (!Array.isArray(shots) || !shots.length) { errors.push(`${at}: shots[] required (kinds: ${SHOT_KINDS.join(', ')})`); return; }
    shots.forEach((sh, j) => {
      const sa = `${at} shot ${j + 1}`;
      if (PLANNED_KINDS.includes(sh?.kind)) errors.push(`${sa}: kind "${sh.kind}" is planned, not built yet (FACTORY.md §6 step 5)`);
      else if (!SHOT_KINDS.includes(sh?.kind)) errors.push(`${sa}: kind must be one of ${SHOT_KINDS.join(', ')} (new kinds go into the engine, not the episode)`);
      if (j > 0 && sh?.on === undefined && sh?.at === undefined) errors.push(`${sa}: a later shot needs "on" (a word of the line) or "at" (seconds after the first word)`);
      if (sh?.on !== undefined && !tokenize(s.text).some(w => norm(w) === norm(sh.on))) errors.push(`${sa}: "on": "${sh.on}" is not a word of the line`);
      if (sh?.land !== undefined && !tokenize(s.text).some(w => norm(w) === norm(sh.land))) errors.push(`${sa}: "land": "${sh.land}" is not a word of the line`);
      if (sh?.transition !== undefined && !FX.transitions[sh.transition?.type]) errors.push(`${sa}: transition.type must be one of ${Object.keys(FX.transitions).join(', ')}`);
      if (j === 0 && i === 0 && sh?.transition) errors.push(`${sa}: the first shot of the film has nothing to transition from`);
      for (const l of asArr(sh?.fx)) if (!FX.layers[l?.fx]) errors.push(`${sa}: fx "${l?.fx}" is not in the FX library (${Object.keys(FX.layers).join(', ')})`);
      for (const f of asArr(sh?.filters)) if (!FX.picture[f?.fx] || f.fx.startsWith('_') || f.fx === 'grade') errors.push(`${sa}: filter "${f?.fx}" is not a picture effect (${Object.keys(FX.picture).filter(k => !k.startsWith('_') && k !== 'grade').join(', ')})`);
      if (sh?.grade !== undefined) for (const k of Object.keys(sh.grade || {})) if (!(k in FX.picture.grade.defaults) && k !== 'offset' && k !== 'mix') errors.push(`${sa}: grade.${k} is not a wheel (lift, gamma, gain, offset, contrast, pivot, sat, temp, tint, mix)`);
      if (sh?.pulse !== undefined && !(sh.pulse?.bpm > 20 && sh.pulse.bpm < 220)) errors.push(`${sa}: pulse needs "bpm" (the heartbeat on screen, e.g. 60)`);
      if ((sh?.start !== undefined || sh?.loop !== undefined) && sh?.kind !== 'plate') errors.push(`${sa}: start/loop only apply to a plate`);
      if (sh?.move !== undefined && !MOVES.includes(sh.move)) errors.push(`${sa}: move must be one of ${MOVES.join(', ')}`);
      if (['still', 'plate'].includes(sh?.kind) && !sh.src) errors.push(`${sa}: ${sh.kind} needs "src" (a file in the episode assets)`);
      if (sh?.kind === 'number' && !String(sh.value || '').trim()) errors.push(`${sa}: number needs "value" (e.g. "×2")`);
      if (sh?.kind === 'number' && !(s.facts || []).length) errors.push(`${sa}: a number on screen needs a fact reference on its scene (source + comparison group)`);
      if (sh?.kind === 'sketch' && !(Array.isArray(sh.bars) && sh.bars.length)) errors.push(`${sa}: sketch needs "bars": [{label, value}]`);
      if (sh?.kind === 'title' && !String(sh.headline || '').trim()) errors.push(`${sa}: title needs "headline"`);
      if (sh?.pictureFx?.transition && sh?.transition) errors.push(`${sa}: choose one transition on the cut`);
      if (sh?.pictureFx?.transition && !Object.hasOwn(transitionRegistry, sh.pictureFx.transition)) errors.push(`${sa}: unknown transition "${sh.pictureFx.transition}"`);
      if (!!sh?.pictureFx?.fromStill !== !!sh?.pictureFx?.toStill) errors.push(`${sa}: WebGL transition needs both fromStill and toStill`);
      fxAsset(used, sh?.pictureFx?.fromStill, `${sa} FX outgoing plate`);
      fxAsset(used, sh?.pictureFx?.toStill, `${sa} FX incoming plate`);
      fxAsset(used, sh?.pictureFx?.depth, `${sa} FX depth map`);
      if (sh?.pictureFx?.depth && sh.kind !== 'still') errors.push(`${sa}: FX depth needs a still shot`);
      fxAsset(used, sh?.pictureFx?.overlay, `${sa} FX overlay`);
      fxAsset(used, sh?.pictureFx?.matte, `${sa} FX matte`);
      for (const k of ['src', 'bg']) if (sh?.[k]) used.add(sh[k]);
      if (['plate', 'still'].includes(sh?.kind) && /ai|generated|illustration|blender|render/i.test(String(sh.origin || '')) && !sh.tag && !sh.note) warnings.push(`${sa}: ${sh.origin} — label it on screen (tag "Illustration")`);
    });
  });
  if (f.captions?.style !== undefined && !FX.typography[f.captions.style]) errors.push(`factory.captions.style must be one of ${Object.keys(FX.typography).join(', ')}`);
  if (f.look?.lut !== undefined && !FX.looks[f.look.lut]) errors.push(`factory.look.lut must be one of ${Object.keys(FX.looks).join(', ')}`);
  const snd = f.sound || {};
  for (const [id, entry] of Object.entries(snd.fxBank || {})) {
    if (!entry || typeof entry.src !== 'string' || !entry.src) errors.push(`FX bank "${id}" needs a source`);
    else fxAsset(used, entry.src, `FX bank "${id}"`);
  }
  for (const b of [...asArr(snd.music), ...asArr(snd.beds)]) if (b?.src) used.add(b.src); else errors.push('sound: every music/bed entry needs "src"');
  for (const c of asArr(snd.cues)) {
    if (!c?.src && !c?.synth) errors.push('sound cue needs "src" (a file) or "synth" (lib/sfx.mjs: impact, softHit, riser, whoosh, sweep, ui, click)');
    if (c?.src) used.add(c.src);
    if (!(ep.scenes || []).some(s => s.id === c?.scene)) errors.push(`sound cue: "scene" must name a scene id (got ${c?.scene})`);
  }
  if (assets) for (const u of [...used, ...fxData]) if (!exists(join(assets, u))) errors.push(`asset missing: ${u} (in ${assets})`);
  if (credits !== null) for (const u of used) if (!credits.includes(u) && !credits.includes(u.replace(/.*\//, ''))) errors.push(`no credit for ${u}: add it to CREDITS.json / CREDITS.md in the assets folder (licence + creator)`);
  // honesty + pace
  for (const s of ep.scenes || []) for (const w of OVERPROMISE) if (` ${String(s.text).toLowerCase()} `.includes(w)) errors.push(`scene ${s.id}: "${w}" over-promises (honesty rule): say what the source says`);
  return { errors, warnings, assets: [...new Set([...used, ...fxData])] };
}

export function checkEpisode(name, { durations } = {}) {
  const { dir, ep } = loadEpisode(name), p = factoryPaths(name, ep);
  const errors = validateEpisode(ep).map(e => `script: ${e}`);
  if (!ep.research || !existsSync(join(dir, ep.research))) errors.push('research.md missing: facts first, each with a source and its comparison group');
  const credFile = ['CREDITS.json', 'CREDITS.md'].map(c => join(p.assets, c)).find(existsSync);
  const fx = validateFactory(ep, { assets: p.assets, credits: credFile ? readFileSync(credFile, 'utf8') : '' });
  errors.push(...fx.errors);
  const r = retention(ep, { durations });
  const warnings = [...fx.warnings, ...r.warnings.filter(w => w.rule !== 'pace').map(w => `${w.rule}: ${w.message}`)];
  // Factory pace and hook budget (FACTORY.md §1 stage 1). With estimated durations they are warnings; after `voice` they are measured.
  const wps = ep.factory?.wps || RULES.wps;
  if (durations) {
    if (r.metrics.wps < wps[0] - 0.05 || r.metrics.wps > wps[1] + 0.05) warnings.push(`pace: ${r.metrics.wps} words/s; factory target ${wps[0]}–${wps[1]}`);
    if (r.timeline[0].end > RULES.hookMax + 0.5) warnings.push(`hook: the first line ends at ${r.timeline[0].end.toFixed(1)} s (budget ${RULES.hookMax} s)`);
  }
  return { episode: p.id, errors, warnings, metrics: r.metrics, assets: fx.assets || [] };
}

// ---------- stage 2: the plan (pure) — voice timeline + words → frames ----------
const wordsOf = (words, sceneId) => words.filter(w => w.scene === sceneId);
function findWord(ws, on, after = -1) {
  const k = norm(on);
  return ws.find(w => norm(w.w ?? w.word ?? w.text) === k && w.start > after) || null;
}
// Captions: break after punctuation, then split each clause into balanced chunks of ≤ maxWords (dynamic programming):
// cost = (size − ideal)² + 6 when a chunk ends on a weak word + 3 when it is a single word. A scene may override with
// "caption": "Over time, / it can damage / the blood vessels and nerves / …" (slashes are the breaks; words must match the line).
const WEAK = /^(a|an|the|to|of|in|and|or|your|every|that|is|it|can|with|for|on|at|by|have|about|من|في|على|و)$/i;
const wordText = (w) => String(w.w ?? w.word ?? w.text);
function splitClause(ws, maxWords) {
  const n = ws.length, k = Math.ceil(n / maxWords), ideal = n / k, best = [0], cut = [0];
  for (let i = 1; i <= n; i++) {
    best[i] = Infinity;
    for (let j = Math.max(0, i - maxWords); j < i; j++) {
      const size = i - j, last = wordText(ws[i - 1]).replace(/[^\p{L}\p{N}']/gu, '');
      const c = best[j] + (size - ideal) ** 2 + (i < n && WEAK.test(last) ? 6 : 0) + (size === 1 && n > 1 ? 3 : 0);
      if (c < best[i]) { best[i] = c; cut[i] = j; }
    }
  }
  const out = []; for (let i = n; i > 0; i = cut[i]) out.unshift(ws.slice(cut[i], i));
  return out;
}
export function chunkCaptions(ws, { maxWords = RULES.captionWords, fps = 30, hold = 0.25, breaks = null } = {}) {
  let chunks = [];
  if (breaks) {
    const sizes = String(breaks).split('/').map(x => tokenize(x).length).filter(Boolean); let i = 0;
    for (const n of sizes) { chunks.push(ws.slice(i, i + n)); i += n; }
    if (i < ws.length) chunks.push(ws.slice(i));
    chunks = chunks.filter(c => c.length);
  } else {
    let cur = [];
    for (const w of ws) { cur.push(w); if (/[,.?!؟،;:]$/.test(wordText(w))) { chunks.push(...splitClause(cur, maxWords)); cur = []; } }
    if (cur.length) chunks.push(...splitClause(cur, maxWords));
  }
  return chunks.map((c, i) => {
    const next = chunks[i + 1];
    const end = next ? Math.min(next[0].start, c.at(-1).end + hold) : c.at(-1).end + hold;
    return { from: Math.round(c[0].start * fps), to: Math.round(end * fps), text: c.map(wordText).join(' ').replace(/[,.،;:]$/, ''),
      words: c.map(w => ({ w: wordText(w).replace(/[,.،;:]$/, ''), from: Math.round(w.start * fps), to: Math.round(w.end * fps) })) };
  });
}

// plan(ep, tl, words) → everything the engine needs, in frames. tl = timeline() (seconds), words = words.json words (film time, with .scene).
export function plan(ep, tl, words = [], { fps = ep.fps || 30, rules = RULES, base = '' } = {}) {
  const F = (s) => Math.round(s * fps);
  const voiceEnd = tl.at(-1).end, total = F(voiceEnd + (ep.factory?.tail ?? rules.tail));
  // scene starts: the first at 0, the others `lead` before their first word, never before the previous scene's start.
  const starts = tl.map((x, i) => (i === 0 ? 0 : F(Math.max(x.start, x.voiceStart - rules.lead))));
  for (let i = 1; i < starts.length; i++) starts[i] = Math.max(starts[i], starts[i - 1] + 1);
  const shots = [];
  ep.scenes.forEach((s, i) => {
    const ws = wordsOf(words, s.id), sceneEnd = i + 1 < starts.length ? starts[i + 1] : total;
    let prev = starts[i];
    (s.shots || []).forEach((sh, j) => {
      let from = starts[i];
      if (j > 0) {
        const w = sh.on !== undefined ? findWord(ws, sh.on) : null;
        // at ≥ 0: seconds after the scene's first word; at < 0: seconds before the scene ends (a loop bridge that must finish the film)
        from = w ? F(w.start) - rules.hitFrames : sh.at !== undefined ? (sh.at < 0 ? sceneEnd + F(sh.at) : F(tl[i].voiceStart + sh.at)) : prev + 1;
        from = Math.min(sceneEnd - 1, Math.max(prev + 1, from));
      }
      const { kind, on, at, land, ...props } = sh;
      // land: the word a shot's main motion resolves on (a number finishes assembling 2 frames before it is spoken)
      if (land !== undefined) { const w = findWord(ws, land); if (w) props.landFrame = Math.max(0, F(w.start) - rules.hitFrames - from); }
      shots.push({ scene: s.id, beat: s.beat || null, kind, from, ...props });
      prev = from;
    });
  });
  shots.forEach((sh, k) => { sh.dur = (k + 1 < shots.length ? shots[k + 1].from : total) - sh.from; });
  // Local time each overlay/shot needs is f - from; scenes keep their own start for light/grade beats.
  let captions = ep.factory?.captions === false ? [] : ep.scenes.flatMap(s => chunkCaptions(wordsOf(words, s.id), { maxWords: ep.factory?.captions?.maxWords || rules.captionWords, fps, breaks: s.caption }));
  // A shot's own lines under a number ("sub") replace the spoken caption from the moment they appear: the same words never sit twice on screen.
  for (const sh of shots) if (sh.sub !== undefined) {
    sh.subFrom = sh.landFrame !== undefined ? sh.landFrame + Math.round(0.3 * fps) : Math.round(1.0 * fps);
    const a = sh.from + sh.subFrom, b = sh.from + sh.dur;
    captions = captions.flatMap(c => (c.to <= a || c.from >= b ? [c] : c.from < a ? [{ ...c, to: a }] : []));
  }
  const scenes = ep.scenes.map((s, i) => ({ id: s.id, beat: s.beat || null, from: starts[i], voiceFrom: F(tl[i].voiceStart), voiceTo: F(tl[i].end), light: s.lighting?.key || null, color: s.lighting?.color || null }));
  return { ...(ep.factory?.beatTrack ? { beatTrack: ep.factory.beatTrack } : {}), schema: 'studio.factory-plan/1', episode: ep.id || null, fps, ...CANVAS, total, base, safe: SAFE, look: ep.factory?.look || {}, scenes, shots, captions,
    ...(shots.some(s => s.pictureFx?.typography === 'karaoke_word_sweep') ? {
      words: words.map(w => ({ scene: w.scene, text: w.w ?? w.word ?? w.text, from: F(w.start), to: F(w.end) })),
    } : {}),
    audio: null, captionStyle: ep.factory?.captions?.style || 'plain', sources: (ep.facts || []).map(x => x.source) };
}

// Sound cue times in seconds: on a word (minus picture hit + sound lead), or `at` seconds after the scene's first word, or the scene start.
export function cueTimes(ep, tl, words, plan_, { rules = RULES } = {}) {
  const fps = plan_.fps;
  const authored = asArr(ep.factory?.sound?.cues).map((c) => {
    const i = ep.scenes.findIndex(s => s.id === c.scene), sc = plan_.scenes[i];
    let t = sc.from / fps;
    if (c.on !== undefined) { const w = findWord(wordsOf(words, c.scene), c.on); if (w) t = w.start - (rules.hitFrames + rules.soundFrames) / fps; }
    else if (c.at !== undefined) t = tl[i].voiceStart + c.at;
    else if (c.shot !== undefined) { const sh = plan_.shots.filter(x => x.scene === c.scene)[c.shot]; if (sh) t = sh.from / fps; }
    if (c.plus !== undefined) t += Number(c.plus);   // e.g. a splash 2 s into a shot
    return { ...c, t: +Math.max(0, t).toFixed(3) };
  });
  const bank = ep.factory?.sound?.fxBank || {};
  const attached = plan_.shots.flatMap(shot => {
    const id = shot.pictureFx?.transition;
    if (!id || !Object.hasOwn(transitionRegistry, id)) return [];
    const effect = transitionRegistry[id].sound;
    const source = effect && Object.hasOwn(bank, effect) ? bank[effect] : null;
    if (!source?.src) return [];
    return [{ ...source, scene: shot.scene, t: +(Math.max(0, shot.from - rules.soundFrames) / fps).toFixed(3) }];
  });
  // a transition brings its own sound (FX.md law 5) unless the script already put a cue of that sound on that cut
  const synth = (plan_.shots.filter(sh => sh.transition && sh.transition.sfx !== false && FX.transitions[sh.transition.type]?.sfx).map((sh, i) => ({
    synth: FX.transitions[sh.transition.type].sfx, scene: sh.scene, auto: 'transition', t: +Math.max(0, (sh.from - rules.hitFrames) / fps).toFixed(3),
    opts: { vel: 0.16 * (1 + (((i * 37) % 13) - 6) / 100) } })).filter(a => !authored.some(c => c.synth === a.synth && Math.abs(c.t - a.t) < 0.2)));
  // a heart beating on screen (shot.pulse): a heartbeat synth on every lub frame of the clip (Grok's beat-timing JSON: lub 2, dub 8 at 60 bpm)
  const pulses = plan_.shots.filter(sh => sh.pulse && sh.pulse.sfx !== false).flatMap(sh => {
    const per = (60 / sh.pulse.bpm) * fps, lub = sh.pulse.lub ?? 2, dub = sh.pulse.dub ?? lub + 6, out = [];
    const off = Math.round((sh.start ?? 0) * fps);   // a trimmed clip: lub frames counted from the clip's own frame 0
    for (let k = Math.ceil((off - lub) / per); ; k++) {
      const f = sh.from + Math.round(k * per + lub) - off; if (f >= sh.from + sh.dur) break; if (f < sh.from) continue;
      out.push({ synth: 'heartbeat', scene: sh.scene, auto: 'pulse', t: +(f / fps).toFixed(3), opts: { vel: (sh.pulse.vel ?? 0.45) * (1 + (((k * 37) % 9) - 4) / 100), gap: (dub - lub) / fps } });
    }
    return out;
  });
  return [...authored, ...attached, ...synth, ...pulses];
}

// Music/bed ducking under speech as an ffmpeg volume expression: −duckDb inside each voice span, 0.2 s down-ramp, 0.3 s up-ramp.
export function duckExpr(spans, duckDb = RULES.duckDb) {
  const g = +(10 ** (-duckDb / 20)).toFixed(4);
  if (!spans.length) return '1';
  const d = spans.map(([a, b]) => `clip((t-${(a - 0.2).toFixed(3)})/0.2,0,1)*clip((${(b + 0.3).toFixed(3)}-t)/0.3,0,1)`);
  const m = d.reduce((acc, x) => (acc ? `max(${acc},${x})` : x), '');
  return `1-${(1 - g).toFixed(4)}*${m}`;
}

// ffmpeg arguments for the 5-bus mix (voice · ambience beds · foley/hits · music) → out (48 kHz stereo, length = plan.total, −14 LUFS / −1.5 dBTP).
// files: { voice, hits?: wav from synth cues, durations: { [src]: seconds } } (durations let music end-align without probing here).
export function mixArgs(ep, plan_, cues, files, out) {
  const fps = plan_.fps, total = +(plan_.total / fps).toFixed(3), snd = ep.factory?.sound || {}, A = (src) => join(files.assets, src);
  const sceneT = (id, edge = 'from') => { const i = ep.scenes.findIndex(s => s.id === id); return i < 0 ? null : (edge === 'to' ? (plan_.scenes[i + 1]?.from ?? plan_.total) : plan_.scenes[i].from) / fps; };
  const spans = plan_.scenes.map(s => [s.voiceFrom / fps, s.voiceTo / fps]);
  const duck = duckExpr(spans, snd.duckDb ?? RULES.duckDb);
  const inputs = ['-i', files.voice], chains = [], labels = [];
  const add = (src) => { inputs.push('-i', src); return inputs.filter(x => x === '-i').length - 1; };
  const fmt = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
  chains.push(`[0:a]${fmt},volume=${snd.voiceGain ?? 0}dB[vox]`); labels.push('[vox]');
  asArr(snd.music).forEach((m, k) => {
    const i = add(A(m.src)), dur = files.durations?.[m.src] ?? total;
    const startIn = m.align === 'end' ? Math.max(0, dur - total) : (m.offset || 0);
    chains.push(`[${i}:a]${fmt},atrim=start=${startIn.toFixed(3)},asetpts=PTS-STARTPTS,atrim=duration=${total},afade=t=in:d=${m.fadeIn ?? 0.6},afade=t=out:st=${Math.max(0, total - (m.fadeOut ?? 1.2)).toFixed(3)}:d=${m.fadeOut ?? 1.2},volume=${m.gain ?? -18}dB,volume='${duck}':eval=frame[mus${k}]`);
    labels.push(`[mus${k}]`);
  });
  asArr(snd.beds).forEach((b, k) => {
    const i = add(A(b.src)), a = b.from ? sceneT(b.from) : 0, z = b.until ? sceneT(b.until, b.edge || 'from') : total, len = Math.max(0.1, z - a);
    chains.push(`[${i}:a]${fmt},aloop=loop=-1:size=2e9,atrim=duration=${len.toFixed(3)},afade=t=in:d=${b.fadeIn ?? 0.5},afade=t=out:st=${Math.max(0, len - (b.fadeOut ?? 0.8)).toFixed(3)}:d=${b.fadeOut ?? 0.8},volume=${b.gain ?? -28}dB,adelay=${Math.round(a * 1000)}:all=1,volume='${duck}':eval=frame[bed${k}]`);
    labels.push(`[bed${k}]`);
  });
  cues.filter(c => c.src).forEach((c, k) => {
    const i = add(A(c.src)), trim = c.trim ? `atrim=start=${c.trim[0]}:duration=${c.trim[1]},asetpts=PTS-STARTPTS,` : '';
    chains.push(`[${i}:a]${fmt},${trim}afade=t=out:st=${Math.max(0, (c.trim?.[1] ?? 3) - 0.15)}:d=0.15,volume=${c.gain ?? -12}dB,adelay=${Math.round(c.t * 1000)}:all=1[cue${k}]`);
    labels.push(`[cue${k}]`);
  });
  if (files.hits) { const i = add(files.hits); chains.push(`[${i}:a]${fmt},volume=${snd.hitsGain ?? -6}dB[hits]`); labels.push('[hits]'); }
  const graph = `${chains.join(';')};${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=longest,apad=whole_dur=${total},atrim=duration=${total},loudnorm=I=${snd.lufs ?? -14}:TP=-1.5:LRA=11[out]`;
  return ['-v', 'error', '-y', ...inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out];
}

// ---------- helpers that touch disk ----------
async function probeSeconds(file) {
  const r = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).catch(() => null);
  return r?.out ? +String(r.out).trim() : null;
}
function readJson(f) { return JSON.parse(readFileSync(f, 'utf8')); }
function report(p, stage, data) {
  mkdirSync(p.out, { recursive: true });
  const file = join(p.out, 'report.json'), all = existsSync(file) ? readJson(file) : {};
  all[stage] = { at: new Date().toISOString(), ...data }; writeFileSync(file, JSON.stringify(all, null, 2));
  return all[stage];
}
function publish(p, files) {
  mkdirSync(p.pub, { recursive: true });
  for (const f of files) { const src = join(p.assets, f), dst = join(p.pub, f); mkdirSync(dirname(dst), { recursive: true });
    if (!existsSync(dst) || statSync(dst).size !== statSync(src).size) copyFileSync(src, dst); }
}
function loadPlan(p) {
  const f = join(p.out, 'plan.json');
  if (!existsSync(f)) throw new Error(`no plan yet: run  node studio.mjs factory voice ${p.id}`);
  return readJson(f);
}
const gate = (name, ok, detail) => ({ name, ok: !!ok, detail });

// ---------- stage runners ----------
// render(comp, out, env) is provided by studio.mjs (the guarded Remotion path); log prints.
export async function runStage(stage, name, { render, log = console.log, mode = 'final' } = {}) {
  if (!STAGES.includes(stage)) throw new Error(`stage must be one of ${STAGES.join(' | ')}`);
  const { ep } = loadEpisode(name), p = factoryPaths(name, ep);
  mkdirSync(p.out, { recursive: true });

  if (stage === 'check') {
    const tlFile = join(p.audio, 'timeline.json');
    const durations = existsSync(tlFile) ? readJson(tlFile).scenes.map(s => +(s.end - s.voiceStart).toFixed(3)) : undefined;
    const r = checkEpisode(name, { durations });
    return report(p, 'check', { ok: !r.errors.length, ...r });
  }

  if (stage === 'voice') {
    const c = checkEpisode(name);
    if (c.errors.length) throw new Error(`check fails first:\n- ${c.errors.join('\n- ')}`);
    const made = await buildEpisode(name, { voice: true, mode, log });
    const tlj = readJson(join(p.audio, 'timeline.json')), words = readJson(join(p.audio, 'words.json')).words;
    const tl = tlj.scenes.map(s => ({ id: s.id, beat: s.beat, start: s.start, voiceStart: s.voiceStart, end: s.end, duration: s.duration }));
    const pl = plan(ep, tl, words, { base: p.base });
    // sound: synth hits → hits.wav; files + voice → mix.wav (5 buses, music ducked under speech)
    const cues = cueTimes(ep, tl, words, pl);
    let hits = null;
    const synth = cues.filter(c => c.synth);
    if (synth.length) {
      const { SFX, Bus } = await import('./sfx.mjs'), { writeWav } = await import('./audio.mjs');
      const bus = new Bus(pl.total / pl.fps + 1);
      for (const c of synth) { if (!SFX[c.synth]) throw new Error(`unknown synth cue ${c.synth}; known: ${Object.keys(SFX).join(', ')}`); SFX[c.synth].fn(bus, c.t, c.opts || {}); }
      hits = join(p.out, 'hits.wav'); writeWav(hits, bus);
    }
    const durations = {};
    for (const m of asArr(ep.factory?.sound?.music)) durations[m.src] = await probeSeconds(join(p.assets, m.src));
    const mix = join(p.out, 'mix.wav');
    await run('ffmpeg', mixArgs(ep, pl, cues, { voice: join(p.audio, 'voiceover.wav'), hits, assets: p.assets, durations }, mix));
    const { buildFxMap } = await import('./fxmap.mjs');
    writeFileSync(join(p.out, 'fxmap.json'), JSON.stringify(await buildFxMap(mix, { fps: pl.fps, cuts: false })));
    pl.fxmap = 'fxmap.json';
    pl.audio = 'mix.wav'; pl.cues = cues.map(({ t, src, synth: sy, scene }) => ({ t, src, synth: sy, scene }));
    writeFileSync(join(p.out, 'plan.json'), JSON.stringify(pl, null, 2));
    publish(p, c.assets); copyFileSync(mix, join(p.pub, 'mix.wav')); copyFileSync(join(p.out, 'fxmap.json'), join(p.pub, 'fxmap.json')); writeFileSync(join(p.pub, 'plan.json'), JSON.stringify(pl));
    const post = checkEpisode(name, { durations: tl.map(x => +(x.end - x.voiceStart).toFixed(3)) });
    return report(p, 'voice', { ok: true, seconds: +(pl.total / pl.fps).toFixed(2), frames: pl.total, shots: pl.shots.length, captions: pl.captions.length,
      voices: made.voices, notes: made.notes, metrics: post.metrics, warnings: post.warnings });
  }

  const pl = loadPlan(p);
  if (!render) throw new Error('render hook missing (run through node studio.mjs factory)');
  const props = JSON.stringify({ episode: p.id });

  if (stage === 'stills') {
    const frames = pl.shots.map(s => s.from + Math.floor(s.dur * 0.6));
    const dir = join(p.out, 'stills'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    await render('Factory', relative(join(STUDIO, 'engines', 'remotion'), dir), { REMOTION_PROPS: props, REMOTION_STILLS: frames.join(',') });
    const gates = [];
    for (const f of frames) {
      const png = join(dir, `f${String(f).padStart(4, '0')}.png`);
      if (!existsSync(png)) { gates.push(gate(`frame ${f}`, false, 'not rendered')); continue; }
      const st = await frameStats(png);
      gates.push(gate(`frame ${f} not flat`, st.yhigh - st.ylow > 12, st));
      if (st.ylow < 4) gates.push({ ...gate(`frame ${f} black floor`, true, `10th percentile luma ${st.ylow} (< 4): crushed blacks, check it is wanted`), warn: true });
    }
    // concat list instead of a glob input (ffmpeg globbing is missing on Windows builds)
    const list = join(dir, 'list.txt');
    writeFileSync(list, frames.map(f => `file '${join(dir, `f${String(f).padStart(4, '0')}.png`).replace(/\\/g, '/')}'`).join('\n') + '\n');
    await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=270:-1,tile=${Math.min(6, frames.length)}x${Math.ceil(frames.length / 6)}:padding=6:color=0x111111`, '-frames:v', '1', join(p.out, 'sheet.png')]);
    const capsInSafe = gate('captions inside the safe zone', true, `captions box x ${SAFE.x.join('–')}, y ≤ ${SAFE.y[1]} by layout (safe.ts)`);
    const ok = gates.every(g => g.ok);
    return report(p, 'stills', { ok, frames, sheet: join(p.out, 'sheet.png'), gates: [capsInSafe, ...gates] });
  }

  if (stage === 'draft' || stage === 'final') {
    const out = join(p.out, `${stage}-raw.mp4`);
    await render('Factory', relative(join(STUDIO, 'engines', 'remotion'), out), { REMOTION_PROPS: props, ...(stage === 'draft' ? { REMOTION_SCALE: '0.5' } : {}) });
    if (!existsSync(out)) throw new Error(`render produced no file: ${out}`);
    const fin = join(p.out, `${p.id}-${stage}.mp4`);
    let lut = '';
    if (pl.look?.lut || pl.look?.grade) { const { writeCube, writeGradeCube } = await import('./luts.mjs'); const cube = pl.look.lut ? writeCube(pl.look.lut, join(p.out, `${pl.look.lut}.cube`)) : writeGradeCube(pl.look.grade, join(p.out, 'grade.cube')); lut = `lut3d=file='${cube.replace(/\\/g, '/').replace(/:/g, '\\:')}':interp=tetrahedral,`; }
    // final sound: the mix mastered two-pass to −14 LUFS / −1.5 dBTP and re-measured (one-pass loudnorm left v3 at −15 LUFS; lesson 11)
    const { masterAudio } = await import('./finish.mjs'), mastered = join(p.out, 'mix-master.wav');
    if (stage !== 'draft') await masterAudio(join(p.out, 'mix.wav'), mastered);
    await run('ffmpeg', ['-v', 'error', '-y', '-i', out, '-i', stage !== 'draft' ? mastered : join(p.out, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-vf', `${lut}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
      '-c:v', 'libx264', '-preset', stage === 'draft' ? 'veryfast' : 'slow', '-crf', stage === 'draft' ? '23' : '17', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
      '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', fin]);
    rmSync(out, { force: true });
    if (stage === 'draft') return report(p, 'draft', { ok: true, file: fin, note: 'watch it for rhythm and story before final' });
    const freezes = await freezeRuns(fin, RULES.freezeMax);
    const gates = [gate(`no frozen run > ${RULES.freezeMax} s`, !freezes.length, freezes), gate('BT.709 yuv420p', true, 'encoded with bt709 tags')];
    return report(p, 'final', { ok: gates.every(g => g.ok), file: fin, gates, next: `node studio.mjs factory pack ${p.id}` });
  }

  if (stage === 'pack') {
    const fin = join(p.out, `${p.id}-final.mp4`);
    if (!existsSync(fin)) throw new Error(`no final yet: node studio.mjs factory final ${p.id}`);
    const credFile = ['CREDITS.md', 'CREDITS.json'].map(c => join(p.assets, c)).find(existsSync);
    const desc = [ep.title, '', ...[...new Set((ep.facts || []).map(f => f.source))].map(u => `Source: ${u}`), '', 'Credits:', ...(credFile ? creditLines(readFileSync(credFile, 'utf8'), pl, ep) : []),
      'Narration: AI voice. Images marked "Illustration" are generated or rendered, not photographs.', ep.factory?.disclaimer || ''].filter(x => x !== undefined).join('\n');
    writeFileSync(join(p.out, 'description.txt'), desc.trim() + '\n');
    const review = [`# Review request — ${ep.title}`, '', `File: ${fin}`, '', 'Please judge (score /10 each, one line why):', '1. Hook in the first 3 s', '2. Picture matches every line (no wrong mechanism)',
      '3. Rhythm of cuts', '4. Sound: voice clear, music under it', '5. Captions readable and inside the safe zone', '6. Honesty: numbers with source and comparison group'].join('\n');
    writeFileSync(join(p.out, 'review-request.md'), review + '\n');
    return report(p, 'pack', { ok: true, description: join(p.out, 'description.txt'), review: join(p.out, 'review-request.md'),
      next: `node studio.mjs youtube ${relative(STUDIO, fin)} --title="${ep.title}" --fix   (−14 LUFS master + upload pack)` });
  }
}

export function creditLines(text, pl, ep) {
  const used = new Set([...pl.shots.flatMap(s => [s.src, s.bg, s.pictureFx?.fromStill, s.pictureFx?.toStill, s.pictureFx?.matte, s.pictureFx?.overlay, s.pictureFx?.depth]).filter(Boolean), ...asArr(ep.factory?.sound?.music).map(m => m.src), ...asArr(ep.factory?.sound?.beds).map(b => b.src),
    ...asArr(ep.factory?.sound?.cues).map(c => c.src).filter(Boolean), ...asArr(pl.cues).map(c => c.src).filter(Boolean)]);
  return text.split('\n').filter(l => l.startsWith('|') && [...used].some(u => l.includes(u))).map(l => `- ${l.split('|').slice(2).map(x => x.trim()).filter(Boolean).join(' · ')}`);
}

export async function frameStats(png) {
  const r = await run('ffmpeg', ['-v', 'error', '-i', png, '-vf', 'format=yuv444p,signalstats,metadata=print:file=-', '-f', 'null', '-']);
  const s = `${r.out}${r.err}`;
  const get = (k) => +((s.match(new RegExp(`lavfi\\.signalstats\\.${k}=([\\d.]+)`)) || [])[1] ?? NaN);
  return { yavg: get('YAVG'), ylow: get('YLOW'), yhigh: get('YHIGH') };
}
export async function freezeRuns(mp4, max = RULES.freezeMax) {
  const r = await run('ffmpeg', ['-v', 'info', '-i', mp4, '-vf', `freezedetect=n=0.001:d=${max}`, '-map', '0:v', '-f', 'null', '-']);
  const s = `${r.out}${r.err}`;
  return [...s.matchAll(/freeze_start: ([\d.]+)[\s\S]*?freeze_duration: ([\d.]+)/g)].map(m => ({ start: +m[1], duration: +m[2] }));
}
