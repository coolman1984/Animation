// Upload a finished video to the owner's YouTube channel (YouTube Data API v3), PRIVATE by default.
//   node studio.mjs youtube login                       one-time: Google sign-in in the browser, refresh token saved on THIS machine
//   node studio.mjs youtube upload <video> --title=… [--description=file.txt | the pack's description.txt] [--privacy=private|unlisted|public]
//        [--publish-at=2026-12-24T18:00:00Z] [--tags=a,b] [--lang=ar] [--category=1] [--thumbnail=img] [--captions=file.srt]
//        [--kids] [--synthetic] [--dry-run]
// Credentials: an OAuth "Desktop app" client from the owner's Google Cloud project (YouTube Data API v3 enabled), its JSON at
// STUDIO_YT_CLIENT or ~/.config/animation-studio/youtube-client.json; the token goes to ~/.config/animation-studio/youtube-token.json.
// Neither file is ever in the repo. No dependencies: Node fetch, PKCE loopback sign-in, resumable upload in 8 MiB chunks.
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, openSync, readSync, closeSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';

export const CONFIG = process.env.STUDIO_YT_CONFIG || join(homedir(), '.config', 'animation-studio');
export const SCOPES = ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.force-ssl'];
const AUTH = 'https://accounts.google.com/o/oauth2/v2/auth', TOKEN = 'https://oauth2.googleapis.com/token';
const API = 'https://www.googleapis.com/upload/youtube/v3';
export const CHUNK = 8 * 1024 * 1024; // a multiple of 256 KiB, as resumable uploads require

const clientPath = () => process.env.STUDIO_YT_CLIENT || join(CONFIG, 'youtube-client.json');
const tokenPath = () => join(CONFIG, 'youtube-token.json');
export function loadClient(path = clientPath()) {
  if (!existsSync(path)) throw new Error(`no OAuth client file at ${path}. Create a "Desktop app" OAuth client in Google Cloud (YouTube Data API v3 enabled), download its JSON there, or set STUDIO_YT_CLIENT (studio/YOUTUBE.md §6).`);
  const j = JSON.parse(readFileSync(path, 'utf8')), c = j.installed || j.web || j;
  if (!c.client_id || !c.client_secret) throw new Error(`${path} has no client_id/client_secret`);
  return { id: c.client_id, secret: c.client_secret };
}

// PKCE (RFC 7636) and the consent URL.
export function pkce() { const verifier = randomBytes(48).toString('base64url'); return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url') }; }
export function authUrl({ clientId, redirect, challenge, state }) {
  const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirect, response_type: 'code', scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent',
    code_challenge: challenge, code_challenge_method: 'S256', state });
  return `${AUTH}?${q}`;
}

export async function login({ open = null, log = console.log } = {}) {
  const client = loadClient(), { verifier, challenge } = pkce(), state = randomBytes(12).toString('hex');
  let redirect = '';
  const code = await new Promise((resolve, reject) => {
    const srv = createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      if (u.pathname !== '/') { res.writeHead(404).end(); return; }
      const ok = u.searchParams.get('state') === state && u.searchParams.get('code');
      res.writeHead(ok ? 200 : 400, { 'content-type': 'text/plain; charset=utf-8' }).end(ok ? 'Signed in. You can close this tab.' : 'Sign-in failed.');
      srv.close(); ok ? resolve(ok) : reject(new Error(u.searchParams.get('error') || 'sign-in failed (state mismatch or no code)'));
    });
    srv.listen(0, '127.0.0.1', () => {
      redirect = `http://127.0.0.1:${srv.address().port}`;
      const url = authUrl({ clientId: client.id, redirect, challenge, state });
      log(`Open this link and sign in with the channel's Google account:\n${url}`); open?.(url);
    });
    setTimeout(() => { srv.close(); reject(new Error('sign-in timed out after 5 minutes')); }, 300000).unref();
  });
  const t = await post(TOKEN, { code, client_id: client.id, client_secret: client.secret, redirect_uri: redirect, grant_type: 'authorization_code', code_verifier: verifier });
  if (!t.refresh_token) throw new Error('Google returned no refresh token; remove the app from your Google account permissions and sign in again');
  mkdirSync(CONFIG, { recursive: true });
  writeFileSync(tokenPath(), JSON.stringify({ refresh_token: t.refresh_token, scope: t.scope, saved: new Date().toISOString() }, null, 2) + '\n', { mode: 0o600 });
  return tokenPath();
}

