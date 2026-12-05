// Local licensed sound library (owner's guide §3: "a free SFX library we own"). Openverse stays first (AGENTS.md); this is the
// fallback when Openverse/Freesound are unreachable or have nothing that fits — and it works offline once installed.
// Collection: "Oculus Audio Pack 01" (Meta-open-sound repo, corpora/oculus-audio-pack): 289 sounds / 508 OGG takes — whooshes, UI pops,
// stings, ambiences (rain, wind, rooms, machines), impacts, foley. CC BY 4.0: commercial use allowed, credit required (added automatically).
//   installSfxLib()                 → git sparse clone into studio/models/sfxlib/meta-open-sound (git-ignored, ~45 MB)
//   searchLocal(q, {n, loop})       → ranked sounds from the index (summary + keywords + id), each with its takes
//   takeLocal(hit, film, {take})    → copies the OGG take into <film>/assets/sfx/ and appends CREDITS.json / CREDITS.md
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { filmDir } from './openverse.mjs';

const STUDIO = join(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = 'https://github.com/facebookincubator/Meta-open-sound';
export const PACK = 'corpora/oculus-audio-pack';
export const ROOT = join(STUDIO, 'models', 'sfxlib', 'meta-open-sound');
export const LICENSE = 'CC BY 4.0', LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
export const ATTRIBUTION = '"Oculus Audio Pack 01" by Oculus VR, LLC (https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/), licensed under CC BY 4.0. Files renamed to the UCS naming convention; OGG previews transcoded from the original WAVs.';
export const installed = (root = ROOT) => existsSync(join(root, PACK, 'index'));

export function installSfxLib(root = ROOT, log = console.log) {
  const git = (args, cwd) => { log('> git ' + args.join(' ')); const r = spawnSync('git', args, { cwd, stdio: 'inherit', env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1' } }); if (r.status !== 0) throw new Error(`git ${args[0]} failed (${r.status})`); };
  if (!existsSync(join(root, '.git'))) { mkdirSync(dirname(root), { recursive: true }); git(['clone', '--depth', '1', '--filter=blob:none', '--sparse', REPO, root]); }
  git(['sparse-checkout', 'set', PACK], root);
  if (!installed(root)) throw new Error(`install finished but ${PACK}/index is missing`);
  return { root, sounds: loadIndex(root).length };
}

export function loadIndex(root = ROOT) {
  const dir = join(root, PACK, 'index');
  if (!existsSync(dir)) throw new Error('local sound library not installed: node studio.mjs setup sfxlib');
  return readdirSync(dir).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(readFileSync(join(dir, f), 'utf8')).sounds || []);
}

/** Every query word must appear somewhere (id, summary, keywords, category); summary/id hits rank above keyword-only hits. */
export function searchLocal(q, { n = 8, loop, index } = {}) {
  const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const all = index || loadIndex();
  const scored = all.map(s => {
    const id = s.id.toLowerCase(), sum = String(s.summary || '').toLowerCase(), kw = (s.keywords || []).join(' ').toLowerCase(), cat = `${s.ucs?.category || ''} ${s.ucs?.subcategory || ''}`.toLowerCase();
    let score = 0;
    for (const w of words) { const hit = (id.includes(w) ? 3 : 0) + (sum.includes(w) ? 3 : 0) + (cat.includes(w) ? 2 : 0) + (kw.includes(w) ? 1 : 0); if (!hit) return null; score += hit; }
    return { s, score };
  }).filter(Boolean).filter(x => loop === undefined || !!x.s.classification?.loop === loop);
  return scored.sort((a, b) => b.score - a.score || a.s.id.localeCompare(b.s.id)).slice(0, n).map(x => ({
    id: x.s.id, summary: String(x.s.summary || '').replace(/^Use for:\s*/i, ''), category: x.s.ucs?.category, loop: !!x.s.classification?.loop,
    takes: (x.s.takes || []).map(t => ({ file: t.file.replace(/\.wav$/i, '.ogg'), duration: t.duration_s, channels: t.channels })), source: x.s.provenance?.source }));
}

export function takeLocal(hit, film, { take = 1, root = ROOT, studio = STUDIO } = {}) {
  const t = hit.takes[take - 1]; if (!t) throw new Error(`${hit.id} has ${hit.takes.length} take(s); no take ${take}`);
  const src = join(root, PACK, 'ogg', t.file); if (!existsSync(src)) throw new Error(`missing ${src} (run: node studio.mjs setup sfxlib)`);
  const dir = join(filmDir(film, studio), 'assets', 'sfx'); mkdirSync(dir, { recursive: true });
  copyFileSync(src, join(dir, t.file));
  const credFile = join(dir, 'CREDITS.json'), creds = existsSync(credFile) ? JSON.parse(readFileSync(credFile, 'utf8')) : [];
  const rec = { file: t.file, title: hit.id, creator: 'Oculus VR, LLC', license: LICENSE, licenseUrl: LICENSE_URL, source: hit.source, provider: 'meta-open-sound (local library)', attribution: ATTRIBUTION, downloaded: new Date().toISOString().slice(0, 10) };
  if (!creds.some(c => c.file === rec.file)) creds.push(rec);
  writeFileSync(credFile, JSON.stringify(creds, null, 2) + '\n');
  writeFileSync(join(dir, 'CREDITS.md'), '# Sound credits\n\n' + creds.map(c => `- \`${c.file}\`: ${c.attribution || `"${c.title}" by ${c.creator}, ${c.license}`} Source: ${c.source || '?'}`).join('\n') + '\n');
  return { path: join(dir, t.file), dir, record: rec };
}
