// YouTube pack: everything a finished export needs before upload, measured, never assumed.
//   youtubePack(video, { spec, title, out, fix }) → { checks, kind, chapters, thumbs, files, out }
// Checks: container/codec/colour (YouTube's recommended upload settings), loudness (studio target −14 LUFS, ≤ −1 dBTP;
// YouTube does not publish its normalisation target: this is the common working value), Shorts eligibility (vertical or
// square, ≤ 180 s), chapters (00:00 first, ≥ 3, each ≥ 10 s — YouTube's published chapter rules).
// Writes: REPORT.md, chapters.txt, description.txt (skeleton: the owner's words go in, nothing invented), 3 thumbnail
// candidate frames, and with fix=true a loudness-corrected copy (video stream copied, audio re-mastered).
import { existsSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { probe, loudness } from './measure.mjs';
import { masterAudio, stillAt } from './finish.mjs';
import { run } from './render.mjs';

export const LOUD = Object.freeze({ lufs: -14, tol: 1, tp: -1 });
export const SHORTS_MAX_S = 180;
// Conservative YouTube Shorts text area on 1080×1920 (player UI: channel row and description at the bottom, action
// buttons on the right, search/menu at the top). Third-party measurements disagree; this is the strictest published set.
export const SHORTS_SAFE = Object.freeze([48, 288, 888, 1248]);

const clock = (t) => { const s = Math.floor(t + 1e-6), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`; };
export { clock };

// Kind of upload from the picture: vertical/square ≤ 180 s is a Short, anything else a normal video.
export function kindOf({ width, height, duration }) {
  const shape = width && height ? (height > width ? 'vertical' : height === width ? 'square' : 'landscape') : 'unknown';
  const short = shape !== 'landscape' && shape !== 'unknown' && duration <= SHORTS_MAX_S;
  return { shape, short, why: short ? `${shape}, ${duration.toFixed(1)} s ≤ ${SHORTS_MAX_S} s: uploads as a Short`
    : shape === 'landscape' ? 'landscape: a normal video' : `${shape} but ${duration.toFixed(1)} s > ${SHORTS_MAX_S} s: a normal video, not a Short` };
}

// Chapters from a Studio Engine spec: a scene with "chapter": "title" starts a chapter (times in beats → seconds).
export function chaptersFromSpec(spec) {
  const bpm = +spec?.bpm; if (!(bpm > 0) || !Array.isArray(spec?.scenes)) return [];
  const out = []; let t = 0;
  for (const s of spec.scenes) { if (typeof s.chapter === 'string' && s.chapter.trim()) out.push({ t, title: s.chapter.trim() }); t += (+s.beats || 0) * 60 / bpm; }
  return out;
}
// "0:00 Title" lines (the format YouTube reads from a description).
export function parseChapters(text) {
  return String(text).split(/\r?\n/).map((l) => l.match(/^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+(.+?)\s*$/)).filter(Boolean)
    .map((m) => ({ t: (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3], title: m[4] }));
}
// YouTube's chapter rules; returns the problems (empty = valid).
export function checkChapters(list, duration) {
  if (!list.length) return [];
  const p = [];
  if (list[0].t !== 0) p.push('the first chapter must start at 0:00');
  if (list.length < 3) p.push(`at least 3 chapters are needed (have ${list.length})`);
  list.forEach((c, i) => { const end = list[i + 1]?.t ?? duration; if (end - c.t < 10) p.push(`"${c.title}" lasts ${(end - c.t).toFixed(1)} s (minimum 10 s)`); if (i && c.t <= list[i - 1].t) p.push(`"${c.title}" is not after the chapter before it`); });
  return p;
}

// Upload-format checks from one probe. Each: { id, ok, value, want }.
export function formatChecks(info) {
  return [
    { id: 'video', ok: info.vcodec === 'h264', value: info.vcodec || 'none', want: 'h264' },
    { id: 'pixels', ok: info.pix_fmt === 'yuv420p', value: info.pix_fmt || '?', want: 'yuv420p' },
    { id: 'colour', ok: !info.color || info.color === 'bt709', value: info.color || 'untagged', want: 'bt709 (SDR)' },
    { id: 'audio', ok: info.acodec === 'aac' && [44100, 48000].includes(info.sampleRate), value: info.acodec ? `${info.acodec} ${info.sampleRate} Hz` : 'none', want: 'aac 48000 Hz' },
    { id: 'fps', ok: info.fps >= 24 && info.fps <= 60, value: info.fps, want: '24–60' },
  ];
}
export function loudnessCheck(m) {
  const ok = Number.isFinite(m.I) && Math.abs(m.I - LOUD.lufs) <= LOUD.tol && Number.isFinite(m.TP) && m.TP <= LOUD.tp;
  return { id: 'loudness', ok, value: `${m.I} LUFS, ${m.TP} dBTP`, want: `${LOUD.lufs}±${LOUD.tol} LUFS, ≤ ${LOUD.tp} dBTP` };
}

export function description({ title, chapters, short }) {
  return [title || '<title: the owner\'s words, ≤ 60 characters front-loaded>', '',
    '<one or two lines: what the viewer gets — the owner\'s words only>', '',
    ...(chapters.length ? [...chapters.map((c) => `${clock(c.t)} ${c.title}`), ''] : []),
    ...(short ? [] : ['<links / sources / credits from CREDITS.md>', '']),
    '<3–5 relevant #hashtags>'].join('\n');
}

export async function youtubePack(video, { spec = null, chaptersText = null, title = '', out, fix = false } = {}) {
  if (!existsSync(video)) throw new Error(`no such file: ${video}`);
  const info = await probe(video);
  if (!info.width || !Number.isFinite(info.duration)) throw new Error('not a video with a picture');
  out ||= join(dirname(video), `${basename(video, extname(video))}.youtube`);
  mkdirSync(out, { recursive: true });
  const kind = kindOf(info), checks = formatChecks(info);
  let loud = null;
  if (info.acodec) { loud = await loudness(video); checks.push(loudnessCheck(loud)); }
  checks.push({ id: 'kind', ok: true, value: kind.short ? 'Short' : 'video', want: kind.why });
  const chapters = chaptersText ? parseChapters(chaptersText) : spec ? chaptersFromSpec(spec) : [];
  const chProblems = kind.short ? [] : checkChapters(chapters, info.duration);
  if (chapters.length && !kind.short) checks.push({ id: 'chapters', ok: !chProblems.length, value: `${chapters.length} chapters`, want: chProblems.join('; ') || 'valid' });
  const files = [];
  // thumbnail candidates: a Short's cover is picked in the app; a video's thumbnail is designed (thumbnail-poster skill)
  const thumbs = [];
  for (const f of [0.3, 0.6, 0.9]) { const p = join(out, `frame-${Math.round(f * 100)}.jpg`); await stillAt(video, info.duration * f, p); thumbs.push(p); }
  if (fix && loud && !checks.find((c) => c.id === 'loudness').ok) {
    const wav = join(out, 'audio-master.wav'), fixed = join(out, `${basename(video, extname(video))}-youtube.mp4`);
    const m = await masterAudio(video, wav, { lufs: LOUD.lufs, tp: LOUD.tp - 0.5 });
    await run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', fixed]);
    rmSync(wav, { force: true }); files.push(fixed); checks.push({ id: 'fixed', ok: true, value: `${m.I} LUFS, ${m.TP} dBTP`, want: `new file ${basename(fixed)}` });
  }
  const srt = video.replace(/\.[^.]+$/, '.srt'); if (existsSync(srt)) { copyFileSync(srt, join(out, 'captions.srt')); files.push(join(out, 'captions.srt')); }
  writeFileSync(join(out, 'chapters.txt'), chapters.map((c) => `${clock(c.t)} ${c.title}`).join('\n') + (chapters.length ? '\n' : ''));
  writeFileSync(join(out, 'description.txt'), description({ title, chapters: chProblems.length ? [] : chapters, short: kind.short }) + '\n');
  const report = [`# YouTube pack — ${basename(video)}`, '', `${info.width}×${info.height}, ${info.fps} fps, ${info.duration.toFixed(1)} s, ${info.sizeMB} MB. ${kind.why}.`, '',
    '| check | ok | value | want |', '|---|---|---|---|', ...checks.map((c) => `| ${c.id} | ${c.ok ? 'yes' : 'NO'} | ${c.value} | ${c.want} |`), '',
    kind.short ? `Shorts: keep text inside x ${SHORTS_SAFE[0]}–${SHORTS_SAFE[2]}, y ${SHORTS_SAFE[1]}–${SHORTS_SAFE[3]} (Studio Engine format \`shorts\`); check one frame in the real app before posting.` : 'Thumbnail: design it (skill thumbnail-poster); the frames here are only candidates.',
    '', 'Not checked here: the upload itself, the real app overlay, how YouTube re-encodes. Loudness −14 LUFS is the studio target, not a published YouTube figure.'].join('\n');
  writeFileSync(join(out, 'REPORT.md'), report + '\n');
  return { info, kind, checks, chapters, chapterProblems: chProblems, thumbs, files: [...files, join(out, 'REPORT.md'), join(out, 'chapters.txt'), join(out, 'description.txt')], out };
}
