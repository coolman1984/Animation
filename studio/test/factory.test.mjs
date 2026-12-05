// THE production line (lib/factory.mjs, FACTORY.md): check gates, the voice → frames plan, captions, cue times, ducking and the mix graph.
// Pure functions on a small fake episode: no voice, no render, no ffmpeg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateFactory, plan, chunkCaptions, cueTimes, duckExpr, mixArgs, creditLines, RULES, SHOT_KINDS, SAFE, STAGES } from '../lib/factory.mjs';
import { timeline, validateEpisode } from '../lib/episode.mjs';
import { STUDIO } from '../lib/capabilities.mjs';

const W = (w, start, end, scene) => ({ w, start, end, scene });
const ep = () => ({
  schema: 'studio.episode/1', id: 'demo', title: 'Demo', format: 'short', language: 'en', fps: 30,
  voice: { lead: 0.3, gap: 0.5 },
  facts: [{ id: 'f1', claim: 'x', source: 'https://example.org' }],
  factory: { assets: 'assets', sound: { music: { src: 'm.mp3', gain: -18, align: 'end' }, beds: [{ src: 'bed.mp3', until: 'b' }], cues: [{ synth: 'impact', scene: 'b', on: 'twice' }, { src: 'hit.wav', scene: 'a' }] } },
  scenes: [
    { id: 'a', beat: 'hook', text: 'Sugar hits the heart.', emotion: 'e', camera: { shot: 'close', move: 'push-in' }, lighting: { key: 'low-key' },
      shots: [{ kind: 'still', src: 'a.jpg', headline: 'Hi *there*' }, { kind: 'plate', src: 'b.mp4', on: 'heart' }] },
    { id: 'b', beat: 'pivot', text: 'About twice the risk.', emotion: 'e', camera: { shot: 'medium', move: 'push-in' }, lighting: { key: 'rim' }, facts: ['f1'],
      shots: [{ kind: 'number', value: '×2', land: 'twice', sub: ['the risk', 'Source: X'] }] },
  ],
});
const words = [W('Sugar', 0.3, 0.6, 'a'), W('hits', 0.62, 0.9, 'a'), W('the', 0.92, 1.0, 'a'), W('heart.', 1.02, 1.5, 'a'),
  W('About', 2.0, 2.3, 'b'), W('twice', 2.32, 2.7, 'b'), W('the', 2.72, 2.8, 'b'), W('risk.', 2.82, 3.2, 'b')];

test('stages and kinds are the agreed vocabulary (FACTORY.md §1–2)', () => {
  assert.deepEqual(STAGES, ['check', 'voice', 'stills', 'draft', 'final', 'pack']);
  assert.deepEqual(SHOT_KINDS, ['still', 'plate', 'number', 'sketch', 'title']);
  assert.deepEqual(SAFE, { x: [105, 875], y: [220, 1500] });
});

test('validateFactory: kinds, words, assets, credits, honesty', () => {
  const ok = validateFactory(ep(), { assets: '/a', exists: () => true, credits: 'a.jpg b.mp4 m.mp3 bed.mp3 hit.wav' });
  assert.deepEqual(ok.errors, []);
  const e = ep();
  e.scenes[0].shots.push({ kind: 'three' }, { kind: 'laser', on: 'heart' }, { kind: 'plate', src: 'c.mp4', on: 'banana' });
  e.scenes[1].text = 'This cures it, about twice the risk.';
  e.scenes[1].facts = [];
  const r = validateFactory(e, { assets: '/a', exists: (p) => !p.endsWith('c.mp4'), credits: 'a.jpg' });
  const all = r.errors.join('\n');
  for (const m of ['planned, not built yet', 'kind must be one of', '"banana" is not a word', 'asset missing: c.mp4', 'no credit for b.mp4', 'over-promises', 'needs a fact reference', 'needs "on"'])
    assert.ok(all.includes(m), `expected "${m}" in:\n${all}`);
  assert.deepEqual(validateFactory({ scenes: [] }).errors.length, 1, 'no factory block is one clear error');
});

test('timeline: voice.lead before the first word and voice.gap between lines', () => {
  const tl = timeline(ep(), [1.2, 1.2]);
  assert.equal(tl[0].voiceStart, 0.3); assert.equal(tl[1].start, 1.5); assert.equal(tl[1].voiceStart, 2.0); assert.equal(tl[1].end, 3.2);
});

test('plan: scenes start 0.25 s before their first word, cut-on-word lands 2 frames early, number lands on its word, sub replaces the caption', () => {
  const e = ep(), tl = timeline(e, [1.2, 1.2]), p = plan(e, tl, words);
  assert.equal(p.total, Math.round((3.2 + 0.3) * 30));
  assert.deepEqual(p.scenes.map(s => s.from), [0, Math.round((2.0 - 0.25) * 30)]);
  const [s0, s1, s2] = p.shots;
  assert.equal(s1.from, Math.round(1.02 * 30) - 2, 'plate cut on "heart"');
  assert.equal(s0.dur, s1.from - s0.from); assert.equal(s2.from + s2.dur, p.total, 'shots tile the film');
  assert.equal(s2.landFrame, Math.round(2.32 * 30) - 2 - s2.from);
  assert.equal(s2.subFrom, s2.landFrame + 9);
  assert.ok(p.captions.every(c => c.to <= s2.from + s2.subFrom || c.from >= s2.from + s2.dur), 'no caption under the number lines');
  assert.ok(!('on' in s1) && !('land' in s2), 'authoring keys do not leak into the plan');
});

