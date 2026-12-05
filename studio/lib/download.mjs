// Tool and model downloads for `node studio.mjs setup <profile>` (profiles with a "download" list in capabilities.json).
// Nothing downloaded here is ever committed: targets are studio/models/ and studio/bin/ (both git-ignored).
//   plan(profile)                 → [{ name, url, dest, extract, check }] for this OS (pure; tests read it)
//   fetchTo(url, file)            → streams a URL to disk with progress, atomic rename
//   extract(archive, dir)         → .tar.bz2 / .tar.gz / .zip with the system tar (bsdtar on Windows 10+) or unzip / python zipfile
//   installDownloads(profile)     → runs the plan; skips items whose `check` file already exists
import { createWriteStream, existsSync, mkdirSync, renameSync, rmSync, readdirSync, statSync, writeFileSync, chmodSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { STUDIO } from './capabilities.mjs';
import { WINDOWS, PYTHON, onPath } from './platform.mjs';

export const OS_KEY = WINDOWS ? 'windows' : process.platform === 'darwin' ? 'macos' : 'linux';

// A download item: { name, url | urls: { windows, macos, linux }, dest (relative to studio/), extract: true|false,
// check (file relative to studio/ that proves it is installed; may use {exe}), flatten: true (strip one top folder), chmod }.
export function plan(profile, os = OS_KEY) {
  return (profile?.download || []).map(d => {
    const url = d.url || d.urls?.[os];
    const sub = (s) => String(s || '').replaceAll('{exe}', os === 'windows' ? '.exe' : '');
    return { name: d.name, url, dest: join(STUDIO, d.dest), extract: d.extract !== false, check: d.check ? join(STUDIO, sub(d.check)) : null, flatten: !!d.flatten, chmod: d.chmod ? join(STUDIO, sub(d.chmod)) : null, licence: d.licence || null, size: d.size || null };
  });
}

export async function fetchTo(url, file, { log = console.log } = {}) {
  mkdirSync(dirname(file), { recursive: true });
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok || !r.body) throw new Error(`download failed: HTTP ${r.status} ${url}`);
  const total = +r.headers.get('content-length') || 0; let got = 0, shown = 0;
  const tmp = file + '.part';
  const body = Readable.fromWeb(r.body);
  body.on('data', (c) => { got += c.length; if (total && got - shown > total / 10) { shown = got; log(`  ${basename(file)} ${Math.round((100 * got) / total)} %`); } });
  await pipeline(body, createWriteStream(tmp));
  renameSync(tmp, file);
  return file;
}

function sh(cmd, args) { const r = spawnSync(cmd, args, { stdio: 'inherit' }); if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed (${r.status ?? r.error?.message})`); }
export function extract(archive, dir) {
  mkdirSync(dir, { recursive: true });
  if (/\.zip$/i.test(archive)) {
    if (WINDOWS) return sh('tar', ['-xf', archive, '-C', dir]);
    if (onPath('unzip')) return sh('unzip', ['-q', '-o', archive, '-d', dir]);
    return sh(PYTHON, ['-m', 'zipfile', '-e', archive, dir]);
  }
  // GNU tar needs the bzip2 program for .bz2, which slim Linux images lack; Python's tarfile reads it from the stdlib.
  const py = () => sh(PYTHON, ['-c', 'import sys, tarfile; t = tarfile.open(sys.argv[1]); t.extractall(sys.argv[2], filter="data") if hasattr(tarfile, "data_filter") else t.extractall(sys.argv[2])', archive, dir]);
  if (/\.bz2$/i.test(archive) && !WINDOWS && !onPath('bzip2')) return py();
  try { return sh('tar', [/\.bz2$/i.test(archive) ? '-xjf' : '-xzf', archive, '-C', dir]); } catch (error) { try { return py(); } catch { throw error; } }
}

// Move the single top-level folder's contents up one level (release zips wrap everything in Name-1.2.3-OS/).
export function flattenOne(dir) {
  const items = readdirSync(dir);
  if (items.length !== 1 || !statSync(join(dir, items[0])).isDirectory()) return;
  const top = join(dir, items[0]);
  for (const f of readdirSync(top)) renameSync(join(top, f), join(dir, f));
  rmSync(top, { recursive: true, force: true });
}

export async function installDownloads(profile, { log = console.log } = {}) {
  const done = [];
  for (const d of plan(profile)) {
    if (!d.url) throw new Error(`${d.name}: no download for ${OS_KEY}`);
    if (d.check && existsSync(d.check)) { log(`  ${d.name}: already installed (${d.check})`); done.push({ ...d, skipped: true }); continue; }
    log(`  ${d.name}: ${d.url}${d.size ? ` (~${d.size})` : ''}${d.licence ? ` · ${d.licence}` : ''}`);
    const archive = join(dirname(d.dest), basename(new URL(d.url).pathname));
    await fetchTo(d.url, archive, { log });
    if (d.extract) {
      const into = d.flatten ? d.dest : dirname(d.dest);
      if (d.flatten) rmSync(d.dest, { recursive: true, force: true });
      extract(archive, into);
      if (d.flatten) flattenOne(d.dest);
      rmSync(archive, { force: true });
    } else renameSync(archive, d.dest);
    if (d.chmod && !WINDOWS && existsSync(d.chmod)) chmodSync(d.chmod, 0o755);
    if (d.check && !existsSync(d.check)) throw new Error(`${d.name}: downloaded, but ${d.check} is missing`);
    writeFileSync(join(d.flatten ? d.dest : dirname(d.dest), `.${d.name}.source.json`), JSON.stringify({ name: d.name, url: d.url, licence: d.licence, installed: new Date().toISOString() }, null, 2));
    done.push(d);
  }
  return done;
}
