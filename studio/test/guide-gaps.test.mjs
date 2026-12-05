// Guide gaps (docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md): local Kokoro voices with fallback and word times, Rhubarb
// lip-sync cues and mouth shapes, the episode contract with retention rules, and the 3D thumbnail. Fast and offline:
// the real Kokoro / Rhubarb / Chromium runs skip themselves when those tools are not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { STUDIO, VENDOR, loadRegistry } from '../lib/capabilities.mjs';
import { syllables, estimateWords, speechBounds, wordsFile, offsetWords, tokenize } from '../lib/wordtime.mjs';
import { VOICE_PROVIDERS, voiceCandidates, pickVoice, generate, loadVoices, validateVoices, kokoroDir } from '../lib/voice.mjs';
import { parseCues, mouthAt, mouthPose, mergeCues, mouthPath, shapeStats, SHAPES, drawMouth } from '../lib/mouth.js';
import { rhubarbArgs, recognizerFor, lipsync, findRhubarb } from '../lib/lipsync.mjs';
import { plan } from '../lib/download.mjs';
import * as E from '../lib/episode.mjs';
import { thumbnailHtml, renderThumbnail, assertThumbOut } from '../lib/thumbnail.mjs';
import { fromLive, validate as validateTranscript } from '../lib/transcript.mjs';
import { PYTHON } from '../lib/platform.mjs';

// 16-bit mono WAV: `lead` s silence, `tone` s of a 220 Hz tone, `tail` s silence.
function wav({ lead = 0.3, tone = 1, tail = 0.4, rate = 16000 } = {}) {
  const n = Math.round((lead + tone + tail) * rate), data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) { const t = i / rate; data.writeInt16LE(t >= lead && t < lead + tone ? Math.round(12000 * Math.sin(2 * Math.PI * 220 * t)) : 0, i * 2); }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

test('word times: syllable weights, audible span, pauses at punctuation, transcript-compatible', () => {
  assert.ok(syllables('international') > syllables('cat'));
  assert.ok(syllables('بتبدأ') >= 2); assert.equal(syllables('و'), 1);
  const w = estimateWords('كل فكرة عظيمة، بتبدأ ببكسل واحد.', 3, { start: 0.2, end: 2.8 });
  assert.equal(w.length, 6); assert.equal(w[0].start, 0.2); assert.equal(w.at(-1).end, 2.8);
  for (let i = 1; i < w.length; i++) assert.ok(w[i].start >= w[i - 1].end - 1e-9, 'ordered, no overlap');
  assert.ok(w[3].start - w[2].end > 0.05, 'a comma leaves a pause');
  assert.deepEqual(tokenize(' — hello ، world '), ['hello', 'world'], 'punctuation-only tokens are not words');
  const b = speechBounds(wav());
  assert.ok(Math.abs(b.start - 0.3) < 0.02 && Math.abs(b.end - 1.3) < 0.02 && Math.abs(b.duration - 1.7) < 0.001, JSON.stringify(b));
  assert.equal(speechBounds(Buffer.from('not a wav file at all, definitely not RIFF....')), null);
  assert.equal(speechBounds(wav({ tone: 0 })).silent, true);
  const f = wordsFile('Honey never spoils.', 1.7, { engine: 'kokoro', lang: 'en', bounds: b });
  assert.equal(f.wordTiming, 'estimated'); assert.equal(f.words[0].start, b.start);
  assert.deepEqual(validateTranscript(fromLive(f)), [], 'lib/transcript.mjs reads it as-is');
  assert.equal(offsetWords(f.words, 10)[0].start, +(b.start + 10).toFixed(3));
});

test('voice: Kokoro is a registered, commercially cleared offline provider (English only)', () => {
  assert.equal(VOICE_PROVIDERS.kokoro.offline, true);
  const reg = loadVoices(), k = reg.voices.filter(v => v.provider === 'kokoro');
  assert.ok(k.length >= 4); assert.ok(k.every(v => v.commercial && v.language === 'en' && /Apache-2\.0/.test(v.rights)));
  assert.deepEqual(validateVoices(reg), []);
  const prof = loadRegistry().profiles.kokoro;
  assert.ok(prof.pip.includes('sherpa-onnx'));
  const [d] = plan(prof); assert.match(d.url, /kokoro-int8-multi-lang-v1_0\.tar\.bz2$/); assert.match(d.check, /voices\.bin$/);
  assert.ok(!existsSync(join(STUDIO, '..', '.git')) || spawnSync('git', ['check-ignore', '-q', join(STUDIO, 'models', 'x.onnx')], { cwd: STUDIO }).status === 0, 'model weights are git-ignored');
});

