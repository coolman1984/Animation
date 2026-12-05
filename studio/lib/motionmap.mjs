// MOTION MAP — how much the picture moves and how bright it is, per frame (the eyes of the Shorts line, SHORTS.md).
// One ffmpeg pass decodes a tiny grey proxy (96×54); `motionOf` turns it into per-frame mean absolute difference (0..1, 1 = the
// busiest frame) and mean luma (0..1). Uses: pick the hook (hits + motion), check the first second moves, find menu/desktop frames,
// and measure a loop seam (first vs last frame).
import { spawn } from 'node:child_process';

export const PROXY = Object.freeze({ w: 96, h: 54 });

/** Pure: frames = Uint8Array of n·w·h grey bytes → { diff[], luma[] } (diff[0] = diff[1]; diff normalised to its max). */
export function motionOf(buf, w = PROXY.w, h = PROXY.h) {
  const px = w * h, n = Math.floor(buf.length / px), diff = new Array(n).fill(0), luma = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let s = 0, d = 0; const o = i * px, p = (i - 1) * px;
    for (let k = 0; k < px; k++) { s += buf[o + k]; if (i) d += Math.abs(buf[o + k] - buf[p + k]); }
    luma[i] = s / px / 255; diff[i] = i ? d / px / 255 : 0;
  }
  if (n > 1) diff[0] = diff[1];
  const top = Math.max(1e-6, ...diff);
  return { diff: diff.map((v) => Math.round((v / top) * 1000) / 1000), luma: luma.map((v) => Math.round(v * 1000) / 1000), raw: Math.round(top * 1e4) / 1e4 };
}

/** Mean absolute difference (0..1) between two grey frames of the proxy, e.g. the last and the first frame of a looping Short. */
export function frameDiff(buf, a, b, w = PROXY.w, h = PROXY.h) {
  const px = w * h; let d = 0;
  for (let k = 0; k < px; k++) d += Math.abs(buf[a * px + k] - buf[b * px + k]);
  return d / px / 255;
}

export function decodeGrey(video, { fps = 30, w = PROXY.w, h = PROXY.h } = {}) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', video, '-vf', `fps=${fps},scale=${w}:${h}:flags=area,format=gray`, '-f', 'rawvideo', '-']);
    const chunks = []; let err = '';
    p.stdout.on('data', (c) => chunks.push(c)); p.stderr.on('data', (c) => (err += c));
    p.on('error', rej); p.on('close', (code) => (code ? rej(new Error(`ffmpeg grey decode failed: ${err.slice(0, 300)}`)) : res(new Uint8Array(Buffer.concat(chunks)))));
  });
}

export async function motionMap(video, { fps = 30 } = {}) {
  const buf = await decodeGrey(video, { fps });
  return { fps, ...motionOf(buf), buf };
}
