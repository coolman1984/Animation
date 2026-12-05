// REEL — the Shorts line's multi-clip format (SHORTS.md §3a): several action clips cut on the music's beat grid into one ~30 s Short.
// The spine (every segment trimmed, re-timed to the Short's fps, joined) is the montage's source, so the Montage composition, the sound
// mixer and the gate work unchanged: srcOf is the spine itself, slowed only inside speed ramps. Owner order 2026-12-05 (Grok's review of
// firing-range v2: one clip is too thin for a 30 s trend edit; real 60 fps frames for slow motion; no full-screen white-out on the drop;
// smaller overlays off the crosshair; the music ducks under the gunshots).
//   planReel(brief, srcMap, musMap, opts) → montage.json (pure)      prepareReel(brief, opts) → spine + maps + plan + slow-motion clips
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { STUDIO } from './capabilities.mjs';
import { run } from './render.mjs';
import { buildFxMap } from './fxmap.mjs';
import { velocity } from './montage.mjs';
import { LOOKS } from './luts.mjs';

/** Segment timing on the music grid: every boundary is a whole number of beats from the music's start (no drift). The segment marked
 *  `drop` gets its in-point solved so its `hit` lands on the music's drop. Returns [{ ...seg, at, frames, in }] in Short frames. */
export function timeSegments(segs, { fps, beat, drop }) {
  let b = 0; const out = [];
  for (const s of segs) {
    const at = Math.round(b * beat * fps); b += s.beats; const end = Math.round(b * beat * fps);
    out.push({ ...s, at, frames: end - at });
  }
  const D = Math.round(drop * fps), d = out.find((s) => s.drop);
  if (d) {
    if (!(D >= d.at && D < d.at + d.frames)) throw new Error(`reel: the drop (${drop} s) does not fall inside the segment marked drop (${(d.at / fps).toFixed(2)}–${((d.at + d.frames) / fps).toFixed(2)} s): change its beats`);
    d.in = Math.max(0, d.hit - (D - d.at) / fps);
  }
  for (const s of out) if (!(s.in >= 0)) throw new Error(`reel: segment ${s.clip} needs "in" (seconds)`);
  return out;
}

