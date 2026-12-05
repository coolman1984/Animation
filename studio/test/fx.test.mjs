// The FX library (FX.md): the audio pre-pass (lib/fxmap.mjs), code-made LUT looks (lib/luts.mjs), the automatic editor (lib/fxedit.mjs)
// and the one registry (engines/remotion/src/factory/fx/presets.json). Pure functions on synthetic data: no ffmpeg, no render.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bandsPerFrame, findKicks, envelope, tempoOf, sectionsOf, pickCuts, gridOf } from '../lib/fxmap.mjs';
import { LOOKS, lookFn, cubeText } from '../lib/luts.mjs';
import { autoDirect, PRESETS, PALETTE } from '../lib/fxedit.mjs';
import { SFX } from '../lib/sfx.mjs';
import { STUDIO } from '../lib/capabilities.mjs';

const FPS = 30;
// a 120 BPM "track": a 50 Hz kick burst every 0.5 s on a quiet hiss
function track(sec = 8, rate = 48000) {
  const x = new Float32Array(sec * rate);
  for (let i = 0; i < x.length; i++) {
    const t = i / rate, ph = t % 0.5;
    x[i] = (ph < 0.12 ? Math.sin(2 * Math.PI * 50 * t) * Math.exp(-ph * 25) : 0) + 0.01 * Math.sin(i * 12.9898);
  }
  return x;
}

test('fxmap: bands, kicks on the beat, envelope and tempo from a synthetic 120 BPM track', () => {
  const b = bandsPerFrame(track(), FPS);
  assert.equal(b.low.length, 8 * FPS);
  assert.ok(Math.max(...b.low) === 1 && Math.min(...b.low) >= 0, 'bands normalised to 0..1');
  const k = findKicks(b.low, FPS);
  assert.ok(k.length >= 12, `found ${k.length} kicks`);
  for (const { f } of k) { const off = (f % 15 + 15) % 15; assert.ok(off <= 2 || off >= 14, `kick at frame ${f} is off the 0.5 s grid`); }
  const t = tempoOf(k, FPS); assert.equal(t.bpm, 120); assert.equal(t.period, 0.5);
  const g = gridOf(k, FPS, t.period); assert.ok(g.phase < 0.07 || g.phase > 0.43);
  const e = envelope([{ f: 10, s: 1 }], 40, { decay: 5 });
  assert.equal(e[10], 1); assert.ok(e[9] > 0 && e[9] < 1, 'attack'); assert.ok(e[15] < 0.4 && e[15] > 0.3, 'exponential decay');
});

test('fxmap: sections find quiet → peak and the drop; pickCuts prefers cuts on the beat grid', () => {
  const energy = [...Array(4 * FPS).fill(0.1), ...Array(4 * FPS).fill(0.9), ...Array(2 * FPS).fill(0.4)];
  const { sections, drops } = sectionsOf(energy, FPS);
  assert.ok(sections.some(s => s.kind === 'quiet') && sections.some(s => s.kind === 'peak'));
  assert.equal(drops.length, 1); assert.ok(Math.abs(drops[0] - 4 * FPS) <= FPS / 2, `drop at ${drops[0]}`);
  const grid = { period: 0.5, phase: 0 };
  // a flash (6.0 off-grid, louder) and a real cut on the beat 0.2 s away: the beat wins
  assert.deepEqual(pickCuts([{ t: 1.0, s: 7 }, { t: 1.2, s: 9 }], { grid, fps: FPS }), [1.0]);
  assert.deepEqual(pickCuts([{ t: 1.0, s: 4 }, { t: 3, s: 8 }], { grid, fps: FPS }), [3], 'below threshold is not a cut');
});