async function post(url, form) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${url}: ${r.status} ${j.error_description || j.error || ''}`.trim());
  return j;
}
export async function accessToken() {
  if (!existsSync(tokenPath())) throw new Error('not signed in: run node studio.mjs youtube login (once, on this machine)');
  const client = loadClient(), { refresh_token } = JSON.parse(readFileSync(tokenPath(), 'utf8'));
  return (await post(TOKEN, { client_id: client.id, client_secret: client.secret, refresh_token, grant_type: 'refresh_token' })).access_token;
}

// The request body YouTube receives, with the limits YouTube enforces checked here first.
export function videoResource({ title, description = '', tags = [], category = '1', lang = 'ar', privacy = 'private', publishAt, kids = false, synthetic = false }) {
  const problems = [];
  title = String(title || '').trim();
  if (!title) problems.push('a title is required (--title=…)');
  if ([...title].length > 100) problems.push(`title is ${[...title].length} characters (YouTube allows 100)`);
  if (/[<>]/.test(title) || /[<>]/.test(description)) problems.push('title/description contain "<" or ">": YouTube refuses them, and a <placeholder> from description.txt was not filled in');
  if (Buffer.byteLength(description) > 5000) problems.push(`description is ${Buffer.byteLength(description)} bytes (YouTube allows 5000)`);
  const tagChars = tags.reduce((n, t) => n + t.length + (t.includes(' ') ? 2 : 0), 0) + Math.max(0, tags.length - 1);
  if (tagChars > 500) problems.push(`tags take ${tagChars} characters (YouTube allows 500)`);
  if (!['private', 'unlisted', 'public'].includes(privacy)) problems.push('privacy must be private, unlisted or public');
  if (publishAt) { if (Number.isNaN(Date.parse(publishAt)) || Date.parse(publishAt) <= Date.now()) problems.push('--publish-at must be a future ISO time'); if (privacy !== 'private') problems.push('a scheduled video must be uploaded as private'); }
  if (problems.length) throw new Error(problems.join('; '));
  return { snippet: { title, description, tags, categoryId: String(category), defaultLanguage: lang, defaultAudioLanguage: lang },
    status: { privacyStatus: privacy, ...(publishAt ? { publishAt: new Date(publishAt).toISOString() } : {}), selfDeclaredMadeForKids: !!kids, containsSyntheticMedia: !!synthetic } };
}

// Byte ranges for a resumable upload.
function slice(path, a, b) { const fd = openSync(path, 'r'), buf = Buffer.alloc(b - a + 1); readSync(fd, buf, 0, buf.length, a); closeSync(fd); return buf; }

export async function uploadVideo(path, resource, { token, log = console.log } = {}) {
  const size = statSync(path).size;
  const start = await fetch(`${API}/videos?uploadType=resumable&part=snippet,status`, { method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': 'video/*', 'x-upload-content-length': String(size) },
    body: JSON.stringify(resource) });
  if (!start.ok) throw new Error(`upload refused: ${start.status} ${await start.text()}`);
  const session = start.headers.get('location');
  const put = (headers, body) => fetch(session, { method: 'PUT', headers: { authorization: `Bearer ${token}`, ...headers }, body }).catch(() => null);
  const next = (r, fallback) => (r?.headers.get('range') ? +r.headers.get('range').split('-')[1] + 1 : fallback);
  let from = 0, tries = 0;
  while (tries <= 8) {
    const b = Math.min(size, from + CHUNK) - 1, r = await put({ 'content-range': `bytes ${from}-${b}/${size}` }, slice(path, from, b));
    if (r && (r.status === 200 || r.status === 201)) return r.json();
    if (r && r.status === 308) { from = next(r, 0); log(`  ${Math.round(from / size * 100)} %`); continue; }
    if (r && r.status < 500 && r.status !== 429) throw new Error(`upload failed: ${r.status} ${await r.text()}`);
    tries++; await new Promise((ok) => setTimeout(ok, 1000 * 2 ** tries));   // network error, 5xx or 429: ask where to resume
    const q = await put({ 'content-range': `bytes */${size}` });
    if (q && (q.status === 200 || q.status === 201)) return q.json();
    if (q?.status === 308) from = next(q, 0);
  }
  throw new Error('upload did not finish after 8 retries');
}

export async function setThumbnail(videoId, image, { token }) {
  if (statSync(image).size > 2 * 1024 * 1024) throw new Error('thumbnail must be ≤ 2 MB');
  const type = /\.png$/i.test(image) ? 'image/png' : 'image/jpeg';
  const r = await fetch(`${API}/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': type }, body: readFileSync(image) });
  if (!r.ok) throw new Error(`thumbnail refused: ${r.status} ${await r.text()} (custom thumbnails need a verified channel)`);
}

