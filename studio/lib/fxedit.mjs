// FX edit: apply the FX library (FX.md) to an existing video, the way an editor would in CapCut — automatically, from evidence.
//   autoDirect(map, opts)  → edit.json (pure): a transition on every picture cut chosen by the music's section, a velocity ramp + flash
//                            on the drop, kick pump everywhere (stronger in peaks), shake in peaks, atmosphere/light layers per section.
//   runFxEdit(video, opts) → takes/fx/<name>/<name>-fx.mp4: fx map → edit.json → Remotion FxEdit (picture) → ffmpeg: LUT look +
//                            original sound + transition sounds (house synths, pitch varied) → −14 LUFS.
// The rules are editorial defaults, not taste law: every choice is written into edit.json, which can be edited and re-rendered.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, statSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { STUDIO } from './capabilities.mjs';
import { run } from './render.mjs';
import { buildFxMap } from './fxmap.mjs';
import { writeCube, LOOKS } from './luts.mjs';

export const PRESETS = JSON.parse(readFileSync(join(STUDIO, 'engines', 'remotion', 'src', 'factory', 'fx', 'presets.json'), 'utf8'));
const sectionAt = (map, f) => map.sections.find(s => f >= s.from && f < s.to)?.kind || 'body';

// Transition per section: peaks get the hard-energy set (rotated so two neighbours never repeat), calm parts the soft set.
export const PALETTE = { peak: ['whip_zoom', 'rgb_glitch', 'whip_pan', 'zoom_through', 'rgb_glitch'], build: ['whip_zoom', 'zoom_through'], body: ['light_leak', 'whip_pan', 'ink_wipe'], quiet: ['light_leak', 'dissolve'] };

export function autoDirect(map, { name = 'edit', width = 1080, height = 1920, src, extraCuts = [], drop = 'auto', look = 'midnight_trance', energy = 1 } = {}) {
  const fps = map.fps, total = map.frames;
  const cuts = [...new Set([...map.cuts, ...extraCuts.map(t => Math.round(t * fps))])].filter(f => f > 6 && f < total - 6).sort((a, b) => a - b);
  const drops = drop === 'auto' ? map.drops : drop === null ? [] : [Math.round(drop * fps)];
  // the drop's cut is the nearest picture cut within 0.5 s of the musical drop
  const dropCut = drops.length ? cuts.reduce((best, c) => (Math.abs(c - drops[0]) < Math.abs((best ?? 1e9) - drops[0]) ? c : best), null) : null;
  const useDrop = dropCut !== null && Math.abs(dropCut - drops[0]) <= fps / 2 ? dropCut : null;
  const used = {}, transitions = [];
  cuts.forEach((c, i) => {
    const kind = c === useDrop ? 'drop' : sectionAt(map, c), pal = kind === 'drop' ? ['exposure_flash'] : PALETTE[kind] || PALETTE.body;
    let type = pal[(used[kind] = (used[kind] ?? -1) + 1) % pal.length];
    if (transitions.length && transitions.at(-1).type === type && pal.length > 1) type = pal[(used[kind] = used[kind] + 1) % pal.length];
    const gap = Math.min(c - (cuts[i - 1] ?? 0), (cuts[i + 1] ?? total) - c);
    const frames = Math.max(6, Math.min(PRESETS.transitions[type].frames, gap - 4));
    transitions.push({ at: c, type, frames: frames - (frames % 2), dir: i % 2 ? -1 : 1, seed: i + 1 });
  });
  const ramps = useDrop !== null ? [{ at: useDrop, h: 14, c: 0.65 }] : [];
  const layers = [{ fx: 'haze', from: 0, to: total, opacity: 0.22 * energy, tint: '#3a4f9a', drive: 'bass', seed: 1 }];
  for (const s of map.sections) {
    if (s.to - s.from < fps) continue;
    if (s.kind === 'peak') {
      layers.push({ fx: 'lasers', from: s.from, to: s.to, opacity: 0.55 * energy, color: '#00d4ff', drive: 'kick', seed: s.from });
      layers.push({ fx: 'sparks', from: s.from, to: s.to, opacity: 0.85 * energy, drive: 'kick', seed: s.from + 1 });
      layers.push({ fx: 'strobe', from: s.from, to: Math.min(s.to, s.from + 2 * fps), amount: 0.28 * energy, drive: 'kick' });
    } else if (s.kind === 'build') {
      layers.push({ fx: 'godrays', from: s.from, to: s.to, opacity: 0.55 * energy, drive: 'mid', seed: s.from });
    } else if (s.kind === 'quiet') {
      layers.push({ fx: 'bokeh', from: s.from, to: s.to, opacity: 0.28 * energy, tint: '#7fa8ff', drive: 'mid', seed: s.from });
      layers.push({ fx: 'dust', from: s.from, to: s.to, opacity: 0.5 * energy, seed: s.from + 2 });
    } else {
      layers.push({ fx: 'leak', from: s.from, to: s.to, opacity: 0.16 * energy, amount: 0.3, drive: 'mid', seed: s.from });
    }
  }
  if (useDrop !== null) layers.push({ fx: 'flare', from: useDrop, to: Math.min(total, useDrop + 24), intensity: 0.9, color: '#9fd4ff' });
  // the last shot (end card / logo) gets a specular sweep
  const last = cuts.at(-1);
  if (last !== undefined && total - last > fps) layers.push({ fx: 'sweep', from: last + 6, to: Math.min(total, last + 6 + 36), opacity: 0.7 });
  return { schema: 'studio.fxedit/1', name, src, width, height, fps, total, look, floor: '#05060c',
    pump: { amount: 0.018 * energy, peak: 0.035 * energy }, shake: 3 * energy, transitions, ramps, layers };
}

