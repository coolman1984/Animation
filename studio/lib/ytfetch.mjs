// Fetch a public video for STUDY (reference forensics), never for republishing.
//   fetchReference(url, { out, maxSeconds, height, run }) → { file, info, out }
// yt-dlp (Unlicense) does the download: `node studio.mjs setup youtube` installs it. No cookies, no logins, no DRM, no private
// or members-only videos, no live streams. Files land in studio/takes/fetch/<id>/ (git-ignored) with source.json beside them:
// URL, title, channel, licence as YouTube states it, and the rule that applies. Then: node reference.mjs analyze <file>.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PYTHON } from './platform.mjs';

export const LIMITS = Object.freeze({ maxSeconds: 300, height: 720 });
const STUDIO = join(import.meta.dirname, '..');

// The yt-dlp launcher: STUDIO_YTDLP, the yt-dlp binary on PATH, else `python -m yt_dlp`.
export function ytdlp(env = process.env, which = (cmd) => spawnSync(cmd, ['--version'], { encoding: 'utf8' }).status === 0) {
  if (env.STUDIO_YTDLP) return [env.STUDIO_YTDLP];
  if (which('yt-dlp')) return ['yt-dlp'];
  return [PYTHON, '-m', 'yt_dlp'];
}

export function checkUrl(url) {
  let u; try { u = new URL(url); } catch { throw new Error(`not a URL: ${url}`); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('only http(s) links');
  return u.href;
}

// What a study copy may be used for, from the licence YouTube reports.
export function usageRule(info) {
  const lic = String(info.license || '');
  if (/creative commons/i.test(lic)) return { licence: lic, rule: 'Creative Commons (CC BY on YouTube): reuse allowed WITH attribution to the channel; record it in CREDITS.md.' };
  return { licence: lic || 'Standard YouTube Licence', rule: 'Study only: measure timing, motion, structure. Never put its frames, sound or words in our films, repos or posts.' };
}

export function refuse(info, { maxSeconds = LIMITS.maxSeconds } = {}) {
  if (info.is_live || info.live_status === 'is_live' || info.live_status === 'is_upcoming') return 'live or upcoming streams are not fetched';
  if (info.availability && !['public', 'unlisted'].includes(info.availability)) return `the video is ${info.availability}: only public or unlisted videos are fetched`;
  if (Number.isFinite(info.duration) && info.duration > maxSeconds) return `the video is ${Math.round(info.duration)} s; the study limit is ${maxSeconds} s (raise with --max-seconds=N for a justified reason)`;
  return null;
}

export function fetchReference(url, { out, maxSeconds = LIMITS.maxSeconds, height = LIMITS.height, run = spawnSync, env = process.env } = {}) {
  const href = checkUrl(url), cmd = ytdlp(env);
  const meta = run(cmd[0], [...cmd.slice(1), '--dump-json', '--no-playlist', '--no-warnings', href], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (meta.status !== 0) {
    const err = String(meta.stderr || meta.error?.message || '');
    if (/agent proxy|Tunnel connection failed|ProxyError/i.test(err)) throw new Error('this machine\'s network blocks the site; run the same command on a PC that can open it');
    if (meta.error?.code === 'ENOENT' || /No module named yt_dlp/.test(err)) throw new Error('yt-dlp is not installed: node studio.mjs setup youtube');
    throw new Error(`yt-dlp could not read the link: ${err.trim().split('\n').pop().slice(0, 300)}`);
  }
  const info = JSON.parse(meta.stdout);
  const why = refuse(info, { maxSeconds }); if (why) throw new Error(why);
  const id = String(info.id || 'video').replace(/[^\w-]/g, '_');
  out ||= join(STUDIO, 'takes', 'fetch', id); mkdirSync(out, { recursive: true });
  const dl = run(cmd[0], [...cmd.slice(1), '--no-playlist', '--no-warnings', '--no-part', '-f', `bv*[height<=${height}]+ba/b[height<=${height}]/b`,
    '--merge-output-format', 'mp4', '-o', join(out, `${id}.%(ext)s`), href], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (dl.status !== 0) throw new Error(`download failed: ${String(dl.stderr || '').trim().split('\n').pop()}`);
  const file = readdirSync(out).filter((f) => f.startsWith(id) && /\.(mp4|webm|mkv)$/.test(f)).map((f) => join(out, f))[0];
  if (!file || !existsSync(file)) throw new Error('download finished but no video file was found');
  const use = usageRule(info);
  const source = { url: href, id, title: info.title, channel: info.channel || info.uploader, channelUrl: info.channel_url, uploaded: info.upload_date,
    duration: info.duration, licence: use.licence, rule: use.rule, fetched: new Date().toISOString(), file };
  writeFileSync(join(out, 'source.json'), JSON.stringify(source, null, 2) + '\n');
  return { file, info: source, out };
}
