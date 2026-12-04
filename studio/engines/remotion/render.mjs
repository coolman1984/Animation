// Render one composition with the machine's Chromium (no browser download). Started by: node studio/studio.mjs remotion [Comp] [out.mp4]
// Set REMOTION_BROWSER to another Chrome/Chromium binary if needed (Windows: your Chrome path).
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
// The render rule (AGENTS.md): renders go through the guarded front door, never straight here.
if (process.env.STUDIO_GUARDED !== '1') { console.error('run renders with: node studio/studio.mjs remotion [Composition] [out.mp4] (reaps orphans, checks memory, logs)'); process.exit(2); }
const [id = 'Proof', out = `out/${id}.mp4`] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : null);
const chromiumOptions = { gl: 'swangle' };
const serveUrl = await bundle({ entryPoint: resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: 'h264', crf: 18, outputLocation: out, browserExecutable, chromiumOptions, concurrency: 1 });
console.log(`rendered ${out} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
