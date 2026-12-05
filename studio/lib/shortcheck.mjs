// SHORT CHECK — the Shorts line's quality gate (SHORTS.md §4). Pure rules on the plan + measurements of the exported file:
// what the trend research and Grok's reviews agree on (hook at frame 0, motion in the first second, a change every ≤ 2.5 s, the drop on a
// beat and on motion, titles never crossed by a transition, one glitch per 2 beats at most, text inside the Shorts band, a seamless loop,
// −14 LUFS). "fail" blocks delivery; "warn" is shown and recorded. The thresholds are studio practice, not platform rules.
import { writeFileSync } from 'node:fs';
import { run } from './render.mjs';
import { LOUD, SHORTS_SAFE } from './youtube.mjs';

const near = (f, list, w) => list.some((x) => Math.abs(x - f) <= w);

/** spec = montage.json; m = { duration, luma[], diff[], seam, I, TP, credit } (diff normalised to the clip's own busiest frame). */
export function checkShort(spec, m) {
  const fps = spec.fps, out = [], add = (id, ok, value, want, level = 'fail') => out.push({ id, ok: !!ok, level: ok ? 'pass' : level, value, want });
  const t0 = spec.titles?.[0];
  add('hook-text', t0 && t0.from <= 3, t0 ? `title at ${(t0.from / fps).toFixed(2)} s` : 'no title', 'on screen by 0.1 s (muted viewers read the promise)');
  add('first-frame', (m.luma?.[0] ?? 0) > 0.06, `luma ${m.luma?.[0]}`, 'not black: the first frame is the hook');
  const first = m.diff ? m.diff.slice(1, fps).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(fps, m.diff.length) - 1) : 0;
  const all = m.diff ? m.diff.reduce((a, b) => a + b, 0) / m.diff.length : 0;
  add('first-second-motion', first >= 0.6 * all, `${first.toFixed(3)} vs film ${all.toFixed(3)}`, '≥ 60 % of the film\'s average motion', 'warn');
  add('length', m.duration >= 8 && m.duration <= 60, `${m.duration.toFixed(1)} s`, '8–60 s (trend sweet spot 12–35 s)', m.duration > 180 ? 'fail' : 'warn');
  // pacing: an event (cut, transition, ramp, overlay, title in, strong footage hit) at least every 2.5 s
  const ev = [0, ...(spec.cuts || []), ...(spec.transitions || []).map((t) => t.at), ...(spec.ramps || []).map((r) => r.at), ...(spec.overlays || []).map((o) => o.from), ...(spec.punches || []),
    ...(spec.titles || []).map((t) => t.from), ...(spec.hit || []).flatMap((h, f) => (h >= 0.6 ? [f] : [])), spec.total].sort((a, b) => a - b);
  let gap = 0; for (let i = 1; i < ev.length; i++) gap = Math.max(gap, ev[i] - ev[i - 1]);
  add('pacing', gap <= 2.5 * fps, `longest stretch without a change ${(gap / fps).toFixed(2)} s`, '≤ 2.5 s', gap > 3.5 * fps ? 'fail' : 'warn');
  const kicks = (spec.beat?.kicks || []).map((k) => k.f);
  add('drop-on-beat', near(spec.drop, kicks, 3), `drop at ${(spec.drop / fps).toFixed(2)} s`, 'a music kick within 0.1 s', 'warn');
  const dropMotion = m.diff ? m.diff.slice(spec.drop, spec.drop + 15).reduce((a, b) => a + b, 0) / 15 : 1;
  add('drop-on-motion', dropMotion >= 0.8 * all, `${dropMotion.toFixed(3)} vs film ${all.toFixed(3)}`, 'the drop lands on live action, not a still', 'warn');
  const edges = (spec.titles || []).flatMap((t) => [t.from, t.to]).filter((f) => f > 0 && f < spec.total);
  const crossed = (spec.transitions || []).filter((t) => edges.some((e) => Math.abs(e - t.at) <= (t.frames ?? 10) / 2 + 3));
  add('titles-clear', crossed.length === 0, crossed.length ? `${crossed.map((t) => `${t.type}@${t.at}`).join(', ')} touch a title edge` : 'clear', 'no transition while a title enters or leaves');
  const beat = (spec.beat?.period || 0.5) * fps, glitches = (spec.transitions || []).filter((t) => t.type === 'rgb_glitch').map((t) => t.at).sort((a, b) => a - b);
  add('glitch-cap', glitches.every((g, i) => !i || g - glitches[i - 1] >= 2 * beat), `${glitches.length} glitch(es)`, 'at most one per 2 beats');
  const safe = SHORTS_SAFE, tb = spec.textBox || { left: 48, top: 300, width: 840, height: 170 };
  add('text-safe', tb.left >= safe[0] && tb.left + tb.width <= safe[2] && tb.top >= safe[1] && tb.top + tb.height <= safe[3],
    `x ${tb.left}–${tb.left + tb.width}, y ${tb.top}–${tb.top + tb.height}`, `inside x ${safe[0]}–${safe[2]}, y ${safe[1]}–${safe[3]}`);
  if (spec.loop) add('loop-seam', m.seam !== undefined && m.seam <= 0.12, m.seam === undefined ? 'not measured' : `last↔first ${m.seam.toFixed(3)}`, '≤ 0.12 (the replay has no jump)', 'warn');
  add('loudness', Number.isFinite(m.I) && Math.abs(m.I - LOUD.lufs) <= LOUD.tol && Number.isFinite(m.TP) && m.TP <= LOUD.tp, `${m.I} LUFS, ${m.TP} dBTP`, `${LOUD.lufs}±${LOUD.tol} LUFS, ≤ ${LOUD.tp} dBTP`);
  if ('credit' in m) add('music-licence', /\b(CC0|CC BY(?!-NC| NC)|CC-BY(?!-NC)|owner|original)\b/i.test(m.credit || '') && !/\bNC\b|\bND\b/.test(m.credit || ''), m.credit || 'none', 'CC0 / CC BY / owner-made, recorded');
  const fails = out.filter((c) => c.level === 'fail'), warns = out.filter((c) => c.level === 'warn');
  return { verdict: fails.length ? 'FAIL' : 'PASS', score: Math.round((100 * out.filter((c) => c.ok).length) / out.length), fails: fails.length, warns: warns.length, checks: out };
}

export async function measureShort(video, { fps = 30 } = {}) {
  const { motionMap, frameDiff } = await import('./motionmap.mjs');
  const mm = await motionMap(video, { fps }), n = mm.diff.length;
  const { err } = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const sum = err.slice(err.lastIndexOf('Summary:')), I = +(sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], TP = +(sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1];
  return { duration: n / fps, luma: mm.luma, diff: mm.diff, seam: n > 1 ? frameDiff(mm.buf, n - 1, 0) : undefined, I, TP };
}

export async function runShortCheck(video, spec, { credit, out, log = console.log } = {}) {
  const m = await measureShort(video, { fps: spec.fps });
  if (credit !== undefined) m.credit = credit;
  const r = checkShort(spec, m);
  for (const c of r.checks) log(`${c.level === 'pass' ? 'PASS' : c.level.toUpperCase()}  ${c.id.padEnd(20)} ${c.value}  (want ${c.want})`);
  log(`${r.verdict} · ${r.score}/100 · ${r.fails} fail, ${r.warns} warn`);
  if (out) writeFileSync(out, JSON.stringify(r, null, 1));
  return r;
}