const fakeProviders = (ready) => Object.fromEntries(['windows', 'local', 'kokoro', 'openai', 'elevenlabs', 'azure'].map(p => [p, { offline: ['windows', 'local', 'kokoro'].includes(p), ready: () => ready.includes(p) }]));

test('voice fallback: a named provider that is not ready, or a batch that fails, moves to the next ready voice', async () => {
  const reg = loadVoices(), only = fakeProviders(['windows']);
  const v = pickVoice({ language: 'en', provider: 'kokoro' }, reg, only);
  assert.equal(v.provider, 'windows'); assert.match(v.fallbackNote, /kokoro not ready.*fell back to windows/);
  assert.throws(() => pickVoice({ language: 'en', provider: 'kokoro', fallback: false }, reg, only), /no ready voice/);
  assert.throws(() => pickVoice({ language: 'en', mode: 'final' }, reg, only), /commercially cleared/, 'final never picks a draft-only voice');
  assert.equal(voiceCandidates({ language: 'en', mode: 'final' }, reg, fakeProviders(['windows', 'kokoro']))[0].provider, 'kokoro');
  assert.equal(voiceCandidates({ language: 'en' }, reg, fakeProviders(['kokoro', 'openai']))[0].provider, 'kokoro', 'drafts prefer offline');

  const dir = mkdtempSync(join(tmpdir(), 'voice-fallback-'));
  try {
    const calls = [], write = (jobs) => { for (const j of jobs) writeFileSync(j.out, wav()); };
    const runners = { kokoro: async (jobs) => { calls.push(['kokoro', jobs.length]); throw new Error('sherpa_onnx missing'); }, windows: async (jobs) => { calls.push(['windows', jobs.length]); write(jobs); } };
    const res = await generate([{ id: 'a', text: 'Honey never spoils.', language: 'en', provider: 'kokoro', out: join(dir, 'a.wav') }],
      { reg, providers: fakeProviders(['kokoro', 'windows']), runners, probe: async () => 1.7, lex: { entries: [] } });
    assert.deepEqual(calls, [['kokoro', 1], ['windows', 1]]);
    assert.equal(res[0].provider, 'windows'); assert.equal(res[0].fallbackFrom, 'kokoro-heart-en-us'); assert.match(res[0].notes[0], /kokoro failed \(sherpa_onnx missing\)/);
    const words = JSON.parse(readFileSync(res[0].words, 'utf8'));
    assert.equal(words.words.length, 3); assert.ok(Math.abs(words.words[0].start - 0.3) < 0.02, 'word times start at the real speech');
    await assert.rejects(generate([{ id: 'b', text: 'x', language: 'en', voice: 'kokoro-heart-en-us', out: join(dir, 'b.wav') }],
      { reg, providers: fakeProviders(['kokoro', 'windows']), runners, probe: async () => 1, lex: { entries: [] } }), /no other ready voice/, 'an explicit voice id never changes silently');
    // Review finding: every ready candidate is tried before success is reported, and a line is never reported for a provider that did not run.
    const ran = [], ok = new Set(['elevenlabs']);
    const all = Object.fromEntries(['windows', 'local', 'kokoro', 'openai', 'elevenlabs', 'azure'].map(p => [p, async (jobs) => { ran.push(p); if (!ok.has(p)) throw new Error(`${p} down`); write(jobs); }]));
    writeFileSync(join(dir, 'c.wav'), Buffer.alloc(10));
    const [c] = await generate([{ id: 'c', text: 'مرحبا', language: 'ar', out: join(dir, 'c.wav') }],
      { reg, providers: fakeProviders(['windows', 'local', 'openai', 'azure', 'elevenlabs']), runners: all, probe: async () => 1.7, lex: { entries: [] } });
    assert.equal(c.provider, 'elevenlabs'); assert.equal(ran.at(-1), 'elevenlabs'); assert.equal(ran.length, 5, ran.join(' → ')); assert.equal(c.notes.length, 4);
    ok.clear(); ran.length = 0;
    await assert.rejects(generate([{ id: 'd', text: 'مرحبا', language: 'ar', out: join(dir, 'c.wav') }],
      { reg, providers: fakeProviders(['windows', 'local', 'openai', 'azure', 'elevenlabs']), runners: all, probe: async () => 1.7, lex: { entries: [] } }), /no other ready voice/);
    assert.equal(ran.length, 5, 'all five tried, then a clear failure (the old WAV is never reported)');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const kokoroReady = !!kokoroDir() && spawnSync(PYTHON, ['-c', 'import sherpa_onnx, soundfile'], { encoding: 'utf8' }).status === 0;
test('Kokoro real line (when setup kokoro has run)', { skip: kokoroReady ? false : 'Kokoro not installed (node studio.mjs setup kokoro)', timeout: 180000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kokoro-'));
  try {
    const [r] = await generate([{ id: 'k', text: 'Honey found in ancient tombs was still edible.', language: 'en', provider: 'kokoro', fallback: false, out: join(dir, 'k.wav') }]);
    assert.equal(r.provider, 'kokoro'); assert.ok(r.duration > 1 && r.duration < 8, String(r.duration));
    assert.equal(JSON.parse(readFileSync(r.words, 'utf8')).words.length, 8);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const RHUBARB_SAMPLE = { metadata: { soundFile: 'a.wav', duration: 1.5 }, mouthCues: [
  { start: 0.0, end: 0.07, value: 'X' }, { start: 0.07, end: 0.3, value: 'B' }, { start: 0.3, end: 0.62, value: 'D' }, { start: 0.62, end: 0.7, value: 'A' }, { start: 0.7, end: 1.5, value: 'X' }] };

test('mouth shapes: parse Rhubarb cues, shape at t, smooth poses, film-clock merge', () => {
  const cues = parseCues(RHUBARB_SAMPLE);
  assert.equal(cues.length, 5);
  assert.equal(mouthAt(cues, 0.4), 'D'); assert.equal(mouthAt(cues, 0.62), 'A'); assert.equal(mouthAt(cues, 9), 'X'); assert.equal(mouthAt(cues, -1), 'X');
  const mid = mouthPose(cues, 0.31), settled = mouthPose(cues, 0.5);
  assert.ok(mid.open > SHAPES.B.open && mid.open < SHAPES.D.open, 'crossfades into a new shape');
  assert.equal(settled.open, SHAPES.D.open);
  assert.equal(mouthPose(cues, 0.621).open, 0, 'closed lips (M/B/P) land hard');
  assert.throws(() => parseCues({ mouthCues: [{ start: 0, end: 1, value: 'Q' }] }), /unknown mouth shape/);
  assert.throws(() => parseCues({ mouthCues: [{ start: 1, end: 0.5, value: 'A' }] }), /bad times/);
  assert.throws(() => parseCues({ nope: true }), /mouthCues/);
  assert.equal(parseCues([{ start: 0.5, end: 1, value: 'b' }, { start: 0, end: 0.7, value: 'a' }])[0].end, 0.5, 'sorted, overlaps trimmed, case-insensitive');
  const merged = mergeCues([{ id: 'l2', t: 5, cues: RHUBARB_SAMPLE }, { id: 'l1', t: 1, cues: RHUBARB_SAMPLE }]);
  assert.equal(merged[0].start, 1); assert.equal(merged[0].line, 'l1'); assert.equal(merged.at(-1).end, 6.5); assert.equal(mouthAt(merged, 5.4), 'D');
  assert.match(mouthPath(settled, { size: 60 }), /^M -?[\d.]+ 0 C .* Z$/);
  assert.ok(Math.abs(Object.values(shapeStats(cues)).reduce((a, b) => a + b, 0) - 1) < 0.01);
  const ops = []; const ctx = new Proxy({}, { get: (_, k) => (k in ops ? ops[k] : (...a) => ops.push(k)), set: () => true });
  drawMouth(ctx, settled, { x: 10, y: 10 }); assert.ok(ops.includes('bezierCurveTo') && ops.includes('stroke'));
});

test('lip-sync: recognizer per language, exact Rhubarb command, clear error without the binary', async () => {
  assert.equal(recognizerFor('en'), 'pocketSphinx'); assert.equal(recognizerFor('ar'), 'phonetic');
  const en = rhubarbArgs('a.wav', { out: 'a.json', dialogFile: 'd.txt', lang: 'en' }), ar = rhubarbArgs('a.wav', { out: 'a.json', dialogFile: 'd.txt', lang: 'ar' });
  assert.deepEqual(en.slice(0, 4), ['-f', 'json', '-o', 'a.json']); assert.ok(en.includes('-d')); assert.ok(en.includes('--extendedShapes'));
  assert.ok(!ar.includes('-d'), 'Arabic text is never fed to the English dictionary'); assert.equal(ar[ar.indexOf('-r') + 1], 'phonetic');
  await assert.rejects(lipsync('a.wav', { bin: null }), (e) => e.code === 'NO_RHUBARB' && /setup lipsync/.test(e.message));
  const [d] = plan(loadRegistry().profiles.lipsync, 'windows'); assert.match(d.url, /Windows\.zip$/); assert.match(d.check, /rhubarb\.exe$/);
  assert.match(plan(loadRegistry().profiles.lipsync, 'linux')[0].url, /Linux\.zip$/);
  assert.ok(!existsSync(join(STUDIO, '..', '.git')) || spawnSync('git', ['check-ignore', '-q', join(STUDIO, 'bin', 'rhubarb', 'rhubarb')], { cwd: STUDIO }).status === 0, 'the binary is git-ignored');
});

test('lip-sync real run (when setup lipsync has run)', { skip: findRhubarb() ? false : 'Rhubarb not installed (node studio.mjs setup lipsync)', timeout: 60000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'rhubarb-'));
  try {
    writeFileSync(join(dir, 'a.wav'), wav({ lead: 0.2, tone: 1.2, tail: 0.3 }));
    const r = await lipsync(join(dir, 'a.wav'), { lang: 'ar' });
    assert.equal(r.recognizer, 'phonetic'); assert.ok(r.cues.length >= 1); assert.equal(r.cues.at(-1).end, 1.7, 'cues cover the whole track');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const example = () => JSON.parse(readFileSync(join(STUDIO, 'episodes', 'example-honey', 'script.json'), 'utf8'));

test('episode contract: the example is valid, follows the retention rules and has its research', () => {
  const ep = example();
  assert.deepEqual(E.validateEpisode(ep), []);
  assert.ok(existsSync(join(STUDIO, 'episodes', 'example-honey', ep.research)));
  const r = E.retention(ep);
  assert.deepEqual(r.warnings, []); assert.ok(r.metrics.longestGap <= 4); assert.equal(r.metrics.timing, 'estimated');
  const tl = E.timeline(ep, ep.scenes.map(() => 2));
  assert.equal(tl[3].start, 6); assert.equal(tl[3].voiceStart, 6.4, 'pauseBefore is silence before the first word'); assert.equal(tl.at(-1).end, 14.8);
  const lines = E.toVoiceLines(ep, '/x');
  assert.equal(lines.length, 7); assert.equal(lines[0].language, 'ar'); assert.equal(lines[0].performance.style, 'egyptian-commercial'); assert.equal(lines[0].out, join('/x', 's1.wav'));
});

test('episode contract: broken scripts are refused with a reason each', () => {
  const bad = example();
  bad.schema = 'x'; bad.scenes[0].camera.shot = 'giant'; delete bad.scenes[1].emotion; bad.scenes[2].effects = [{ type: 'sfx', on: 'nowhere' }];
  bad.scenes[3].facts = ['f99']; bad.loops[0].closes = 's1'; bad.facts[0].source = ''; bad.scenes.push({ ...bad.scenes[4] });
  bad.thumbnail.words = 'one two three four'; bad.thumbnail.elements.push({ kind: 'box' }); bad.thumbnail.palette.text = '#111111';
  const e = E.validateEpisode(bad).join('\n');
  for (const re of [/schema must be/, /camera\.shot/, /emotion required/, /not a word in the scene text/, /fact f99/, /must close in a later scene/, /source required/, /duplicate/, /at most 3 words/, /at most 3 visual elements/, /contrast/])
    assert.match(e, re);
  assert.match(E.validateEpisode({ ...example(), format: 'long', promise: '' }).join(' '), /promise/);
  assert.deepEqual(E.validateEpisode(null), ['script.json must be a JSON object']);
});

test('retention rules: greeting, slow hook, missing beats, unbridged loops, dead air, fluff, pauses, pace', () => {
  const ep = example();
  ep.scenes[0].text = 'السلام عليكم يا جماعة النهارده هنتكلم عن العسل وليه هو أكل مميز جدا جدا';
  ep.scenes[4].text = 'بدون مقدمات ' + ep.scenes[4].text; ep.scenes[2].pauseBefore = 0.9;
  ep.loops = [{ id: 'a', question: 'q1', opens: 's2', closes: 's3' }, { id: 'b', question: 'q2', opens: 's5', closes: 's7' }];
  for (const s of ep.scenes) { s.camera = { shot: 'wide', move: 'static' }; s.lighting = { key: 'natural' }; s.effects = []; delete s.interrupt; }
  const rules = E.retention(ep).warnings.map(w => w.rule + ': ' + w.message).join('\n');
  for (const re of [/hook: the first line greets/, /hook: the hook takes/, /loops: loop "a" closes/, /interrupts: .* no visual\/audio change/, /fluff: .*بدون مقدمات/, /pauses: scene s3: dramatic pauses go before surprises only/, /pauses: scene s3: 0\.9 s pause/])
    assert.match(rules, re);
  const fast = E.retention(example(), { durations: example().scenes.map(() => 1) });
  assert.match(fast.warnings.map(w => w.message).join(' '), /words\/s; target 3\.5–4/);
  const long = { ...example(), format: 'long', promise: 'p', scenes: example().scenes.map(s => ({ ...s, beat: s.beat === 'hook' ? 'body' : s.beat })) };
  assert.match(E.retention(long).warnings.map(w => w.message).join(' '), /confirm the title\/thumbnail promise/);
});

test('script.schema.json lists the same vocabulary the validator enforces', () => {
  const s = JSON.parse(readFileSync(join(STUDIO, 'templates', 'script.schema.json'), 'utf8')), sc = s.$defs.scene.properties;
  assert.equal(s.properties.schema.const, E.SCHEMA_ID);
  assert.deepEqual(sc.camera.properties.shot.enum, E.SHOTS); assert.deepEqual(sc.camera.properties.move.enum, E.MOVES); assert.deepEqual(sc.lighting.properties.key.enum, E.LIGHTS);
  assert.deepEqual(sc.effects.items.properties.type.enum, E.EFFECTS); assert.deepEqual(sc.beat.enum, E.BEATS);
  assert.deepEqual(s.$defs.thumbnail.properties.elements.items.properties.kind.enum, E.THUMB_KINDS); assert.equal(s.$defs.thumbnail.properties.elements.maxItems, 3);
});

test('thumbnail: page uses the vendored three, RTL words, output stays in takes/out', () => {
  const html = thumbnailHtml(example().thumbnail, { language: 'ar' });
  assert.match(html, /\/vendor\/node_modules\/three\/build\/three\.module\.js/); assert.match(html, /direction: rtl/); assert.match(html, /Lalezar/);
  assert.match(thumbnailHtml({ words: 'Still <b>', angle: 'low', elements: [{ kind: 'jar' }] }), /Still &lt;b&gt;/, 'words are escaped');
  assert.throws(() => assertThumbOut(join(STUDIO, 'lib', 'x.png')), /studio\/out or studio\/takes/);
  assert.deepEqual(E.validateThumbnailSpec(example().thumbnail), []);
  assert.match(E.validateThumbnailSpec({ words: 'a', angle: 'eye', elements: [{ kind: 'model', src: '../secret.glb' }] }).join(' '), /angle must be.*inside studio/);
});

const canRender = process.env.STUDIO_RENDER_TEST === '1' && existsSync(join(VENDOR, 'three', 'build', 'three.module.js'));
test('thumbnail real render: 1280x720 PNG with measured contrast', { skip: canRender ? false : 'needs STUDIO_RENDER_TEST=1 and setup gpu', timeout: 90000 }, async () => {
  const out = join(STUDIO, 'takes', 'zz-thumbnail-test', 'thumbnail.png');
  try {
    const r = await renderThumbnail(example().thumbnail, { out, language: 'ar' });
    const png = readFileSync(r.file);
    assert.equal(png.readUInt32BE(16), 1280); assert.equal(png.readUInt32BE(20), 720);
    assert.ok(r.metrics.contrast > 0.45, `contrast ${r.metrics.contrast}`); assert.equal(r.metrics.words, 2); assert.deepEqual(r.notes, []);
    // Review finding: a model authored away from its origin is centred on the hero slot like a primitive.
    const tri = new Float32Array([5, 0, 5, 7, 0, 5, 6, 2, 5]), uri = 'data:application/octet-stream;base64,' + Buffer.from(tri.buffer).toString('base64');
    writeFileSync(join(STUDIO, 'takes', 'zz-thumbnail-test', 'offset.gltf'), JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], buffers: [{ byteLength: 36, uri }], bufferViews: [{ buffer: 0, byteLength: 36 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [5, 0, 5], max: [7, 2, 5] }] }));
    const m = await renderThumbnail({ words: 'Off centre', angle: 'hero', elements: [{ kind: 'model', src: 'takes/zz-thumbnail-test/offset.gltf' }] }, { out: join(STUDIO, 'takes', 'zz-thumbnail-test', 'model.png') });
    assert.ok(Math.abs(m.metrics.heroOffset[0]) < 0.05 && Math.abs(m.metrics.heroOffset[1]) < 0.05, `hero offset ${m.metrics.heroOffset}`);
  } finally { rmSync(join(STUDIO, 'takes', 'zz-thumbnail-test'), { recursive: true, force: true }); }
});
