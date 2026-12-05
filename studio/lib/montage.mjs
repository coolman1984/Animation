// MONTAGE — a hype edit of action / gameplay footage on real music (FX.md §3b), the way trend editors cut a Short:
//   hook (the densest action first) → build (setup, sped up, under the music's build) → DROP (the action lands on the music's drop)
//   with speed ramps on the biggest hits, punch-ins on the music's kicks, shake + flash on the footage's own hits, sparks, a flare on
//   the drop, two kinetic titles (hook question, end comment bait) and the film's look.
//   planMontage(srcMap, musMap, opts) → montage.json (pure): every output frame's source frame (srcOf), the music offset, the
//                                       music beat map re-based to the output, the footage's hit envelope re-timed, layers, titles, sound plan.
//   runMontage(video, music, opts)    → takes/fx/<name>/<name>-montage.mp4: maps → plan → Remotion Montage (picture) → ffmpeg sound
//                                       (music + game sound at its real speed + hit sounds) → −14 LUFS, LUT look.
// Every choice is in montage.json; edit it and put an empty `montage.locked` beside it to keep your edits on re-render.
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, rmSync, copyFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { STUDIO } from './capabilities.mjs';
import { run } from './render.mjs';
import { buildFxMap } from './fxmap.mjs';
import { writeCube, LOOKS } from './luts.mjs';

// the same ramp as engines/remotion/src/factory/fx/rhythm.ts `velocity`: slow (1 − c) at the hit, fast at the edges, both ends on the clock
export const velocity = (f, at, h, c = 0.65) => {
  if (f <= at - h || f >= at + h) return f;
  const u = (f - (at - h)) / (2 * h);
  return at - h + 2 * h * (u + (c * Math.sin(2 * Math.PI * u)) / (2 * Math.PI));
};

/** The action span of the footage: its hits (onsets in the low band) without stragglers more than `gap` s from any other hit. */
export function actionOf(srcMap, { gap = 1.5, pre = 0.1, post = 0.9, tail = 0.4 } = {}) {
  const fps = srcMap.fps, g = gap * fps, k = srcMap.kicks;
  const dense = k.filter((x, i) => (k[i - 1] && x.f - k[i - 1].f <= g) || (k[i + 1] && k[i + 1].f - x.f <= g));
  if (dense.length < 3) throw new Error('montage: found no action in the footage (fewer than 3 hits close together)');
  const a = Math.max(0, dense[0].f - Math.round(pre * fps)), b = Math.min(srcMap.frames - 1 - Math.round(tail * fps), dense.at(-1).f + Math.round(post * fps));
  return { a, b, hits: dense };
}

const musicDropOf = (musMap, given, fps) => given ?? (musMap.drops.length ? musMap.drops[0] / fps : (musMap.sections.find(s => s.kind === 'peak')?.from ?? 0) / fps);

