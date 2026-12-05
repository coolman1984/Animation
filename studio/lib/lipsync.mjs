// Lip-sync: Rhubarb Lip Sync (MIT, DanielSWolf/rhubarb-lip-sync v1.14.0) turns a voice track into mouth-shape cues.
// `node studio.mjs setup lipsync` downloads the release for this OS into studio/bin/rhubarb (git-ignored); STUDIO_RHUBARB
// or a `rhubarb` on PATH also works. Output is Rhubarb's JSON ({ metadata, mouthCues: [{ start, end, value }] }),
// read by lib/mouth.js (parseCues, mouthAt, mouthPose, drawMouth, mouthPath) inside film.js.
//
//   lipsync(wav, { dialog, lang, out })   → { file, cues, recognizer }   one line or a whole voice track
//   lipsyncScript(manifest, { dir })      → film-time lipsync.json from a voice manifest (one Rhubarb run per line)
//   rhubarbArgs(...)                      → the exact command line (pure; tested)
//
// Recognizer: English uses PocketSphinx (word-aware, best with --dialog text). Every other language, Arabic included,
// uses the language-independent phonetic recognizer: Rhubarb has no Arabic dictionary, so feeding it Arabic text is wrong.
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { STUDIO } from './capabilities.mjs';
import { WINDOWS, onPath } from './platform.mjs';
import { run } from './render.mjs';
import { parseCues, mergeCues, shapeStats } from './mouth.js';

export const RHUBARB_VERSION = '1.14.0';
export const RHUBARB_DIR = join(STUDIO, 'bin', 'rhubarb');

export function findRhubarb(env = process.env) {
  if (env.STUDIO_RHUBARB && existsSync(env.STUDIO_RHUBARB)) return env.STUDIO_RHUBARB;
  const local = join(RHUBARB_DIR, WINDOWS ? 'rhubarb.exe' : 'rhubarb');
  if (existsSync(local)) return local;
  return onPath('rhubarb') || null;
}

export function recognizerFor(lang) { return !lang || /^en/i.test(lang) ? 'pocketSphinx' : 'phonetic'; }

export function rhubarbArgs(wav, { out, dialogFile, lang, extended = 'GHX', threads } = {}) {
  const recognizer = recognizerFor(lang);
  return ['-f', 'json', '-o', out, '-r', recognizer, '--extendedShapes', extended, '-q', ...(threads ? ['--threads', String(threads)] : []),
    ...(dialogFile && recognizer === 'pocketSphinx' ? ['-d', dialogFile] : []), wav];
}

export async function lipsync(wav, { dialog, lang = 'en', out, bin = findRhubarb() } = {}) {
  if (!bin) throw Object.assign(new Error('Rhubarb Lip Sync is not installed: run `node studio.mjs setup lipsync` (MIT, ~85 MB download, nothing committed)'), { code: 'NO_RHUBARB' });
  if (!existsSync(wav)) throw new Error(`no such audio file: ${wav}`);
  out = resolve(out || wav.replace(/\.[^.\\/]+$/, '') + '.lipsync.json'); mkdirSync(dirname(out), { recursive: true });
  let dialogFile = null;
  if (dialog && recognizerFor(lang) === 'pocketSphinx') { dialogFile = join(tmpdir(), `studio-dialog-${process.pid}-${Date.now()}.txt`); writeFileSync(dialogFile, dialog, 'utf8'); }
  try { await run(bin, rhubarbArgs(resolve(wav), { out, dialogFile, lang })); } finally { if (dialogFile) rmSync(dialogFile, { force: true }); }
  const cues = parseCues(JSON.parse(readFileSync(out, 'utf8')));
  return { file: out, cues, recognizer: recognizerFor(lang), stats: shapeStats(cues) };
}

// One Rhubarb run per voice line (each line knows its language and text), merged onto the film clock.
export async function lipsyncScript(manifest, { dir, bin = findRhubarb() } = {}) {
  dir = dir || dirname(manifest.lines[0]?.file || join(STUDIO, 'takes'));
  const lines = [];
  for (const l of manifest.lines) {
    const lang = l.language || (/[\u0600-\u06FF]/.test(l.text || '') ? 'ar' : 'en');
    const r = await lipsync(l.file, { dialog: l.text, lang, bin });
    lines.push({ id: l.id, t: l.t, cues: r.cues });
  }
  const cues = mergeCues(lines), file = join(dir, 'lipsync.json');
  writeFileSync(file, JSON.stringify({ metadata: { generator: `Rhubarb Lip Sync ${RHUBARB_VERSION} (MIT)`, film: manifest.film, clock: 'film seconds' }, mouthCues: cues }, null, 2));
  return { file, cues, stats: shapeStats(cues) };
}
