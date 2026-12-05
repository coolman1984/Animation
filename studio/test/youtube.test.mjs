// YouTube pack (lib/youtube.mjs) and the Studio Engine `shorts` format.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { kindOf, chaptersFromSpec, parseChapters, checkChapters, formatChecks, loudnessCheck, clock, youtubePack, SHORTS_SAFE } from '../lib/youtube.mjs';
import { forFormat } from '../studio-engine/lib/spec.mjs';

const brand = JSON.parse(readFileSync(new URL('../studio-engine/brand/brand.json', import.meta.url), 'utf8'));

test('Shorts: vertical or square up to 180 s; landscape never', () => {
  assert.equal(kindOf({ width: 1080, height: 1920, duration: 59 }).short, true);
  assert.equal(kindOf({ width: 1080, height: 1080, duration: 180 }).short, true);
  assert.equal(kindOf({ width: 1080, height: 1920, duration: 181 }).short, false);
  assert.equal(kindOf({ width: 1920, height: 1080, duration: 20 }).short, false);
});

test('chapters: from spec beats, parsed from text, checked against YouTube rules', () => {
  const spec = { bpm: 120, scenes: [{ beats: 24, chapter: 'Intro' }, { beats: 8 }, { beats: 24, chapter: 'How' }, { beats: 30, chapter: 'Result' }] };
  assert.deepEqual(chaptersFromSpec(spec), [{ t: 0, title: 'Intro' }, { t: 16, title: 'How' }, { t: 28, title: 'Result' }]);
  assert.deepEqual(checkChapters(chaptersFromSpec(spec), 43), []);
  assert.deepEqual(parseChapters('0:00 Start\nnot a line\n1:05 Middle\n1:02:03 End'), [{ t: 0, title: 'Start' }, { t: 65, title: 'Middle' }, { t: 3723, title: 'End' }]);
  const bad = checkChapters([{ t: 5, title: 'A' }, { t: 9, title: 'B' }], 30);
  assert.ok(bad.some((p) => /0:00/.test(p)) && bad.some((p) => /at least 3/.test(p)) && bad.some((p) => /minimum 10/.test(p)));
  assert.equal(clock(65), '1:05'); assert.equal(clock(3723), '1:02:03');
});

test('format and loudness checks', () => {
  const ok = formatChecks({ vcodec: 'h264', pix_fmt: 'yuv420p', color: 'bt709', acodec: 'aac', sampleRate: 48000, fps: 30 });
  assert.ok(ok.every((c) => c.ok));
  assert.equal(formatChecks({ vcodec: 'hevc', pix_fmt: 'yuv444p', acodec: 'opus', sampleRate: 48000, fps: 30 }).filter((c) => !c.ok).length, 3);
  assert.equal(loudnessCheck({ I: -14.4, TP: -1.6 }).ok, true);
  assert.equal(loudnessCheck({ I: -9, TP: -0.2 }).ok, false);
});

test('engine: shorts format exists, keeps text clear of the right-side buttons, inherits reel overrides', () => {
  const f = brand.export.formats.shorts;
  assert.deepEqual([f.w, f.h], [1080, 1920]); assert.deepEqual(f.safe, [...SHORTS_SAFE]);
  assert.ok(f.safe[2] < brand.export.formats.reel.safe[2]);
  const spec = { scenes: [{ id: 'a', reel: { bg: 'ink' }, shorts: { hold: true }, elements: [{ type: 'words', only: 'reel' }, { type: 'words', only: 'youtube' }, { type: 'words' }] }] };
  const s = forFormat(spec, 'shorts').scenes[0];
  assert.equal(s.bg, 'ink'); assert.equal(s.hold, true); assert.equal(s.elements.length, 2);
  assert.equal(forFormat(spec, 'reel').scenes[0].hold, undefined);
});

test('pack on a real 2 s vertical clip: Short, files written, --fix brings loudness to target', { skip: spawnSync('ffmpeg', ['-version']).status !== 0 && 'no ffmpeg' }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'yt-')), clip = join(dir, 'clip.mp4');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=270x480:r=30:d=2', '-f', 'lavfi', '-i', 'sine=f=440:d=2:sample_rate=48000',
    '-af', 'volume=-30dB', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', clip]);
  assert.equal(r.status, 0, String(r.stderr));
  const p = await youtubePack(clip, { title: 'Test', fix: true });
  assert.equal(p.kind.short, true);
  assert.equal(p.checks.find((c) => c.id === 'loudness').ok, false);
  assert.ok(p.checks.find((c) => c.id === 'fixed'));
  for (const f of [...p.files, ...p.thumbs]) assert.ok(existsSync(f), f);
  assert.match(readFileSync(join(p.out, 'description.txt'), 'utf8'), /^Test/);
});