test('luts: every look is a valid 33³ cube, red fastest, black stays dark and white stays bright', () => {
  for (const name of Object.keys(LOOKS)) {
    const lines = cubeText(name).trim().split('\n');
    assert.equal(lines[1], 'LUT_3D_SIZE 33');
    assert.equal(lines.length, 4 + 33 ** 3);
    const f = lookFn(name), [r0] = f(0, 0, 0), [r1, g1, b1] = f(1, 1, 1);
    assert.ok(r0 < 0.12, `${name} lifts black too far`); assert.ok(Math.min(r1, g1, b1) > 0.8, `${name} crushes white`);
  }
  const t = cubeText('bleach_bypass', 2).trim().split('\n').slice(4).map(l => l.split(' ').map(Number));
  assert.ok(t[1][0] > t[1][1], 'second entry is pure red (red varies fastest)');
  assert.throws(() => lookFn('nope'), /unknown look/);
  assert.deepEqual(Object.keys(LOOKS).sort(), Object.keys(PRESETS.looks).sort(), 'presets.json lists exactly the code looks');
});

const fakeMap = () => {
  const frames = 20 * FPS, sections = [{ from: 0, to: 6 * FPS, kind: 'quiet' }, { from: 6 * FPS, to: 10 * FPS, kind: 'build' }, { from: 10 * FPS, to: 16 * FPS, kind: 'peak' }, { from: 16 * FPS, to: frames, kind: 'body' }];
  return { fps: FPS, frames, bpm: 120, sections, drops: [10 * FPS], cuts: [60, 120, 200, 302, 330, 345, 360, 375, 420, 520] };
};

test('autoDirect: flash + velocity ramp on the drop cut, palette by section, no overlapping transitions, deterministic', () => {
  const s = autoDirect(fakeMap(), { name: 't' });
  const drop = s.transitions.find(t => t.at === 302);
  assert.equal(drop.type, 'exposure_flash'); assert.deepEqual(s.ramps, [{ at: 302, h: 14, c: 0.65 }]);
  for (const t of s.transitions.filter(x => x.at !== 302)) {
    const kind = fakeMap().sections.find(x => t.at >= x.from && t.at < x.to).kind;
    assert.ok(PALETTE[kind].includes(t.type), `${t.type} at ${t.at} not in the ${kind} palette`);
  }
  s.transitions.forEach((t, i) => {
    assert.ok(t.frames % 2 === 0 && t.frames >= 6);
    if (i) assert.ok(s.transitions[i - 1].at + s.transitions[i - 1].frames / 2 <= t.at - t.frames / 2, `transitions ${i - 1}/${i} overlap`);
  });
  assert.ok(s.layers.some(l => l.fx === 'lasers') && s.layers.some(l => l.fx === 'godrays') && s.layers.some(l => l.fx === 'bokeh') && s.layers.some(l => l.fx === 'flare'));
  assert.deepEqual(autoDirect(fakeMap(), { name: 't' }), s, 'same map → same edit');
  assert.deepEqual(autoDirect(fakeMap(), { name: 't', drop: null }).ramps, [], 'drop: null switches the ramp off');
});

test('presets.json is the one registry: every transition sound is a house synth and every layer has a renderer', () => {
  for (const [k, v] of Object.entries(PRESETS.transitions)) {
    if (v.sfx) assert.ok(SFX[v.sfx], `transition ${k} names unknown sfx ${v.sfx}`);
    assert.ok(Number.isInteger(v.frames) && v.purpose, `transition ${k} needs frames + purpose`);
  }
  const layers = readFileSync(join(STUDIO, 'engines', 'remotion', 'src', 'factory', 'fx', 'layers.tsx'), 'utf8');
  for (const k of Object.keys(PRESETS.layers)) assert.ok(layers.includes(`case "${k}"`), `layer ${k} has no FxLayer case`);
  const tr = readFileSync(join(STUDIO, 'engines', 'remotion', 'src', 'factory', 'fx', 'transitions.tsx'), 'utf8');
  for (const k of Object.keys(PRESETS.transitions)) assert.ok(tr.includes(`"${k}"`), `transition ${k} has no renderer`);
  const cap = readFileSync(join(STUDIO, 'engines', 'remotion', 'src', 'factory', 'captions.tsx'), 'utf8');
  for (const k of Object.keys(PRESETS.typography).filter(k => k !== 'plain')) assert.ok(cap.includes(`"${k}"`), `caption style ${k} is not wired`);
  for (const pal of Object.values(PALETTE)) for (const t of pal) assert.ok(PRESETS.transitions[t]);
});

