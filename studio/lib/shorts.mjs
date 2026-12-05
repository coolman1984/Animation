// THE SHORTS LINE — one production line for trend Shorts from footage + real music (SHORTS.md). Stages with gates, like the factory:
//   new    <name> --clip= --music= [--drop= --bpm= --hook= --end= --burst= --sparks= --credit= --look= --title=]  brief + sources
//   plan   <name>  maps (hits, beats, motion), montage plan, optical-flow slow-mo clips
//   stills <name>  the key frames on one sheet (first frame, hook, build, drop, every ramp, end title, loop seam): look before rendering
//   draft  <name>  half-size render + sound + the gate (non-blocking)
//   final  <name>  full render + sound + look → the gate (a FAIL stops here) → YouTube pack with the music credit
//   check  <name>  the gate on the last final ·  run <name> = plan → stills → final (→ check → pack)
// The brief lives in studio/shorts/<name>/short.json (committed); clips and music are copied to studio/shorts/<name>/source/ (git-ignored).
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, rmSync, readdirSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { STUDIO } from './capabilities.mjs';
import { run } from './render.mjs';
import { prepareMontage, renderMontage } from './montage.mjs';
import { runShortCheck } from './shortcheck.mjs';
import { prepareReel } from './reel.mjs';

export const SHORTS_DIR = join(STUDIO, 'shorts');
const dirOf = (name) => join(SHORTS_DIR, name), takeOf = (name) => join(STUDIO, 'takes', 'shorts', name);
const fxName = (name) => `short-${name}`;

export function readBrief(name) {
  const f = join(dirOf(name), 'short.json');
  if (!existsSync(f)) throw new Error(`no brief: ${relative(STUDIO, f)} (start with: node studio.mjs shorts new ${name} --clip=… --music=…)`);
  const b = JSON.parse(readFileSync(f, 'utf8')), src = (p) => (p ? join(dirOf(name), 'source', p) : null);
  return { ...b, paths: { clip: src(b.clip), music: src(b.music?.file), burst: src(b.overlays?.burst), sparks: src(b.overlays?.sparks) } };
}

export function validateBrief(b) {
  const e = [];
  if (!/^[a-z0-9-]+$/.test(b.name || '')) e.push('name: lowercase letters, digits and dashes');
  if (b.format === 'reel') {
    const sg = b.reel?.segments || [];
    if (sg.length < 2) e.push('reel.segments: at least two segments (clip, in, beats)');
    if (!(b.music?.bpm > 0)) e.push('a reel needs music.bpm (the cut grid)');
    if (sg.filter((x) => x.drop).length !== 1) e.push('reel: mark exactly one segment "drop": true, with "hit" (seconds in its clip)');
    sg.forEach((x, i) => { if (!x.clip || !(x.beats > 0) || (!x.drop && !(x.in >= 0))) e.push(`reel.segments[${i}]: clip, beats > 0 and in ≥ 0 (or drop + hit)`); });
  } else if (!b.clip) e.push('clip is required');
  if (!b.music?.file) e.push('music.file is required (real music: owner-made, CC0 or CC BY; never NC/ND)');
  if (!b.music?.credit) e.push('music.credit is required (title, author, licence, source URL)');
  else if (/\bNC\b|\bND\b|non-?commercial|no-?deriv/i.test(b.music.credit)) e.push('music licence NC/ND is not allowed for a channel');
  if (b.music?.drop !== undefined && !(b.music.drop >= 0)) e.push('music.drop must be seconds ≥ 0');
  for (const k of ['hook', 'end']) if (b.text?.[k] && b.text[k].length > 28) e.push(`text.${k} is longer than 28 characters (one line on a phone)`);
  return e;
}

export function newShort(name, opt) {
  const dir = dirOf(name), srcDir = join(dir, 'source'); mkdirSync(srcDir, { recursive: true });
  const take = (p, as) => { if (!p) return null; if (!existsSync(p)) throw new Error(`no such file: ${p}`); const n = as + extname(p).toLowerCase(); copyFileSync(p, join(srcDir, n)); return n; };
  const brief = {
    schema: 'studio.short/1', name, format: opt.format || 'hype', title: opt.title || '', look: opt.look || 'teal_orange',
    clip: take(opt.clip, 'clip'),
    music: { file: take(opt.music, 'music'), credit: opt.credit || '', ...(opt.drop ? { drop: +opt.drop } : {}), ...(opt.bpm ? { bpm: +opt.bpm } : {}) },
    text: { hook: opt.hook || 'ركّز في الحركة', end: opt.end || 'تعرف تعمل كده؟' },
    overlays: { burst: take(opt.burst, 'burst'), sparks: take(opt.sparks, 'sparks'), ...(opt.overlayCredit ? { credit: opt.overlayCredit } : {}) },
    notes: opt.notes || '',
  };
  const errs = validateBrief(brief); if (errs.length) throw new Error(`brief:\n- ${errs.join('\n- ')}`);
  writeFileSync(join(dir, 'short.json'), JSON.stringify(brief, null, 2) + '\n');
  return brief;
}