export function planReel(brief, srcMap, musMap, { name, src, music, width = 1080, height = 1920, look = 'teal_orange', accent = '#ffb03a', burst = false, sparks = false } = {}) {
  const fps = srcMap.fps, r = brief.reel, beat = 60 / (brief.music.bpm || musMap.bpm), dropS = brief.music.drop ?? 0;
  const segs = timeSegments(r.segments, { fps, beat, drop: dropS }), total = segs.at(-1).at + segs.at(-1).frames, D = Math.round(dropS * fps);
  const cuts = segs.slice(1).map((s) => s.at);
  // speed ramps: centred on a source moment inside the segment; real 60 fps frames (or optical flow for 30 fps clips) at half speed
  const ramps = [];
  for (const [i, s] of segs.entries()) if (s.ramp !== undefined && s.ramp !== null) {
    const at = s.at + Math.round((s.ramp - s.in) * fps), h = r.rampHalf ?? 15;
    if (at - h < s.at || at + h > s.at + s.frames) throw new Error(`reel: the ramp in ${s.clip} at ${s.ramp} s is closer than ${h} frames to its cut`);
    ramps.push({ at, h, c: 0.5, seg: i });
  }
  const exact = (f) => { let o = f; for (const q of ramps) o = velocity(o, q.at, q.h, q.c); return o; };
  const srcOf = Array.from({ length: total }, (_, f) => Math.max(0, Math.min(total - 1, Math.round(exact(f)))));
  const SM = 2, fine = new Array(total).fill(null), smooth = ramps.map((q, i) => {
    for (let f = q.at - q.h; f <= q.at + q.h; f++) fine[f] = { clip: i, k: Math.round((exact(f) - (q.at - q.h)) * SM) };
    const s = segs[q.seg];
    return { file: `fx/${name}/ramp${i}.mp4`, from: q.at - q.h, to: q.at + q.h, factor: SM, clip: s.clip, t0: s.in + (q.at - q.h - s.at) / fps };
  });
  const m0 = 0, slice = (arr) => Array.from({ length: total }, (_, f) => arr[m0 + f] ?? 0);
  const beatMap = { fps, frames: total, bpm: 60 / beat, period: beat, bands: { low: slice(musMap.bands.low), mid: slice(musMap.bands.mid), high: slice(musMap.bands.high) },
    kick: slice(musMap.kick), kicks: musMap.kicks.filter((k) => k.f < total), sections: [{ from: 0, to: D, kind: 'build' }, { from: D, to: total, kind: 'peak' }], drops: [D], cuts };
  // punch-ins fill any stretch over 2 s without a cut, ramp or strong footage hit, on the strongest music kick inside it
  const strong = srcMap.kick.map((v, f) => (v >= 0.6 && f < total ? f : -1)).filter((f) => f >= 0);
  const punches = [], evs = () => [0, ...cuts, ...ramps.map((q) => q.at), ...strong, ...punches, total].sort((p, q) => p - q);
  for (let guard = 0; guard < 20; guard++) {
    const e = evs(); let gi = -1; for (let i = 1; i < e.length; i++) if (e[i] - e[i - 1] > 2 * fps && (gi < 0 || e[i] - e[i - 1] > e[gi] - e[gi - 1])) gi = i;
    if (gi < 0) break;
    const lo = e[gi - 1] + 12, hi = e[gi] - 12, pick = beatMap.kicks.filter((k) => k.f >= lo && k.f <= hi).sort((p, q) => q.s - p.s || p.f - q.f)[0];
    punches.push(pick ? pick.f : Math.round((lo + hi) / 2));
  }
  if (!punches.includes(D)) punches.push(D);
  punches.sort((p, q) => p - q);
  const inRamp = (f) => ramps.some((q) => Math.abs(f - q.at) < q.h);
  const hit = srcOf.map((n, f) => (inRamp(f) ? 0 : Math.round((srcMap.kick[n] ?? 0) * 1000) / 1000));
  // transitions: one glitch out of the hook, NO flash on the drop (the game's own hit flash is already there: a flash on top whited out
  // the frame, measured 2026-12-05; the drop gets a punch-in instead), two whips on later cuts,
  // the loop bridge into frame 0; every transition stays ≥ 8 frames from a title edge (the gate's titles-clear)
  const endFrom = total - Math.round(2.1 * fps), endTo = total - 13, hookTo = D - 10;
  const clearOf = (at, n) => [0, hookTo, endFrom, endTo].every((e) => Math.abs(e - at) > n / 2 + 3);
  const later = cuts.filter((c) => c > D + 2 * fps && c < endFrom - fps && clearOf(c, 8));
  const transitions = [
    ...(cuts[0] && clearOf(cuts[0], 8) ? [{ at: cuts[0], type: 'rgb_glitch', frames: 8, seed: 2 }] : []),
    ...[later[Math.floor(later.length / 3)], later[Math.floor((2 * later.length) / 3)]].filter((c, i, a) => c && a.indexOf(c) === i)
      .map((c, i) => ({ at: c, type: i ? 'zoom_through' : 'whip_pan', frames: 8, seed: 6 + i })),
    { at: total - 4, type: 'whip_zoom', frames: 8, seed: 4, to: 0 },
  ];
  const kit = (f) => `shorts/${brief.name}/source/${f}`, sx = r.sfx || {};
  const sfxLen = r.sfxLen || {};
  const samples = [
    ...(sx.riser ? [{ file: kit(sx.riser), t: dropS - (sfxLen.riser ?? 4.3), gain: -10 }] : []),
    ...(sx.swell ? [{ file: kit(sx.swell), t: dropS - (sfxLen.swell ?? 1.65), gain: -8 }] : []),
    ...(sx.impact ? [{ file: kit(sx.impact), t: dropS - 0.02, gain: -4 }] : []),
    ...(sx.boom ? [{ file: kit(sx.boom), t: dropS - 0.02, gain: -6 }] : []),
    ...(sx.glitch && transitions[0]?.type === 'rgb_glitch' ? [{ file: kit(sx.glitch), t: cuts[0] / fps - 0.05, gain: -12 }] : []),
    ...(sx.whoosh ? transitions.filter((t) => /whip|zoom/.test(t.type)).map((t) => ({ file: kit(sx.whoosh), t: t.at / fps - (sfxLen.whoosh ?? 1.17) / 2, gain: -12 })) : []),
    ...(sx.whoosh ? ramps.map((q) => ({ file: kit(sx.whoosh), t: (q.at - q.h) / fps - 0.2, gain: -14 })) : []),
    ...(sx.hit ? ramps.filter((q) => Math.abs(q.at - D) > q.h).map((q) => ({ file: kit(sx.hit), t: q.at / fps - 0.02, gain: -10 })) : []),
  ].map((s) => ({ ...s, t: Math.max(0, Math.round(s.t * 1000) / 1000) }));
  return {
    schema: 'studio.montage/1', format: 'reel', name, src, music, width, height, fps, total, look, accent, warn: [],
    band: { y: 0.526, aspect: 1 }, textBox: { left: 48, top: 300, width: 840, height: 170 }, loop: true, smooth, fine, punches, cuts,
    segments: segs.map((s) => ({ clip: s.clip, in: Math.round(s.in * 1000) / 1000, at: s.at, frames: s.frames })),
    hook: { from: 0, frames: segs[0].frames }, build: { from: segs[0].frames, speed: 1, frames: D - segs[0].frames }, drop: D,
    action: { a: D, b: total }, ramps: ramps.map(({ at, h, c }) => ({ at, h, c })), srcOf, hit, beat: beatMap, music_start: 0,
    transitions,
    layers: [
      { fx: 'haze', from: 0, to: total, opacity: 0.12, tint: '#ff9a3c', drive: 'bass', seed: 1 },
      { fx: 'godrays', from: segs[0].frames, to: D, opacity: 0.3, drive: 'mid', seed: 5 },
      { fx: 'flare', from: D + 3, to: Math.min(total, D + 18), intensity: 0.3, color: '#ffc27a' },
      { fx: 'sparks', from: D, to: total, opacity: 0.4, drive: 'kick', seed: 9 },
    ],
    // overlays stay off the crosshair: masked to the band's edges, half strength on the drop, 60 % on each ramp's hit, a few frames each
    overlays: [...(burst ? [{ img: `fx/${name}/burst.png`, from: D - 1, to: D + 4, kind: 'burst', opacity: 0.5, mask: 'edges' }] : []),
      ...(sparks ? ramps.filter((q) => Math.abs(q.at - D) > q.h).map((q) => ({ img: `fx/${name}/sparks.png`, from: q.at - 1, to: q.at + 7, kind: 'pop', opacity: 0.6, scale: 0.6, mask: 'edges' })) : [])],
    titles: [{ text: brief.text.hook, from: 0, to: hookTo, style: 'slam' }, { text: brief.text.end, from: endFrom, to: endTo, style: 'slam', pulse: true }],
    sound: { gameGain: -2, duck: true, game: [{ at: 0, src: 0, frames: total, speed: 1, mute: ramps.map((q) => [q.at - q.h, q.at + q.h]) }], hits: [], samples },
  };
}

