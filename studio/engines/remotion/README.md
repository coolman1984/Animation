# Remotion (optional, isolated)

Owner order 2026-12-04: "install both" (three.js and Remotion). This folder is its own project; the main studio never imports it.

- **Licence:** Remotion is free for individuals and companies of up to 3 people; above that a company licence is needed (remotion.dev/license). Check before client work.
- **Install:** `cd studio/engines/remotion && npm install` (versions pinned exactly in `package.json`; `node_modules/` and `out/` are git-ignored).
- **Render:** `node studio/studio.mjs remotion [Composition] [out/file.mp4]` (the guarded render path: reaps browsers left by crashes, refuses below 2 GB of memory headroom, logs to `studio/takes/remotion-<Composition>/build-full.log`; `render.mjs` refuses to start any other way). It uses the machine's Chromium (`/opt/pw-browsers/chromium` in the cloud, or `REMOTION_BROWSER`, e.g. your Chrome on Windows) with software GL, one tab at a time (the studio render rule: never two renders at once).
- **Edit live:** `npm run studio` opens Remotion's editor.
- **Render options (env):** `REMOTION_STILLS=0,130` (PNG stills into the out folder), `REMOTION_SCALE=0.5`, `REMOTION_FRAMES=540-599`, `REMOTION_PROPS='{"post":{"ink":false}}'`.
- **BridgeAr:** the first Arabic cartoon Short (`src/videos/bridge-ar/`, LEDGER there): `python src/videos/bridge-ar/tools/build_audio.py <kareem-model> <stems> <out>` then `node studio/studio.mjs remotion BridgeAr out/BridgeAr.mp4`.
- **Hand-drawn kit (2026-12-05):** `src/lib/Sketch.tsx` on Rough.js 4.6.6 (MIT): `<Sketch shape={{kind: "line|rect|circle|ellipse|polygon|path|arrow", …}} progress={0..1} seed={n} />` draws itself on (dash offset, fill fades in after the outline); fixed seeds keep every frame identical; `boil={4} frame={f}` re-seeds every 4 frames for a stop-motion wobble. `<SketchBars data=[{label, value}] progress />` labels exactly the values given. Demo: `SketchProof` (4 s, placeholder values labelled on screen).
- **Proof:** `src/Proof.tsx` — a lit three.js cube with a creeping push-in, 1080×1920, 30 fps, 3 s; rendered in 14 s on the cloud CPU.
- **Rule:** every value is a function of `useCurrentFrame()`; never clocks, timers or `requestAnimationFrame`.
- **Animated shorts:** to run `toolkit/claude-animated-shorts/templates/bridge/` as-is, copy it to `src/videos/<name>/`, register its composition in `src/Root.tsx`, and add `@react-three/postprocessing` + `postprocessing` (the upstream used 3.0.4 / 6.37.2). See skill `claude-animated-shorts`.

## THE FACTORY composition (2026-12-05)
`src/factory/` holds the one composition every new episode renders through (`Factory`, props `{ episode }`; length, shots, captions and the
mix come from `public/factory/<episode>/plan.json`, which `node studio.mjs factory voice <episode>` writes; that folder is git-ignored).
Shot kinds: `shots.tsx` (still, plate, number, sketch, title) · overlays: `overlays.tsx` · captions: `captions.tsx` · safe zone and slots: `safe.ts`.
Render it only through `node studio.mjs factory stills|draft|final <episode>` (the guarded path). Rules: `studio/FACTORY.md`.
`src/factory/fx/` is the effects library (transitions, kinetic type, light, atmosphere, filters, rhythm; registry `presets.json`);
`FxCatalog` shows every effect, `FxEdit` applies them to an existing video (`node studio.mjs fx catalog|edit`). Rules: `studio/FX.md`.