// Resolve + After Effects tools (FX.md §2b–c)
import { createRequire } from 'node:module';
import { gradeFn } from '../lib/luts.mjs';
import { validateFactory } from '../lib/factory.mjs';
import { heartbeat, splash, Bus } from '../lib/sfx.mjs';
const FX_DIR = join(STUDIO, 'engines', 'remotion', 'src', 'factory', 'fx');
async function tsModule(file) {   // bundle one engine module with the engine's own esbuild (no TS loader in Node 22)
  let esbuild; try { esbuild = createRequire(join(STUDIO, 'engines', 'remotion', 'package.json'))('esbuild'); } catch { return null; }
  const r = await esbuild.build({ entryPoints: [join(FX_DIR, file)], bundle: true, format: 'esm', write: false, logLevel: 'silent' });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`);
}

test('keys.ts: AE keyframes hold outside, ease inside, bezier solves, wiggle is seeded, loopOut cycles', async (t) => {
  const k = await tsModule('keys.ts'); if (!k) return t.skip('engine node_modules not installed');
  assert.equal(k.kf(-5, [[0, 2], [10, 4]]), 2); assert.equal(k.kf(99, [[0, 2], [10, 4]]), 4);
  assert.equal(k.kf(5, [[0, 0], [10, 1, 'linear']]), 0.5);
  assert.ok(Math.abs(k.kf(5, [[0, 0], [10, 1]]) - 0.5) < 1e-3, 'easyEase is symmetric');
  assert.ok(k.kf(2, [[0, 0], [10, 1, 'expoOut']]) > 0.5, 'expoOut front-loads the move');
  assert.deepEqual(k.kf(5, [[0, [0, 10]], [10, [10, 20], 'linear']]), [5, 15]);
  assert.ok(Math.abs(k.bezier([0.42, 0, 0.58, 1], 0.5) - 0.5) < 1e-3);
  assert.equal(k.wiggle(17, 30, 2, 10, 3), k.wiggle(17, 30, 2, 10, 3)); assert.ok(Math.abs(k.wiggle(17, 30, 2, 10, 3)) <= 10);
  assert.equal(k.loopOut(35, 0, 30), 5); assert.equal(k.loopOut(35, 0, 30, 'pingpong'), 24);
});

test('picture effects: every registry entry has a renderer, the film grade LUT matches the node maths (identity, warm)', () => {
  const pic = readFileSync(join(FX_DIR, 'picture.tsx'), 'utf8');
  for (const k of Object.keys(PRESETS.picture).filter(k => !k.startsWith('_') && k !== 'grade')) assert.ok(pic.includes(`case "${k}"`), `picture effect ${k} has no renderer`);
  assert.deepEqual(gradeFn({})(0.2, 0.5, 0.8), [0.2, 0.5, 0.8], 'neutral grade is identity');
  const [r, , b] = gradeFn({ temp: 1 })(0.5, 0.5, 0.5); assert.ok(r > 0.5 && b < 0.5, 'temp warms');
  assert.equal(gradeFn({ lift: 0.05 })(0, 0, 0)[0], 0.05);
});

test('factory gates: unknown filters / grade wheels / pulse without bpm are refused; heartbeat and splash synths make sound', () => {
  const ep = { scenes: [{ id: 'a', text: 'Hi there.', shots: [{ kind: 'plate', src: 'a.mp4', filters: [{ fx: 'nope' }], grade: { hue: 1 }, pulse: {} }, { kind: 'still', src: 'b.jpg', at: 1, start: 2 }] }],
    factory: { assets: 'x', sound: {} } };
  const e = validateFactory(ep).errors.join('\n');
  for (const m of ['is not a picture effect', 'grade.hue is not a wheel', 'pulse needs "bpm"', 'start/loop only apply to a plate']) assert.ok(e.includes(m), `${m}\n${e}`);
  const bus = new Bus(1.5); heartbeat(bus, 0.1); splash(bus, 0.8);
  let peak = 0; for (const ch of [bus.L, bus.R].filter(Boolean)) for (const v of ch) peak = Math.max(peak, Math.abs(v));
  assert.ok(peak > 0.05, 'synths write into the bus');
});

// Montage (FX.md §3b): hook → build → the action on the music's drop, speed ramps that keep the clock, a lone stray hit ignored.
import { planMontage, actionOf, velocity as vel } from '../lib/montage.mjs';
test('montage: hook is the densest action, the drop lands on the music drop, ramps keep the clock, deterministic', () => {
  const n = 600, kicks = [];
  for (let f = 300; f <= 540; f += 12) kicks.push({ f, s: f === 420 ? 3 : f >= 444 && f <= 468 ? 2 : 1 });
  kicks.push({ f: 590, s: 1 });   // a lone sound after the action (a menu click): not action
  const zeros = (k) => Array(k).fill(0), env = zeros(n); for (const k of kicks) env[k.f] = 1;
  const src = { fps: FPS, frames: n, kicks, kick: env, bands: { low: zeros(n), mid: zeros(n), high: zeros(n) } };
  const m = 1800, mk = Array.from({ length: m / 10 }, (_, i) => ({ f: i * 10, s: 1 }));
  const mus = { fps: FPS, frames: m, duration: 60, bpm: 180, period: 1 / 3, kicks: mk, kick: zeros(m), drops: [900], sections: [], bands: { low: zeros(m), mid: zeros(m), high: zeros(m) } };
  const { a, b } = actionOf(src); assert.equal(a, 300 - 3, "the drop lands on the first hit"); assert.equal(b, 540 + 27, 'the lone hit at 590 does not stretch the action');
  const s = planMontage(src, mus, {});
  assert.equal(s.srcOf.length, s.total); assert.equal(s.beat.kick.length, s.total);
  assert.ok(s.hook.from >= 420 - s.hook.frames && s.hook.from <= 468, `hook at ${s.hook.from} misses the dense part`);
  assert.equal(Math.round(s.music_start * FPS) + s.drop, 900, 'music drop on the edit drop');
  assert.ok(s.ramps.length >= 1 && s.ramps.length <= 3);
  s.ramps.forEach((r, i) => { if (i) assert.ok(r.at - s.ramps[i - 1].at >= 1.6 * FPS); });
  for (let f = s.drop; f < s.drop + (b - a); f++) {
    if (s.ramps.some(r => Math.abs(f - r.at) <= r.h)) continue;
    assert.equal(s.srcOf[f], a + f - s.drop, `frame ${f} off the clock`);
  }
  for (let f = 1; f < s.total; f++) if (f !== s.hook.frames && f !== s.drop) assert.ok(s.srcOf[f] >= s.srcOf[f - 1], `time runs backwards at ${f}`);
  assert.equal(vel(100, 100, 14) , 100, 'a ramp passes its centre on the clock');
  assert.deepEqual(planMontage(src, mus, {}), s);
  assert.throws(() => actionOf({ ...src, kicks: [{ f: 10, s: 1 }, { f: 400, s: 1 }] }), /no action/);
});

// THE SHORTS LINE (SHORTS.md): the gate catches a title crossed by a transition, a black first frame, a silent stretch; the brief refuses NC music.
import { checkShort } from '../lib/shortcheck.mjs';
import { validateBrief } from '../lib/shorts.mjs';
test('shorts gate + brief: Grok review rules and research rules are enforced', () => {
  const spec = { fps: FPS, total: 400, drop: 116, titles: [{ from: 0, to: 116 }, { from: 340, to: 391 }], transitions: [{ at: 116, type: 'exposure_flash', frames: 10 }],
    ramps: [{ at: 200 }], overlays: [], punches: [], hit: [], beat: { period: 0.43, kicks: [{ f: 116, s: 1 }] }, loop: true, textBox: { left: 48, top: 300, width: 840, height: 170 } };
  const m = { duration: 13.3, luma: [0.2], diff: Array(400).fill(0.3), seam: 0.05, I: -14.1, TP: -2.6, credit: 'Skill Test — HoliznaCC0 — CC0 1.0' };
  const r = checkShort(spec, m), by = (id) => r.checks.find((c) => c.id === id);
  assert.equal(by('titles-clear').level, 'fail', 'the flash on the hook title exit is caught'); assert.equal(r.verdict, 'FAIL');
  assert.equal(by('pacing').ok, false, '116 → 200 → 340: 4.7 s without a change');
  const ok = checkShort({ ...spec, titles: [{ from: 0, to: 106 }, { from: 340, to: 382 }], punches: [160, 270], transitions: [{ at: 40, type: 'rgb_glitch', frames: 8 }, ...spec.transitions] }, m);
  assert.equal(ok.verdict, 'PASS', JSON.stringify(ok.checks.filter((c) => !c.ok)));
  assert.equal(checkShort(spec, { ...m, luma: [0.01] }).checks.find((c) => c.id === 'first-frame').ok, false);
  assert.equal(checkShort(spec, { ...m, credit: 'CC BY-NC 4.0' }).checks.find((c) => c.id === 'music-licence').ok, false);
  assert.deepEqual(validateBrief({ name: 'x', clip: 'c.mp4', music: { file: 'm.mp3', credit: 'a — CC0' } }), []);
  assert.ok(validateBrief({ name: 'X y', clip: 'c', music: { file: 'm', credit: 'Song — CC BY-NC' } }).length === 2);
});

// REEL (SHORTS.md §3a): segments cut on the beat grid, the drop segment's hit solved onto the music drop, ramps inside their segment,
// no flash on the drop, overlays masked off the crosshair, music ducked under the game, CC BY credits carried by the brief.
import { timeSegments, planReel } from '../lib/reel.mjs';
test('reel: cuts on the beat grid, the hit lands on the drop, ramps and overlays obey the review rules', () => {
  const beat = 60 / 140, segs = [{ clip: 'a', in: 0, beats: 12 }, { clip: 'b', in: 1, beats: 9, drop: true, hit: 2, ramp: 1.95 }, { clip: 'c', in: 0.5, beats: 6, ramp: 1.5 }, { clip: 'a', in: 3, beats: 4 }];
  const t = timeSegments(segs, { fps: FPS, beat, drop: 6.85 });
  t.forEach((s, i) => { if (i) assert.equal(s.at, Math.round(segs.slice(0, i).reduce((x, y) => x + y.beats, 0) * beat * FPS), 'every cut on a whole beat'); });
  assert.equal(Math.round((t[1].at + (2 - t[1].in) * FPS)), Math.round(6.85 * FPS), 'the drop clip\'s hit lands on the music drop');
  assert.throws(() => timeSegments([{ clip: 'a', in: 0, beats: 20 }, { clip: 'b', beats: 2, drop: true, hit: 1 }], { fps: FPS, beat, drop: 6.85 }), /does not fall inside/);
  const total = t.at(-1).at + t.at(-1).frames, zeros = (k) => Array(k).fill(0);
  const src = { fps: FPS, frames: total, kick: zeros(total), kicks: [] }, mus = { fps: FPS, bpm: 140, kick: zeros(2000), kicks: [], bands: { low: zeros(2000), mid: zeros(2000), high: zeros(2000) } };
  const brief = { name: 'x', music: { bpm: 140, drop: 6.85 }, text: { hook: 'h', end: 'e' }, reel: { segments: segs, sfx: { hit: 'i.wav', whoosh: 'w.wav' } } };
  const s = planReel(brief, src, mus, { name: 'x', burst: true, sparks: true });
  assert.equal(s.total, total); assert.deepEqual(s.cuts, t.slice(1).map((x) => x.at));
  assert.ok(!s.transitions.some((x) => Math.abs(x.at - s.drop) <= 6), 'no flash or transition on the drop (the game hit is the flash)');
  assert.ok(s.punches.includes(s.drop), 'a punch-in on the drop instead');
  for (const r of s.ramps) assert.equal(s.srcOf[r.at], r.at, 'a ramp passes its centre on the clock');
  assert.ok(s.overlays.every((o) => o.mask === 'edges' && o.opacity <= 0.6 && o.to - o.from <= 8), 'overlays small, short, off the crosshair');
  assert.equal(s.sound.duck, true); assert.ok(s.sound.samples.every((x) => x.file.startsWith('shorts/x/source/')));
  assert.deepEqual(validateBrief({ name: 'x', format: 'reel', music: { file: 'm', credit: 'a — CC0', bpm: 140 }, reel: { segments: segs } }), []);
  assert.ok(validateBrief({ name: 'x', format: 'reel', music: { file: 'm', credit: 'a — CC0' }, reel: { segments: [segs[0]] } }).length >= 2);
});