/** Spine: each segment cut from its clip, re-timed to `fps` (constant, every frame a keyframe), scaled to 1920×1080, with its game sound. */
async function buildSpine(segs, dir, out, fps) {
  const parts = [];
  for (const [i, s] of segs.entries()) {
    const p = out.replace(/\.mkv$/, `.${i}.mkv`); parts.push(p);
    await run('ffmpeg', ['-v', 'error', '-y', '-ss', s.in.toFixed(4), '-i', join(dir, s.clip), '-frames:v', String(s.frames), '-t', (s.frames / fps).toFixed(4),
      '-vf', `fps=${fps},scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1,format=yuv420p`,
      '-af', `aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:${(s.frames / fps).toFixed(4)}`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', '1', '-c:a', 'pcm_s16le', p]);
  }
  const list = out.replace(/\.mkv$/, '.txt'); writeFileSync(list, parts.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n') + '\n');
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
  return out;
}

/** Slow motion for each ramp from the ORIGINAL clip: 60 fps sources give real frames at half speed; 30 fps sources are interpolated. */
async function rampClips(spec, pub, dir, { log }) {
  for (const [i, c] of spec.smooth.entries()) {
    const file = join(dir, c.clip), out = join(pub, `ramp${i}.mp4`), dur = (c.to - c.from + 2) / spec.fps;
    const r = JSON.parse((await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'json', file])).out).streams[0].r_frame_rate.split('/').map(Number);
    const hi = spec.fps * c.factor, real = r[0] / (r[1] || 1) >= hi - 2;
    const vf = `${real ? `fps=${hi}` : `minterpolate=fps=${hi}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`},setpts=${c.factor}*PTS,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1`;
    log(`  slow motion ${i + 1}/${spec.smooth.length}: ${c.clip} from ${c.t0.toFixed(2)} s (${real ? 'real frames' : 'optical flow'})`);
    await run('ffmpeg', ['-v', 'error', '-y', '-ss', c.t0.toFixed(4), '-t', dur.toFixed(4), '-i', file, '-vf', vf, '-r', String(spec.fps),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', '1', '-pix_fmt', 'yuv420p', '-an', out]);
  }
}

export async function prepareReel(brief, { name, take, look = 'teal_orange', log = console.log } = {}) {
  if (!LOOKS[look]) throw new Error(`unknown look ${look}`);
  const dir = join(STUDIO, 'shorts', brief.name, 'source'), fps = brief.reel.fps || 30;
  const pub = join(STUDIO, 'engines', 'remotion', 'public', 'fx', name); mkdirSync(pub, { recursive: true }); mkdirSync(take, { recursive: true });
  const beat = 60 / brief.music.bpm, segs = timeSegments(brief.reel.segments, { fps, beat, drop: brief.music.drop ?? 0 });
  const spine = join(take, 'spine.mkv'), stamp = join(take, 'spine.from'), key = JSON.stringify(segs.map((s) => [s.clip, s.in.toFixed(3), s.frames, statSync(join(dir, s.clip)).size]));
  if (!existsSync(spine) || !existsSync(stamp) || readFileSync(stamp, 'utf8') !== key) {
    log(`reel: cutting ${segs.length} segments on the ${brief.music.bpm} bpm grid`);
    await buildSpine(segs, dir, spine, fps);
    await run('ffmpeg', ['-v', 'error', '-y', '-i', spine, '-c:v', 'copy', '-an', join(pub, 'source.mp4')]);
    writeFileSync(stamp, key);
  }
  for (const [f, as] of [[brief.overlays?.burst, 'burst.png'], [brief.overlays?.sparks, 'sparks.png']]) if (f) writeFileSync(join(pub, as), readFileSync(join(dir, f)));
  const music = join(dir, brief.music.file);
  const [srcMap, musMap] = [await buildFxMap(spine, { fps, cuts: false }), await buildFxMap(music, { fps, cuts: false })];
  const file = join(take, 'montage.json');
  const spec = existsSync(join(take, 'montage.locked')) && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8'))
    : planReel(brief, srcMap, musMap, { name, src: `fx/${name}/source.mp4`, music: brief.music.file, look, burst: !!brief.overlays?.burst, sparks: !!brief.overlays?.sparks });
  writeFileSync(file, JSON.stringify(spec, null, 1)); writeFileSync(join(pub, 'montage.json'), JSON.stringify(spec));
  log(`plan: ${spec.segments.length} segments · drop at ${(spec.drop / fps).toFixed(2)} s · ${spec.ramps.length} ramps · ${spec.punches.length} punches · ${(spec.total / fps).toFixed(1)} s`);
  await rampClips(spec, pub, dir, { log });
  return { spec, pub, take, name, fps, soundSrc: spine };
}