async function prep(name, log) {
  const b = readBrief(name), errs = validateBrief(b); if (errs.length) throw new Error(`brief:\n- ${errs.join('\n- ')}`);
  mkdirSync(takeOf(name), { recursive: true });
  if (b.format === 'reel') return { b, p: await prepareReel(b, { name: fxName(name), take: takeOf(name), look: b.look, log }) };
  const p = await prepareMontage(b.paths.clip, b.paths.music, { name: fxName(name), take: takeOf(name), look: b.look, musicDrop: b.music.drop ?? null, bpm: b.music.bpm ?? null,
    hookText: b.text?.hook, endText: b.text?.end, burst: b.paths.burst, sparks: b.paths.sparks, log });
  return { b, p };
}

/** Key frames of the plan, rendered as stills and tiled into one sheet: what a reviewer looks at before any render. */
export async function stills(name, { render, log = console.log } = {}) {
  const { p } = await prep(name, log), s = p.spec, dir = join(takeOf(name), 'stills');
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const frames = [...new Set([0, Math.round(s.hook.frames / 2), s.hook.frames + Math.round(s.build.frames / 2), s.drop + 1, ...s.ramps.map((r) => r.at), s.titles.at(-1).from + 12, s.total - 2])].filter((f) => f < s.total).sort((a, b) => a - b);
  await render('Montage', relative(join(STUDIO, 'engines', 'remotion'), dir), { REMOTION_PROPS: JSON.stringify({ name: fxName(name) }), REMOTION_STILLS: frames.join(',') });
  const sheet = join(takeOf(name), 'stills.jpg');
  // one input per still (glob input is not in Windows ffmpeg builds), scaled and stacked side by side
  const pngs = readdirSync(dir).filter((f) => /^f\d+\.png$/.test(f)).sort().map((f) => join(dir, f));
  await run('ffmpeg', ['-v', 'error', '-y', ...pngs.flatMap((f) => ['-i', f]), '-filter_complex',
    `${pngs.map((_, i) => `[${i}:v]scale=270:-1[s${i}]`).join(';')};${pngs.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${pngs.length}`, '-frames:v', '1', sheet]);
  log(`stills: ${frames.map((f) => (f / s.fps).toFixed(2) + ' s').join(' · ')} → ${relative(STUDIO, sheet)}`);
  return { sheet, frames };
}

export async function draft(name, { render, log = console.log } = {}) {
  const { b, p } = await prep(name, log), out = join(takeOf(name), `${name}-draft.mp4`);
  await renderMontage(p, b.paths.clip, b.paths.music, { render, look: b.look, scale: 0.5, out });
  await runShortCheck(out, p.spec, { credit: b.music.credit, out: join(takeOf(name), 'check-draft.json'), log });
  return out;
}

export async function final(name, { render, log = console.log } = {}) {
  const { b, p } = await prep(name, log), out = join(takeOf(name), `${name}.mp4`);
  await renderMontage(p, b.paths.clip, b.paths.music, { render, look: b.look, out });
  const r = await runShortCheck(out, p.spec, { credit: b.music.credit, out: join(takeOf(name), 'check.json'), log });
  if (r.verdict === 'FAIL') throw new Error(`the Shorts gate failed (${r.fails}): fix the plan or the brief; see takes/shorts/${name}/check.json`);
  const { youtubePack } = await import('./youtube.mjs'), pack = await youtubePack(out, { title: b.title || b.text.hook, out: join(takeOf(name), 'pack') });
  const desc = join(pack.out, 'description.txt');
  // credits: the music, the overlays, and every CC BY source the brief lists (reel clips: one line per creator actually used)
  writeFileSync(desc, readFileSync(desc, 'utf8').trimEnd() + `\n\nMusic: ${b.music.credit}${b.overlays?.credit ? `\nOverlays: ${b.overlays.credit}` : ''}${(b.credits || []).length ? `\n\n${b.credits.join('\n')}` : ''}\n`);
  log(`final: ${relative(STUDIO, out)} · gate ${r.verdict} ${r.score}/100 · pack ${relative(STUDIO, pack.out)}`);
  return { out, check: r, pack: pack.out };
}

export async function check(name, { log = console.log } = {}) {
  const b = readBrief(name), out = join(takeOf(name), `${name}.mp4`), spec = JSON.parse(readFileSync(join(takeOf(name), 'montage.json'), 'utf8'));
  if (!existsSync(out)) throw new Error(`no final yet: run node studio.mjs shorts final ${name}`);
  return runShortCheck(out, spec, { credit: b.music.credit, out: join(takeOf(name), 'check.json'), log });
}

export async function plan(name, { log = console.log } = {}) { return (await prep(name, log)).p.spec; }
