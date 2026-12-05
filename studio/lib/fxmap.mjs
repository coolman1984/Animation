// FX map: the audio + picture pre-pass every beat-reactive effect reads (engines/remotion/src/factory/fx/, FX.md).
// One pass in Node (no Python): ffmpeg decodes the sound once, three filtered bands are measured PER FRAME, kicks are found
// in the sub band, sections/drops from the energy curve, and picture cuts from ffmpeg scene detection. The browser never analyses audio.
//
//   bandsPerFrame(samples, fps)  → { low[], mid[], high[] }   low = sub/kick 20–90 Hz · mid 300 Hz–2 kHz · high ≥ 6 kHz, each 0..1
//   findKicks(low, fps)          → [{ f, s }]                  onsets in the sub band (frame, strength 0..1), ≥ minGap apart
//   envelope(events, n, decay)   → Float array 0..1            fast attack, exponential decay (pump / flash / shake drivers)
//   tempoOf(kicks, fps)          → { bpm, period }             median kick interval folded into 70–180 BPM
//   sectionsOf(energy, fps)      → [{ from, to, kind }]        quiet | build | peak by 1 s energy, plus drops (quiet → peak jumps)
//   buildFxMap(file, { fps })    → the JSON written to <out>.fxmap.json
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { biquad, SR } from './audio.mjs';
import { run } from './render.mjs';

const r3 = (v) => +(+v).toFixed(3);
const pct = (arr, q) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))] || 0; };

export async function decodeMono(file, { rate = SR } = {}) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(rate), '-f', 'f32le', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const chunks = []; let err = '';
    p.stdout.on('data', (d) => chunks.push(d)); p.stderr.on('data', (d) => (err += d));
    p.on('error', rej);
    p.on('close', (c) => {
      if (c !== 0) return rej(new Error(`ffmpeg could not decode ${file}: ${err.slice(-400)}`));
      const b = Buffer.concat(chunks); res(new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4)));
    });
  });
}

// Per-frame RMS of three bands, each normalised by its 98th percentile (so a quiet master still drives the effects).
export function bandsPerFrame(x, fps = 30, { rate = SR } = {}) {
  const lp1 = biquad('lp', 90), lp2 = biquad('lp', 90), bp = biquad('bp', 800, 0.6), hp1 = biquad('hp', 6000), hp2 = biquad('hp', 6000);
  const hop = rate / fps, n = Math.floor(x.length / hop), low = new Array(n).fill(0), mid = new Array(n).fill(0), high = new Array(n).fill(0);
  for (let f = 0; f < n; f++) {
    let a = 0, b = 0, c = 0; const i0 = Math.round(f * hop), i1 = Math.round((f + 1) * hop);
    for (let i = i0; i < i1; i++) { const v = x[i]; const l = lp2(lp1(v)), m = bp(v), h = hp2(hp1(v)); a += l * l; b += m * m; c += h * h; }
    const k = Math.max(1, i1 - i0); low[f] = Math.sqrt(a / k); mid[f] = Math.sqrt(b / k); high[f] = Math.sqrt(c / k);
  }
  const norm = (arr) => { const m = pct(arr, 0.98) || 1; return arr.map(v => r3(Math.min(1, v / m))); };
  return { low: norm(low), mid: norm(mid), high: norm(high) };
}

// Kick = a rise in the sub band over its last 4 frames, above `threshold`, at least minGap seconds after the previous kick.
export function findKicks(low, fps = 30, { threshold = 0.18, minGap = 0.22 } = {}) {
  const out = [], gap = Math.round(minGap * fps);
  for (let f = 4; f < low.length - 1; f++) {
    const base = (low[f - 4] + low[f - 3] + low[f - 2]) / 3, rise = low[f] - base;
    if (rise > threshold && low[f] >= low[f - 1] && low[f] >= low[f + 1] && (!out.length || f - out.at(-1).f >= gap)) {
      // the kick's time is its ONSET (the steepest rise before the peak), not the energy peak: that is where the beat is heard
      let on = f; for (let k = f; k > f - 4; k--) if (low[k] - low[k - 1] > low[on] - low[on - 1]) on = k;
      out.push({ f: on - 1, s: r3(Math.min(1, rise / 0.6)) });
    }
  }
  return out;
}

export function envelope(events, n, { decay = 6, attack = 1 } = {}) {
  const e = new Array(n).fill(0);
  for (const { f, s = 1 } of events) for (let i = Math.max(0, f - attack); i < Math.min(n, f + decay * 6); i++) {
    const v = i < f ? s * (1 - (f - i) / (attack + 1)) : s * Math.exp(-(i - f) / decay);
    if (v > e[i]) e[i] = v;
  }
  return e.map(r3);
}

export function tempoOf(kicks, fps = 30) {
  if (kicks.length < 3) return { bpm: null, period: null };
  const d = kicks.slice(1).map((k, i) => (k.f - kicks[i].f) / fps).filter(x => x > 0.2 && x < 2).sort((a, b) => a - b);
  if (!d.length) return { bpm: null, period: null };
  let bpm = 60 / d[Math.floor(d.length / 2)];
  while (bpm < 70) bpm *= 2; while (bpm > 180) bpm /= 2;
  return { bpm: +bpm.toFixed(1), period: r3(60 / bpm) };
}