export function planMontage(srcMap, musMap, { name = 'montage', src, music, width = 1080, height = 1920, musicDrop = null, hook = 1.3, build = 2.2,
  buildSpeed = 1.5, ramps = 3, hookText = 'ركّز في الحركة', endText = 'تعرف تعمل كده؟', look = 'teal_orange', accent = '#ffb03a', burst = false, sparks = false, bpm = null, motion = null, smooth = false, loop = true } = {}) {
  const fps = srcMap.fps; if (musMap.fps !== fps) throw new Error('montage: footage and music maps need the same fps');
  const beat = bpm ? 60 / bpm : musMap.period || 0.5, beats = (s, even = false) => { let n = Math.max(1, Math.round(s / beat)); if (even && n % 2) n++; return Math.round(n * beat * fps); };
  const { a, b, hits } = actionOf(srcMap);
  // hook: the window of `hook` s inside the action with the most hit strength, plus picture motion when a motion map is given
  const H = beats(hook), win = H;
  let best = a, bestS = -1;
  for (let s = a; s + win <= b; s++) {
    let v = hits.filter(x => x.f >= s && x.f < s + win).reduce((t, x) => t + x.s, 0);
    if (motion) { let m = 0; for (let k = s; k < s + win; k++) m += motion[k] ?? 0; v += (3 * m) / win; }
    if (v > bestS) { bestS = v; best = s; }
  }
  const B = beats(build, true), D = H + B;
  const buildSrc = Math.max(0, a - Math.round(B * buildSpeed));
  const actLen = b - a, tailF = Math.round(0.5 * fps), total = D + actLen + tailF;
  // ramps on the strongest hits, ≥ 1.6 s apart, away from the action's edges
  const rampAt = [];
  for (const x of [...hits].sort((p, q) => q.s - p.s || p.f - q.f)) {
    const o = D + (x.f - a);
    if (o < D + 0.6 * fps || o > D + actLen - 0.6 * fps) continue;
    if (rampAt.every(r => Math.abs(r.at - o) >= 1.6 * fps)) rampAt.push({ at: o, h: 14, c: 0.65 });
    if (rampAt.length >= ramps) break;
  }
  rampAt.sort((p, q) => p.at - q.at);
  const exact = (f) => {
    if (f < H) return best + f;
    if (f < D) return buildSrc + (f - H) * buildSpeed;
    if (f < D + actLen) { let o = f; for (const r of rampAt) o = velocity(o, r.at, r.h, r.c); return a + o - D; }
    return b;   // freeze on the last action frame
  };
  const srcOf = Array.from({ length: total }, (_, f) => Math.max(0, Math.min(srcMap.frames - 1, Math.round(exact(f)))));
  // optical-flow slow motion (Twixtor / Speed Warp / CapCut smooth slow-mo): each ramp's source window is rebuilt at 3× frames
  // (ffmpeg minterpolate, frame 3j = source j), and frames inside the ramp read the in-between frames instead of repeating source frames
  const SM = 3, fine = new Array(total).fill(null), smoothClips = [];
  if (smooth) rampAt.forEach((r, i) => {
    const fs = []; for (let f = r.at - r.h; f <= r.at + r.h; f++) fs.push(f);
    const lo = Math.max(0, Math.floor(exact(fs[0])) - 2), hi = Math.min(srcMap.frames - 1, Math.ceil(exact(fs.at(-1))) + 2);
    smoothClips.push({ file: `fx/${name}/ramp${i}.mp4`, from: lo, to: hi, factor: SM });
    for (const f of fs) if (f >= 0 && f < total) fine[f] = { clip: i, k: Math.round((exact(f) - lo) * SM) };
  });
  // the music: its drop lands on frame D
  const drop = musicDropOf(musMap, musicDrop, fps);
  let musicStart = drop - D / fps; const warn = [];
  if (musicStart < 0) { warn.push(`the music's drop (${drop.toFixed(2)} s) is earlier than the edit's drop; music starts at 0`); musicStart = 0; }
  if (musicStart + total / fps > musMap.duration) warn.push('the music is shorter than the edit');
  const m0 = Math.round(musicStart * fps), slice = (arr) => Array.from({ length: total }, (_, f) => arr[m0 + f] ?? 0);
  const beatMap = { fps, frames: total, bpm: bpm || musMap.bpm, period: beat, bands: { low: slice(musMap.bands.low), mid: slice(musMap.bands.mid), high: slice(musMap.bands.high) },
    kick: slice(musMap.kick), kicks: musMap.kicks.filter(k => k.f >= m0 && k.f < m0 + total).map(k => ({ f: k.f - m0, s: k.s })),
    sections: [{ from: 0, to: D, kind: 'build' }, { from: D, to: total, kind: 'peak' }], drops: [D], cuts: [H, D] };
  // punch-ins fill any stretch over 2 s without a change (trend pacing: a visual beat every 2–3 s): the strongest music kick inside the gap
  const punches = [], evs = () => [0, H, D, ...rampAt.map(r => r.at), ...hits.map(x => D + x.f - a).filter(f => f > D && f < D + actLen && srcMap.kick[a + f - D] >= 0.6), ...punches, total].sort((p, q) => p - q);
  for (let guard = 0; guard < 20; guard++) {
    const e = evs(); let gi = -1; for (let i = 1; i < e.length; i++) if (e[i] - e[i - 1] > 2 * fps && (gi < 0 || e[i] - e[i - 1] > e[gi] - e[gi - 1])) gi = i;
    if (gi < 0) break;
    const lo = e[gi - 1] + 12, hi = e[gi] - 12, ks = musMap.kicks.map(k => ({ f: k.f - Math.round((musicDropOf(musMap, musicDrop, fps) - D / fps) * fps), s: k.s })).filter(k => k.f >= lo && k.f <= hi);
    const pick = ks.sort((p, q) => q.s - p.s || p.f - q.f)[0] ?? { f: Math.round((lo + hi) / 2) };
    punches.push(pick.f);
  }
  punches.sort((p, q) => p - q);
  const hit = srcOf.map((n, f) => (f >= D && f < D + actLen && !rampAt.some(r => Math.abs(f - r.at) < r.h) ? srcMap.kick[n] ?? 0 : 0));
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return {
    schema: 'studio.montage/1', name, src, music, width, height, fps, total, look, accent, warn,
    band: { y: 0.526, aspect: 1 }, textBox: { left: 48, top: 300, width: 840, height: 170 }, loop, smooth: smoothClips, fine, punches, hook: { from: best, frames: H }, build: { from: buildSrc, speed: buildSpeed, frames: B }, drop: D,
    action: { a, b }, ramps: rampAt, srcOf, hit: hit.map(r3), beat: beatMap, music_start: r3(musicStart),
    // one glitch only; a loop bridge (whip zoom into the first frame) so the replay has no seam
    transitions: [{ at: H, type: 'rgb_glitch', frames: 8, seed: 2 }, { at: D, type: 'exposure_flash', frames: 10, seed: 3 },
      ...(loop ? [{ at: total - 4, type: 'whip_zoom', frames: 8, seed: 4, to: 0 }] : [])],
    layers: [
      { fx: 'haze', from: 0, to: total, opacity: 0.14, tint: '#ff9a3c', drive: 'bass', seed: 1 },
      { fx: 'godrays', from: H, to: D, opacity: 0.4, drive: 'mid', seed: 5 },
      { fx: 'flare', from: D, to: Math.min(total, D + 24), intensity: 0.9, color: '#ffc27a' },
      { fx: 'sparks', from: D, to: total, opacity: 0.7, drive: 'kick', seed: 9 },
    ],
    // licensed PNG overlays on black (screen blend): an energy burst on the drop, a spark pop on every ramp's hit
    overlays: [...(burst ? [{ img: `fx/${name}/burst.png`, from: D - 1, to: D + 9, kind: 'burst' }] : []),
      ...(sparks ? rampAt.map(r => ({ img: `fx/${name}/sparks.png`, from: r.at - 2, to: r.at + 12, kind: 'pop' })) : [])],
    // a title is fully in or out before any transition touches it (Grok review: no glitch/whip across a title entering or leaving)
    titles: [{ text: hookText, from: 0, to: D - 10, style: 'slam' }, { text: endText, from: Math.max(D, total - Math.round(2.1 * fps)), to: total - (loop ? 13 : 0), style: 'slam', pulse: true }],
    sound: {
      game: [{ at: 0, src: best, frames: H, speed: 1 }, { at: H, src: buildSrc, frames: B, speed: buildSpeed }, { at: D, src: a, frames: actLen, speed: 1, mute: rampAt.map(r => [r.at - r.h, r.at + r.h]) }],
      hits: [{ t: (H - 2) / fps, sfx: 'sweep' }, { t: Math.max(0, D / fps - 1.6), sfx: 'riser', dur: 1.6 }, { t: (D - 2) / fps, sfx: 'impact', vel: 0.9 },
        ...(loop ? [{ t: (total - 8) / fps, sfx: 'whoosh' }] : []), ...rampAt.flatMap(r => [{ t: (r.at - r.h) / fps, sfx: 'whoosh' }, { t: r.at / fps, sfx: 'impact', vel: 0.6 }])],
    },
  };
}