// multipart/related body for captions.insert: JSON metadata + the caption file.
export function captionBody(videoId, lang, name, file) {
  const b = `studio${randomBytes(8).toString('hex')}`;
  const meta = JSON.stringify({ snippet: { videoId, language: lang, name, isDraft: false } });
  const body = Buffer.concat([Buffer.from(`--${b}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\ncontent-type: application/octet-stream\r\n\r\n`), readFileSync(file), Buffer.from(`\r\n--${b}--\r\n`)]);
  return { body, type: `multipart/related; boundary=${b}` };
}
export async function addCaptions(videoId, file, { lang, token }) {
  const { body, type } = captionBody(videoId, lang, basename(file, extname(file)), file);
  const r = await fetch(`${API}/captions?part=snippet&uploadType=multipart`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': type }, body });
  if (!r.ok) throw new Error(`captions refused: ${r.status} ${await r.text()}`);
}

// Everything one upload needs, from flags; the pack (node studio.mjs youtube <video>) supplies description/captions when present.
export function plan(video, opt = {}) {
  if (!existsSync(video)) throw new Error(`no such file: ${video}`);
  const pack = opt.pack || join(dirname(video), `${basename(video, extname(video))}.youtube`);
  const descFile = typeof opt.description === 'string' ? opt.description : existsSync(join(pack, 'description.txt')) ? join(pack, 'description.txt') : null;
  const captions = typeof opt.captions === 'string' ? opt.captions : existsSync(join(pack, 'captions.srt')) ? join(pack, 'captions.srt') : null;
  const resource = videoResource({ title: opt.title, description: descFile ? readFileSync(descFile, 'utf8').trim() : '', tags: opt.tags ? String(opt.tags).split(',').map((t) => t.trim()).filter(Boolean) : [],
    category: opt.category || '1', lang: opt.lang || 'ar', privacy: opt.privacy || 'private', publishAt: opt['publish-at'], kids: !!opt.kids, synthetic: !!opt.synthetic });
  for (const f of [opt.thumbnail, captions]) if (f && !existsSync(f)) throw new Error(`no such file: ${f}`);
  return { video, resource, thumbnail: typeof opt.thumbnail === 'string' ? opt.thumbnail : null, captions, descFile };
}

export async function upload(video, opt = {}, { log = console.log } = {}) {
  const p = plan(video, opt);
  if (opt['dry-run']) return { dryRun: true, ...p };
  const token = await accessToken();
  log(`uploading ${basename(video)} as ${p.resource.status.privacyStatus}…`);
  const v = await uploadVideo(video, p.resource, { token, log });
  const done = { id: v.id, url: `https://youtu.be/${v.id}`, privacy: v.status?.privacyStatus, notes: [] };
  if (p.thumbnail) await setThumbnail(v.id, p.thumbnail, { token }).catch((e) => done.notes.push(e.message));
  if (p.captions) await addCaptions(v.id, p.captions, { lang: p.resource.snippet.defaultLanguage, token }).catch((e) => done.notes.push(e.message));
  return done;
}
