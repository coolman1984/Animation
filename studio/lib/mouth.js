// Mouth shapes for talking characters, driven by lip-sync cues (lib/lipsync.mjs → Rhubarb Lip Sync JSON).
// Pure functions of t, no Node imports: film.js (browser) and tests (Node) import the same file.
//
//   const cues = parseCues(await (await fetch('/takes/<film>/voice/lipsync.json')).json());
//   render(t) { drawMouth(ctx, mouthPose(cues, t), { x, y, size }); }      // canvas 2D
//   path.setAttribute('d', mouthPath(mouthPose(cues, t), { size: 60 }));     // SVG character
//   const shape = mouthAt(cues, t);                                          // 'A'..'H' | 'X' for sprite swaps
//
// Shapes (Rhubarb's Preston Blair set): A closed (M B P) · B slightly open, teeth (K S T, EE) · C open (EH AE) ·
// D wide open (AA) · E rounded (AO ER) · F puckered (OO W) · G F/V teeth on lip · H tongue up (L) · X rest.
export const SHAPES = Object.freeze({
  A: { open: 0.0, wide: 0.55, round: 0.0, teeth: 0, tongue: 0 },
  B: { open: 0.18, wide: 0.7, round: 0.0, teeth: 1, tongue: 0 },
  C: { open: 0.45, wide: 0.68, round: 0.1, teeth: 0.6, tongue: 0 },
  D: { open: 0.85, wide: 0.75, round: 0.15, teeth: 0.4, tongue: 0.3 },
  E: { open: 0.4, wide: 0.45, round: 0.55, teeth: 0, tongue: 0 },
  F: { open: 0.22, wide: 0.3, round: 0.95, teeth: 0, tongue: 0 },
  G: { open: 0.12, wide: 0.62, round: 0.0, teeth: 1, tongue: 0 },
  H: { open: 0.5, wide: 0.62, round: 0.05, teeth: 0.5, tongue: 1 },
  X: { open: 0.02, wide: 0.5, round: 0.0, teeth: 0, tongue: 0 },
});
export const SHAPE_KEYS = Object.freeze(Object.keys(SHAPES));

// Normalise Rhubarb output (or a bare cue array): sorted, numeric, known shapes, no overlaps. Throws on garbage so a
// broken file fails at load, not as a frozen mouth in the render.
export function parseCues(input) {
  const raw = Array.isArray(input) ? input : input?.mouthCues;
  if (!Array.isArray(raw)) throw new Error('lip-sync: expected { mouthCues: [...] } (Rhubarb -f json) or an array of cues');
  const cues = raw.map((c, i) => {
    const start = +c.start, end = +c.end, value = String(c.value || '').toUpperCase();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) throw new Error(`lip-sync cue ${i}: bad times ${c.start}..${c.end}`);
    if (!SHAPES[value]) throw new Error(`lip-sync cue ${i}: unknown mouth shape ${c.value} (A-H or X)`);
    return { start, end, value };
  }).sort((a, b) => a.start - b.start);
  for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end) cues[i - 1].end = cues[i].start;
  return cues;
}

// Index of the cue covering t (binary search), or -1 before the first / after the last.
export function cueIndex(cues, t) {
  let lo = 0, hi = cues.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, c = cues[mid];
    if (t < c.start) hi = mid - 1; else if (t >= c.end) lo = mid + 1; else return mid;
  }
  return -1;
}
export function mouthAt(cues, t) { const i = cueIndex(cues, t); return i < 0 ? 'X' : cues[i].value; }

const mix = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * (3 - 2 * k);
// Pose at t with a short crossfade INTO each cue (default 40 ms, about one frame at 25-30 fps), so mouths do not pop.
// Closed shapes (A, and G/F lips) land hard: a smoothed "M" never closes and reads as mumbling.
export function mouthPose(cues, t, { blend = 0.04 } = {}) {
  const i = cueIndex(cues, t), cur = i < 0 ? 'X' : cues[i].value, to = SHAPES[cur];
  if (i <= 0 || blend <= 0 || cur === 'A') return { shape: cur, ...to };
  const prev = SHAPES[cues[i - 1].value], k = smooth(Math.min(1, (t - cues[i].start) / blend));
  const pose = { shape: cur };
  for (const key of Object.keys(to)) pose[key] = +mix(prev[key], to[key], k).toFixed(4);
  return pose;
}

// SVG path of the lip outline for a pose, centred on (0,0), `size` = mouth width at wide = 1.
export function mouthPath(pose, { size = 60 } = {}) {
  const w = size * (0.35 + 0.65 * pose.wide) * (1 - 0.45 * pose.round), h = size * (0.04 + 0.55 * pose.open);
  const x = w / 2, up = h * 0.42, down = h * 0.58, r = (n) => +n.toFixed(2);
  return `M ${r(-x)} 0 C ${r(-x * 0.6)} ${r(-up)} ${r(x * 0.6)} ${r(-up)} ${r(x)} 0 C ${r(x * 0.6)} ${r(down)} ${r(-x * 0.6)} ${r(down)} ${r(-x)} 0 Z`;
}

// Canvas 2D mouth: dark interior, teeth band and tongue when the pose shows them, a lip stroke.
export function drawMouth(ctx, pose, { x = 0, y = 0, size = 60, lip = '#7a2e2e', inside = '#2a0d10', teeth = '#f4efe6', tongue = '#c8575a', line = 3 } = {}) {
  const w = size * (0.35 + 0.65 * pose.wide) * (1 - 0.45 * pose.round), h = size * (0.04 + 0.55 * pose.open);
  ctx.save(); ctx.translate(x, y);
  const outline = () => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.bezierCurveTo(-w * 0.3, -h * 0.42, w * 0.3, -h * 0.42, w / 2, 0); ctx.bezierCurveTo(w * 0.3, h * 0.58, -w * 0.3, h * 0.58, -w / 2, 0); ctx.closePath(); };
  outline(); ctx.fillStyle = inside; ctx.fill();
  ctx.save(); outline(); ctx.clip();
  if (pose.teeth > 0.05) { ctx.fillStyle = teeth; ctx.globalAlpha = Math.min(1, pose.teeth); ctx.fillRect(-w / 2, -h * 0.42, w, Math.max(2, h * 0.28)); ctx.globalAlpha = 1; }
  if (pose.tongue > 0.05) { ctx.fillStyle = tongue; ctx.beginPath(); ctx.ellipse(0, h * 0.32, w * 0.28, h * 0.22 * pose.tongue + 1, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  outline(); ctx.lineWidth = line; ctx.strokeStyle = lip; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

// Several lines (each with its own cue file) on one film clock: offsets each cue list by its line time t.
export function mergeCues(lines) {
  const out = [];
  for (const l of [...lines].sort((a, b) => a.t - b.t)) for (const c of parseCues(l.cues)) out.push({ start: +(c.start + l.t).toFixed(3), end: +(c.end + l.t).toFixed(3), value: c.value, ...(l.id ? { line: l.id } : {}) });
  return parseCues(out).map((c, i) => ({ ...c, ...(out[i]?.line ? { line: out[i].line } : {}) }));
}

// Share of speaking time per shape: a quick sanity read (a real voice is never 90 % one shape).
export function shapeStats(cues) {
  const total = cues.reduce((a, c) => a + (c.end - c.start), 0) || 1, by = {};
  for (const c of cues) by[c.value] = +(((by[c.value] || 0) + (c.end - c.start) / total)).toFixed(4);
  return by;
}