test('chunkCaptions: punctuation breaks, balanced chunks, no weak ending, manual breaks', () => {
  const ws = 'it can damage the blood vessels and nerves that help your heart work.'.split(' ').map((w, i) => W(w, i * 0.3, i * 0.3 + 0.25, 's'));
  const c = chunkCaptions(ws);
  assert.ok(c.every(x => x.text.split(' ').length <= RULES.captionWords));
  assert.ok(c.every(x => !/ (the|and|that|your)$/.test(x.text)), JSON.stringify(c.map(x => x.text)));
  assert.equal(c.at(-1).text.endsWith('.'), false, 'final full stop dropped');
  const m = chunkCaptions(ws, { breaks: 'it can damage / the blood vessels and nerves / that help your heart work.' });
  assert.deepEqual(m.map(x => x.text), ['it can damage', 'the blood vessels and nerves', 'that help your heart work']);
  assert.ok(m.every((x, i) => i === 0 || x.from >= m[i - 1].to - 0), 'chunks never overlap');
});

test('cueTimes: a word cue plays (hit + sound lead) frames before the word; a scene cue on the scene start', () => {
  const e = ep(), tl = timeline(e, [1.2, 1.2]), p = plan(e, tl, words), c = cueTimes(e, tl, words, p);
  assert.equal(c[0].t, +(2.32 - (RULES.hitFrames + RULES.soundFrames) / 30).toFixed(3));
  assert.equal(c[1].t, 0);
});

test('duckExpr + mixArgs: music ducked under every voice span, beds end on their scene, one amix of all buses', () => {
  const d = duckExpr([[0.3, 1.5], [2, 3.2]], 10);
  assert.match(d, /^1-0\.6838\*max\(/); assert.ok(d.includes('(t-0.100)') && d.includes('(3.500-t)'));
  assert.equal(duckExpr([]), '1');
  const e = ep(), tl = timeline(e, [1.2, 1.2]), p = plan(e, tl, words), c = cueTimes(e, tl, words, p);
  const a = mixArgs(e, p, c, { voice: 'v.wav', hits: 'h.wav', assets: '/as', durations: { 'm.mp3': 60 } }, 'out.wav');
  const g = a[a.indexOf('-filter_complex') + 1];
  assert.equal(a.filter(x => x === '-i').length, 5, 'voice + music + bed + file cue + synth hits');
  assert.ok(g.includes(`atrim=start=${(60 - p.total / 30).toFixed(3)}`), 'music end-aligned');
  assert.ok(g.includes(`atrim=duration=${(p.scenes[1].from / 30).toFixed(3)}`), 'bed stops where scene b starts');
  assert.match(g, /amix=inputs=5:normalize=0/); assert.ok(a.at(-1) === 'out.wav');
});

test('creditLines keeps only the credits of files the film used', () => {
  const md = '| a.jpg | src | Ann | CC0 |\n| z.jpg | src | Zed | CC0 |\n| m.mp3 | inc | Kevin | CC BY 4.0 |';
  const e = ep(), p = plan(e, timeline(e, [1.2, 1.2]), words);
  assert.deepEqual(creditLines(md, p, e), ['- src · Ann · CC0', '- inc · Kevin · CC BY 4.0']);
});

test('the acceptance episode (episodes/sugar-heart) is valid with no hand-written timing', () => {
  const s = JSON.parse(readFileSync(join(STUDIO, 'episodes', 'sugar-heart', 'script.json'), 'utf8'));
  assert.deepEqual(validateEpisode(s), []);
  assert.deepEqual(validateFactory(s).errors, []);
  const timed = [...s.scenes.flatMap(x => x.shots), ...s.factory.sound.cues].filter(x => ['from', 'dur', 'frame', 'start', 'end', 't'].some(k => k in x));
  assert.deepEqual(timed, [], 'no frame or second timings on shots or cues: words place everything');
});

test('factory preserves FX beat maps and attaches only configured transition sounds', () => {
  const e = ep();
  e.factory.beatTrack = 'beat.json';
  e.factory.sound.fxBank = { whoosh: { src: 'swish.wav', gain: -20 } };
  e.scenes[0].shots[1].pictureFx = {
    transition: 'whip_pan', fromStill: 'prev.jpg', toStill: 'next.jpg', typography: 'karaoke_word_sweep',
  };
  const checked = validateFactory(e);
  assert.deepEqual(checked.errors, []);
  assert.ok(['beat.json', 'prev.jpg', 'next.jpg', 'swish.wav'].every(file => checked.assets.includes(file)));
  const tl = timeline(e, [1.2, 1.2]), p = plan(e, tl, words);
  assert.equal(p.beatTrack, 'beat.json');
  assert.deepEqual(p.words[0], { scene: 'a', text: 'Sugar', from: 9, to: 18 });
  const [cue] = cueTimes(e, tl, words, p).filter(c => c.src === 'swish.wav');
  assert.equal(cue.t, +((p.shots[1].from - 3) / p.fps).toFixed(3));
  assert.equal(cue.gain, -20);
  e.scenes[0].shots[1].pictureFx.fromStill = '../elsewhere.jpg';
  assert.match(validateFactory(e).errors.join('\n'), /relative path within assets/);
});
