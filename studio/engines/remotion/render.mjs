// Render one composition with the machine's Chromium (no browser download). Started by: node studio/studio.mjs remotion [Comp] [out.mp4]
// Set REMOTION_BROWSER to another Chrome/Chromium binary if needed (Windows: your Chrome path).
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
// The render rule (AGENTS.md): renders go through the guarded front door, never straight here.
if (process.env.STUDIO_GUARDED !== '1') { console.error('run renders with: node studio/studio.mjs remotion [Composition] [out.mp4] (reaps orphans, checks memory, logs)'); process.exit(2); }
const [id = 'Proof', out = `out/${id}.mp4`] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : null);
const chromiumOptions = { gl: 'swangle' };
const serveUrl = await bundle({ entryPoint: resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions, inputProps: process.env.REMOTION_PROPS ? JSON.parse(process.env.REMOTION_PROPS) : {} });
const t0 = Date.now();
// Optional env: REMOTION_SCALE (0.5 = half-size frames, upscale later), REMOTION_STILLS="0,130,987" (PNG stills into <out>/ instead of a video),
// REMOTION_FRAMES="0-299" (render only that range: a slice for a draft).
const scale = Number(process.env.REMOTION_SCALE || 1);
const inputProps = process.env.REMOTION_PROPS ? JSON.parse(process.env.REMOTION_PROPS) : {};
const onBrowserLog = (l) => { if ((process.env.REMOTION_LOGALL || l.type === 'error' || l.type === 'warning') && !/404|deprecated/.test(l.text)) console.log(`[browser ${l.type}]`, l.text.slice(0, 400)); };
const common = { serveUrl, browserExecutable, chromiumOptions, scale, inputProps, onBrowserLog, timeoutInMilliseconds: 180000 };
if (process.env.REMOTION_STILLS) {
  for (const f of process.env.REMOTION_STILLS.split(',').map(Number)) {
    const t = Date.now();
    await renderStill({ ...common, composition, frame: f, output: `${out}/f${String(f).padStart(4, '0')}.png` });
    console.log(`still ${f} in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
} else {
  const fr = process.env.REMOTION_FRAMES?.split('-').map(Number);
  await renderMedia({ ...common, composition, codec: 'h264', crf: 18, outputLocation: out, concurrency: 1,
    ...(fr ? { frameRange: [fr[0], fr[1]] } : {}), onProgress: ({ renderedFrames }) => { if (renderedFrames % 30 === 0) console.log(`frames ${renderedFrames}`); } });
}
console.log(`rendered ${out} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