// Sections from 1 s mean energy: quiet < 35th pct, peak > 70th pct, build = rising in between. Drop = first peak frame after ≥ 1.5 s of quiet/build.
export function sectionsOf(energy, fps = 30) {
  const w = fps, n = energy.length, sm = energy.map((_, i) => { let a = 0, c = 0; for (let k = Math.max(0, i - w / 2); k < Math.min(n, i + w / 2); k++) { a += energy[k]; c++; } return a / c; });
  const q = pct(sm, 0.35), p = pct(sm, 0.7);
  const kindAt = (i) => (sm[i] >= p ? 'peak' : sm[i] <= q ? 'quiet' : sm[Math.min(n - 1, i + fps)] > sm[i] + 0.04 ? 'build' : 'body');
  const sections = []; let cur = null;
  for (let i = 0; i < n; i++) {
    const k = kindAt(i);
    if (!cur || cur.kind !== k) { if (cur) { cur.to = i; sections.push(cur); } cur = { from: i, to: n, kind: k }; }
  }
  if (cur) sections.push(cur);
  // merge slivers shorter than 0.5 s into the previous section, then neighbours of the same kind
  const merged = [];
  for (const s of sections) {
    if (merged.length && (s.to - s.from < fps / 2 || merged.at(-1).kind === s.kind)) merged.at(-1).to = s.to; else merged.push({ ...s });
  }
  // drop = a peak section of ≥ 2 s whose first 1.5 s is clearly louder (×1.3) than the 1.5 s before it
  const mean = (a, b) => { let t = 0, c = 0; for (let i = Math.max(0, a); i < Math.min(n, b); i++) { t += sm[i]; c++; } return c ? t / c : 0; };
  const span = Math.round(1.5 * fps);
  const drops = merged.filter((s, i) => i > 0 && s.kind === 'peak' && s.to - s.from >= 2 * fps && mean(s.from, s.from + span) > 1.3 * mean(s.from - span, s.from)).map(s => s.from);
  return { sections: merged, drops, smooth: sm.map(r3) };
}

// Picture cuts: ffmpeg scene scores on a small proxy. A candidate on the music's beat grid (±2 frames) weighs 1.8× (editors cut on the
// beat; pyro flashes and text animations do not land on it); the heaviest candidate within ±window s survives if its raw score ≥ threshold.
export function pickCuts(scores, { threshold = 5.5, window = 0.45, grid = null, fps = 30 } = {}) {
  const onGrid = (t) => { if (!grid?.period) return false; const k = (t - grid.phase) / grid.period; return Math.abs(k - Math.round(k)) * grid.period <= 2.5 / fps; };
  const w = scores.map((x) => ({ ...x, w: x.s * (onGrid(x.t) ? 1.8 : 1) }));
  return w.filter((x) => x.s >= threshold && w.every((y) => y === x || Math.abs(y.t - x.t) > window || y.w < x.w || (y.w === x.w && y.t > x.t))).map((x) => x.t);
}
export async function sceneScores(file) {
  const r = await run('ffmpeg', ['-v', 'error', '-i', file, '-an', '-vf', 'scale=270:-2,scdet=threshold=0,metadata=print:file=-', '-f', 'null', '-']);
  const lines = `${r.out}${r.err}`.split('\n'), scores = [];
  let t = null;
  for (const l of lines) { const a = l.match(/pts_time:([\d.]+)/); if (a) t = +a[1]; const b = l.match(/lavfi\.scd\.score=([\d.]+)/); if (b && t !== null) scores.push({ t, s: +b[1] }); }
  return scores;
}
/** beat grid phase from the kicks: the median of kick time modulo the period */
export function gridOf(kicks, fps, period) {
  if (!period || !kicks.length) return null;
  const ph = kicks.map((k) => ((k.f / fps) % period + period) % period).sort((a, b) => a - b);
  return { period, phase: +ph[Math.floor(ph.length / 2)].toFixed(3) };
}

export async function buildFxMap(file, { fps = 30, cuts = true, out = null } = {}) {
  const x = await decodeMono(file), b = bandsPerFrame(x, fps), n = b.low.length;
  const kicks = findKicks(b.low, fps), energy = b.low.map((v, i) => (v + b.mid[i] + b.high[i]) / 3);
  const { sections, drops } = sectionsOf(energy, fps), tempo = tempoOf(kicks, fps);
  const grid = gridOf(kicks, fps, tempo.period);
  const cutTimes = cuts ? pickCuts(await sceneScores(file).catch(() => []), { grid, fps }) : [];
  // keep one cut per 0.4 s (dissolves fire several detections)
  const cutFrames = cutTimes.map(t => Math.round(t * fps)).filter(f => f > 0 && f < n - 1);
  const map = { schema: 'studio.fxmap/1', source: file.replace(/.*[\\/]/, ''), fps, frames: n, duration: r3(n / fps), ...tempo,
    grid, bands: b, kick: envelope(kicks, n, { decay: 5 }), kicks, sections, drops, cuts: cutFrames };
  if (out) writeFileSync(out, JSON.stringify(map));
  return map;
}
export const loadFxMap = (f) => JSON.parse(readFileSync(f, 'utf8'));
