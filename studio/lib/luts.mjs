// Colour looks as 3D LUTs (.cube, 33³), written by code: no downloaded LUT packs, no licences. Applied in the final ffmpeg pass
// (lut3d, tetrahedral) by `fx edit` and by the factory when look.lut is set. Names and purposes: engines/remotion/src/factory/fx/presets.json "looks".
//   lookFn(name) → (r, g, b) in 0..1 → [r, g, b] · writeCube(name, file, size) · LOOKS
import { writeFileSync } from 'node:fs';

const cl = (x) => Math.min(1, Math.max(0, x));
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const sat = ([r, g, b], s) => { const y = luma(r, g, b); return [y + (r - y) * s, y + (g - y) * s, y + (b - y) * s]; };
const contrast = (c, k) => c.map(x => cl(0.5 + (x - 0.5) * (1 + k) - (x - 0.5) ** 3 * k * 1.6));
// split toning: add `sh` colour in the shadows and `hi` colour in the highlights (amounts already scaled)
const split = (c, sh, hi) => { const y = luma(...c), ws = (1 - y) ** 2, wh = y ** 2; return c.map((x, i) => cl(x + sh[i] * ws + hi[i] * wh)); };
const lift = (c, l, g = 1) => c.map(x => cl(l + (1 - l) * Math.pow(x, g)));

export const LOOKS = {
  midnight_trance: (c) => contrast(sat(split(lift(c, 0.02, 1.08), [-0.05, 0.0, 0.12], [0.06, -0.02, 0.05]), 1.12), 0.22),
  teal_orange: (c) => contrast(sat(split(c, [-0.06, 0.03, 0.08], [0.09, 0.03, -0.07]), 1.1), 0.15),
  warm_clinical: (c) => sat(split(lift(c, 0.05, 0.95), [0.02, 0.01, -0.01], [0.04, 0.02, -0.03]), 0.95),
  cyber_neon: (c) => contrast(sat(split(c, [0.05, -0.04, 0.12], [-0.04, 0.06, 0.08]), 1.35), 0.25),
  golden_hour: (c) => contrast(sat(split(lift(c, 0.03), [0.04, 0.0, -0.05], [0.1, 0.05, -0.06]), 1.08), 0.1),
  bleach_bypass: (c) => contrast(sat(c, 0.45), 0.4),
};
export function lookFn(name) {
  const f = LOOKS[name];
  if (!f) throw new Error(`unknown look ${name}; known: ${Object.keys(LOOKS).join(', ')}`);
  return (r, g, b) => f([r, g, b]);
}
export function cubeText(name, size = 33) {
  const f = lookFn(name), lines = [`TITLE "${name}"`, `LUT_3D_SIZE ${size}`, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
  for (let b = 0; b < size; b++) for (let g = 0; g < size; g++) for (let r = 0; r < size; r++) {   // .cube order: red fastest
    const o = f(r / (size - 1), g / (size - 1), b / (size - 1)); lines.push(o.map(v => v.toFixed(5)).join(' '));
  }
  return lines.join('\n') + '\n';
}
export function writeCube(name, file, size = 33) { writeFileSync(file, cubeText(name, size)); return file; }

// A Resolve-style primary grade (the same maths as engines/remotion/src/factory/fx/resolve.tsx GradeNode) baked into a cube, so a whole film
// can carry one colourist's node in the final pass: factory.look.grade = { lift, gamma, gain, offset, contrast, pivot, sat, temp, tint }.
const pick = (v, i, d) => (v === undefined ? d : Array.isArray(v) ? v[i] : v);
export function gradeFn(g = {}) {
  const k = 1 + (g.contrast ?? 0), pv = g.pivot ?? 0.435, t = g.temp ?? 0, n = g.tint ?? 0, S = g.sat ?? 1;
  const chan = [0, 1, 2].map((i) => {
    const wb = [1 + 0.1 * t + 0.03 * n, 1 - 0.06 * n, 1 - 0.12 * t + 0.03 * n][i], lift = pick(g.lift, i, 0) + pick(g.offset, i, 0), gain = pick(g.gain, i, 1) * wb;
    return { a: gain - lift, e: 1 / Math.max(0.05, pick(g.gamma, i, 1)), o: lift };
  });
  return (r, gg, b) => {
    const c = [r, gg, b].map((x, i) => { const y = cl(pv + (x - pv) * k); return cl(chan[i].a * Math.pow(y, chan[i].e) + chan[i].o); });
    return sat(c, S).map(cl);
  };
}
export function gradeCubeText(spec, size = 33) {
  const f = gradeFn(spec), lines = ['TITLE "grade"', `LUT_3D_SIZE ${size}`, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
  for (let b = 0; b < size; b++) for (let g = 0; g < size; g++) for (let r = 0; r < size; r++) lines.push(f(r / (size - 1), g / (size - 1), b / (size - 1)).map(v => v.toFixed(5)).join(' '));
  return lines.join('\n') + '\n';
}
export function writeGradeCube(spec, file, size = 33) { writeFileSync(file, gradeCubeText(spec, size)); return file; }