/** Sound: music from music_start (fade out over the last 0.6 s), the game's own sound per segment at its real speed (muted inside the ramps), hit sounds. */
export async function montageSound(spec, video, musicFile, out, { gameGain = spec.sound.gameGain ?? -7, sfxGain = -8 } = {}) {
  const { SFX, Bus } = await import('./sfx.mjs'), { writeWav } = await import('./audio.mjs'), { masterAudio } = await import('./finish.mjs');
  const fps = spec.fps, dur = spec.total / fps, bus = new Bus(dur + 1);
  const o = { whoosh: { vel: 0.3, dur: 0.45 }, impact: { vel: 0.6, weight: 0.95 }, sweep: { vel: 0.2 }, riser: { vel: 0.22, tail: 0.01 } };
  spec.sound.hits.forEach((h, i) => { const fn = SFX[h.sfx]?.fn; if (fn) fn(bus, Math.max(0, h.t), { ...(o[h.sfx] || {}), ...(h.vel ? { vel: h.vel } : {}), ...(h.dur ? { dur: h.dur } : {}), seed: i + 3 }); });
  const hits = out.replace(/\.wav$/, '.hits.wav'); writeWav(hits, bus);
  const parts = [], maps = [];
  spec.sound.game.forEach((g, i) => {
    const s0 = g.src / fps, d = (g.frames * g.speed) / fps, tempo = g.speed === 1 ? '' : `,atempo=${g.speed}`;
    const mute = (g.mute || []).map(([x, y]) => `,volume=enable='between(t,${((x - g.at) / fps).toFixed(3)},${((y - g.at) / fps).toFixed(3)})':volume=0`).join('');
    parts.push(`[0:a]atrim=${s0.toFixed(3)}:${(s0 + d).toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000${tempo}${mute},adelay=${Math.round(g.at / fps * 1000)}:all=1[g${i}]`); maps.push(`[g${i}]`);
  });
  const fade = Math.max(0, dur - 0.6).toFixed(3);
  // recorded sound effects (licensed kit files, path relative to studio/) placed at t seconds; the music ducks under the game's own
  // shots when sound.duck is set (sidechain, ~−4 dB on a gunshot: the shots punch through, Grok's review 2026-12-05)
  const samples = spec.sound.samples || [], sIn = samples.map((x) => ['-i', join(STUDIO, x.file)]).flat();
  const sMix = samples.map((x, i) => `[${3 + i}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${x.gain ?? -8}dB,adelay=${Math.round(x.t * 1000)}:all=1[s${i}]`);
  const duck = spec.sound.duck;
  const graph = [...parts, `${maps.join('')}amix=inputs=${maps.length}:normalize=0,volume=${gameGain}dB${duck ? ',asplit[game][side]' : '[game]'}`,
    `[1:a]atrim=${spec.music_start}:${(spec.music_start + dur).toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000,afade=t=out:st=${fade}:d=0.6${duck ? '[mus0]' : '[mus]'}`,
    ...(duck ? ['[mus0][side]sidechaincompress=threshold=0.04:ratio=3:attack=3:release=180:knee=4[mus]'] : []),
    `[2:a]aresample=48000,volume=${sfxGain}dB[sfx]`, ...sMix,
    `[mus][game][sfx]${samples.map((_, i) => `[s${i}]`).join('')}amix=inputs=${3 + samples.length}:normalize=0:duration=first[a]`].join(';');
  const pre = out.replace(/\.wav$/, '.pre.wav');
  await run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', musicFile, '-i', hits, ...sIn, '-filter_complex', graph, '-map', '[a]', '-ac', '2', '-c:a', 'pcm_f32le', pre]);
  await masterAudio(pre, out); rmSync(pre, { force: true }); rmSync(hits, { force: true });
  return out;
}

