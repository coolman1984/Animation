// Local sound library (lib/sfxlib.mjs): search ranking and the credit record, on a fake two-sound index (no download, no audio decode).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { searchLocal, takeLocal, PACK, LICENSE } from '../lib/sfxlib.mjs';

const index = [
  { id: 'WHSH_WhooshMedium_OS_01', summary: 'Use for: a medium whoosh: a camera transition.', keywords: ['air', 'swing'], ucs: { category: 'WHOOSHES' }, classification: { loop: false },
    takes: [{ file: 'WHSH_WhooshMedium_OS_01.wav', duration_s: 0.23 }, { file: 'WHSH_WhooshMedium_OS_02.wav', duration_s: 0.25 }], provenance: { source: 'https://example.org/pack' } },
  { id: 'RAIN_CityRain_LOOP_01', summary: 'Use for: rain falling on a city.', keywords: ['wet', 'whoosh'], ucs: { category: 'RAIN' }, classification: { loop: true },
    takes: [{ file: 'RAIN_CityRain_LOOP_01.wav', duration_s: 45 }], provenance: { source: 'https://example.org/pack' } },
];

test('searchLocal: every word must match; id/summary hits outrank keyword-only hits; loop filter; .wav takes map to .ogg', () => {
  const h = searchLocal('whoosh', { index });
  assert.deepEqual(h.map(x => x.id), ['WHSH_WhooshMedium_OS_01', 'RAIN_CityRain_LOOP_01']);
  assert.equal(h[0].takes[0].file, 'WHSH_WhooshMedium_OS_01.ogg');
  assert.equal(h[0].summary, 'a medium whoosh: a camera transition.');
  assert.deepEqual(searchLocal('whoosh', { index, loop: true }).map(x => x.id), ['RAIN_CityRain_LOOP_01']);
  assert.equal(searchLocal('whoosh city', { index }).length, 1);
  assert.equal(searchLocal('thunder', { index }).length, 0);
});

test('takeLocal: copies the chosen take into <film>/assets/sfx and writes the CC BY credit once', () => {
  const studio = mkdtempSync(join(tmpdir(), 'sfxlib-')), root = join(studio, 'lib-root');
  mkdirSync(join(studio, 'demo'), { recursive: true }); mkdirSync(join(root, PACK, 'ogg'), { recursive: true });
  writeFileSync(join(root, PACK, 'ogg', 'WHSH_WhooshMedium_OS_02.ogg'), 'x');
  const hit = searchLocal('whoosh', { index })[0];
  takeLocal(hit, 'demo', { take: 2, root, studio }); const r = takeLocal(hit, 'demo', { take: 2, root, studio });
  const creds = JSON.parse(readFileSync(join(r.dir, 'CREDITS.json'), 'utf8'));
  assert.equal(creds.length, 1); assert.equal(creds[0].license, LICENSE); assert.match(creds[0].attribution, /Oculus VR, LLC/);
  assert.match(readFileSync(join(r.dir, 'CREDITS.md'), 'utf8'), /WHSH_WhooshMedium_OS_02\.ogg/);
  assert.throws(() => takeLocal(hit, 'demo', { take: 3, root, studio }), /no take 3/);
  rmSync(studio, { recursive: true, force: true });
});