// Sound for the transitions: one synth bus (lib/sfx.mjs), each sound a few frames before its cut, level varied ±, laid under the original track.
export async function transitionSounds(spec, out) {
  const { SFX, Bus } = await import('./sfx.mjs'), { writeWav } = await import('./audio.mjs');
  const bus = new Bus(spec.total / spec.fps + 1);
  spec.transitions.forEach((t, i) => {
    const sfx = PRESETS.transitions[t.type]?.sfx; if (!sfx || !SFX[sfx]) return;
    const at = (t.at - 2) / spec.fps, v = 1 + ((i * 37) % 13 - 6) / 100;   // ±6 % level, deterministic
    const opts = { whoosh: { vel: 0.2 * v, dur: 0.45 }, impact: { vel: 0.55 * v, weight: 0.95 }, sweep: { vel: 0.12 * v }, click: { vel: 0.25 * v }, riser: { vel: 0.18 * v, dur: 0.8 } }[sfx] || {};
    SFX[sfx].fn(bus, at, opts);
  });
  writeWav(out, bus); return out;
}

// Original sound + transition sounds → one WAV mastered to −14 LUFS / −1.5 dBTP (two-pass, measured: lib/finish.mjs masterAudio).
// One-pass loudnorm left the Trance promo at −13 LUFS / +0.3 dBFS (lesson 11).
export async function fxSound(video, hits, out, { sfxGain = -10 } = {}) {
  const { masterAudio } = await import('./finish.mjs'), pre = out.replace(/\.wav$/, '.pre.wav');
  await run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', hits, '-filter_complex',
    `[0:a]aresample=48000[m];[1:a]aresample=48000,volume=${sfxGain}dB[s];[m][s]amix=inputs=2:normalize=0:duration=first[a]`, '-map', '[a]', '-c:a', 'pcm_f32le', pre]);
  await masterAudio(pre, out); rmSync(pre, { force: true });
  return out;
}

export async function runFxEdit(video, { name, look = 'midnight_trance', render, log = console.log, extraCuts = [], energy = 1, sfxGain = -10 } = {}) {
  if (!existsSync(video)) throw new Error(`no such video: ${video}`);
  if (!LOOKS[look]) throw new Error(`unknown look ${look}; known: ${Object.keys(LOOKS).join(', ')}`);
  name = name || video.replace(/.*[\\/]/, '').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const pub = join(STUDIO, 'engines', 'remotion', 'public', 'fx', name), take = join(STUDIO, 'takes', 'fx', name);
  mkdirSync(pub, { recursive: true }); mkdirSync(take, { recursive: true });
  const probe = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', video]);
  const st = JSON.parse(probe.out).streams[0], [a, b] = st.r_frame_rate.split('/').map(Number), fps = Math.round(a / (b || 1));
  const src = join(pub, 'source.mp4');
  if (!existsSync(src) || statSync(src).size !== statSync(video).size) copyFileSync(video, src);
  log(`fx map: ${name} (${st.width}×${st.height}, ${fps} fps)`);
  const map = await buildFxMap(video, { fps });
  writeFileSync(join(pub, 'fxmap.json'), JSON.stringify(map)); writeFileSync(join(take, 'fxmap.json'), JSON.stringify(map, null, 1));
  const editFile = join(take, 'edit.json');
  const spec = existsSync(join(take, 'edit.locked')) && existsSync(editFile) ? JSON.parse(readFileSync(editFile, 'utf8'))
    : autoDirect(map, { name, width: st.width, height: st.height, src: `fx/${name}/source.mp4`, extraCuts, look, energy });
  writeFileSync(editFile, JSON.stringify(spec, null, 1)); writeFileSync(join(pub, 'edit.json'), JSON.stringify(spec));
  log(`edit: ${spec.transitions.length} transitions (${[...new Set(spec.transitions.map(t => t.type))].join(', ')}), ${spec.ramps.length} ramp, ${spec.layers.length} layers, bpm ${map.bpm}`);
  if (!render) return { spec, map };
  const raw = join(take, 'picture.mp4');
  await render('FxEdit', relative(join(STUDIO, 'engines', 'remotion'), raw), { REMOTION_PROPS: JSON.stringify({ name }) });
  const hits = await transitionSounds(spec, join(take, 'transitions.wav')), cube = writeCube(look, join(take, `${look}.cube`));
  const out = join(take, `${name}-fx.mp4`), wav = await fxSound(video, hits, join(take, 'mix.wav'), { sfxGain });
  await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-i', wav,
    '-vf', `lut3d=file='${cube.replace(/\\/g, '/').replace(/:/g, '\\:')}':interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
  rmSync(raw, { force: true });
  return { spec, map, file: out };
}