/** Optical-flow slow motion for every ramp window: minterpolate (mci, adaptive overlapped blocks, bidirectional) at 3× fps, re-timed so
 *  clip frame 3j = source frame (from + j). Cached by a stamp. ~10 s of compute per source second on 4 cores. */
export async function smoothClips(spec, pub, src, { log = console.log } = {}) {
  for (const [i, c] of (spec.smooth || []).entries()) {
    const out = join(pub, `ramp${i}.mp4`), stamp = `${statSync(src).size}|${c.from}|${c.to}|${c.factor}`, sf = out + '.from';
    if (existsSync(out) && existsSync(sf) && readFileSync(sf, 'utf8') === stamp) continue;
    log(`  smooth slow-mo ${i + 1}/${spec.smooth.length}: source ${(c.from / spec.fps).toFixed(2)}–${(c.to / spec.fps).toFixed(2)} s`);
    await run('ffmpeg', ['-v', 'error', '-y', '-ss', (c.from / spec.fps).toFixed(4), '-t', ((c.to - c.from + 1) / spec.fps).toFixed(4), '-i', src,
      '-vf', `minterpolate=fps=${spec.fps * c.factor}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=${c.factor}*PTS`, '-r', String(spec.fps),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', '1', '-pix_fmt', 'yuv420p', '-an', out]);
    writeFileSync(sf, stamp);
  }
}

/** Copy + re-time the clip, build the maps (footage hits, music beats, picture motion), plan (or keep a locked plan), make the smooth clips. */
export async function prepareMontage(video, musicFile, { name, take, look = 'teal_orange', musicDrop = null, bpm = null, hookText, endText, burst, sparks,
  smooth = true, loop = true, log = console.log } = {}) {
  for (const f of [video, musicFile]) if (!f || !existsSync(f)) throw new Error(`montage: no such file: ${f}`);
  if (!LOOKS[look]) throw new Error(`unknown look ${look}; known: ${Object.keys(LOOKS).join(', ')}`);
  name = name || video.replace(/.*[\\/]/, '').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const pub = join(STUDIO, 'engines', 'remotion', 'public', 'fx', name); take = take || join(STUDIO, 'takes', 'fx', name);
  mkdirSync(pub, { recursive: true }); mkdirSync(take, { recursive: true });
  const probe = JSON.parse((await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'json', video])).out).streams[0];
  const [x, y] = probe.r_frame_rate.split('/').map(Number), fps = Math.round(x / (y || 1));
  // phone/WhatsApp clips are variable frame rate: the browser's seek then returns stale frames (the whole action froze on one frame).
  // Re-time to constant fps with every frame a keyframe, so source frame n is exact.
  const src = join(pub, 'source.mp4'), stamp = join(pub, 'source.from');
  if (!existsSync(src) || !existsSync(stamp) || readFileSync(stamp, 'utf8') !== `${video}|${statSync(video).size}|${fps}`) {
    await run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', `fps=${fps}`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', '1', '-pix_fmt', 'yuv420p', '-an', src]);
    writeFileSync(stamp, `${video}|${statSync(video).size}|${fps}`);
  }
  for (const [f, as] of [[burst, 'burst.png'], [sparks, 'sparks.png']]) if (f) { if (!existsSync(f)) throw new Error(`montage: no such overlay ${f}`); copyFileSync(f, join(pub, as)); }
  log(`montage maps: footage hits + music beats + picture motion (${fps} fps)`);
  const { motionMap } = await import('./motionmap.mjs');
  const [srcMap, musMap, mot] = [await buildFxMap(video, { fps, cuts: false }), await buildFxMap(musicFile, { fps, cuts: false }), await motionMap(src, { fps })];
  const file = join(take, 'montage.json');
  const spec = existsSync(join(take, 'montage.locked')) && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8'))
    : planMontage(srcMap, musMap, { name, src: `fx/${name}/source.mp4`, music: musicFile.replace(/.*[\\/]/, ''), musicDrop, look,
      ...(hookText ? { hookText } : {}), ...(endText ? { endText } : {}), burst: !!burst, sparks: !!sparks, bpm, motion: mot.diff, smooth, loop });
  writeFileSync(file, JSON.stringify(spec, null, 1)); writeFileSync(join(pub, 'montage.json'), JSON.stringify(spec));
  log(`plan: hook ${spec.hook.frames}f from ${(spec.hook.from / fps).toFixed(2)} s · build ${spec.build.frames}f ×${spec.build.speed} · drop at ${(spec.drop / fps).toFixed(2)} s (music ${spec.music_start} s in) · ${spec.ramps.length} ramps · ${(spec.total / fps).toFixed(1)} s · bpm ${bpm ? `${bpm} (given)` : musMap.bpm}`);
  for (const w of spec.warn) log(`  warning: ${w}`);
  await smoothClips(spec, pub, src, { log });
  return { spec, pub, take, name, fps };
}

/** Picture (Remotion `Montage`, optional REMOTION_SCALE for a draft) + sound + the look (LUT at `lutMix`, 0.7 = Grok's review: a full LUT crushed shadows). */
export async function renderMontage({ spec, take, name, soundSrc }, video, musicFile, { render, look = 'teal_orange', lutMix = 0.7, scale = 1, out } = {}) {
  const raw = join(take, `${name}-picture.mp4`);
  await render('Montage', relative(join(STUDIO, 'engines', 'remotion'), raw), { REMOTION_PROPS: JSON.stringify({ name }), ...(scale !== 1 ? { REMOTION_SCALE: String(scale) } : {}) });
  const wav = await montageSound(spec, soundSrc || video, musicFile, join(take, `${name}-mix.wav`)), cube = writeCube(look, join(take, `${look}.cube`));
  const lut = `lut3d=file='${cube.replace(/\\/g, '/').replace(/:/g, '\\:')}':interp=tetrahedral`;
  out = out || join(take, `${name}-montage.mp4`);
  await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-i', wav,
    '-filter_complex', `[0:v]split[a][b];[b]${lut}[l];[l][a]blend=all_mode=normal:all_opacity=${lutMix},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`,
    '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', scale !== 1 ? '22' : '17', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
  rmSync(raw, { force: true });
  return out;
}

export async function runMontage(video, musicFile, opts = {}) {
  const prep = await prepareMontage(video, musicFile, opts);
  if (!opts.render) return { spec: prep.spec };
  return { spec: prep.spec, file: await renderMontage(prep, video, musicFile, opts) };
}
