# Remotion (optional, isolated)

Owner order 2026-12-04: "install both" (three.js and Remotion). This folder is its own project; the main studio never imports it.

- **Licence:** Remotion is free for individuals and companies of up to 3 people; above that a company licence is needed (remotion.dev/license). Check before client work.
- **Install:** `cd studio/engines/remotion && npm install` (versions pinned exactly in `package.json`; `node_modules/` and `out/` are git-ignored).
- **Render:** `node studio/studio.mjs remotion [Composition] [out/file.mp4]` (the guarded render path: reaps browsers left by crashes, refuses below 2 GB of memory headroom, logs to `studio/takes/remotion-<Composition>/build-full.log`; `render.mjs` refuses to start any other way). It uses the machine's Chromium (`/opt/pw-browsers/chromium` in the cloud, or `REMOTION_BROWSER`, e.g. your Chrome on Windows) with software GL, one tab at a time (the studio render rule: never two renders at once).
- **Edit live:** `npm run studio` opens Remotion's editor.
- **Proof:** `src/Proof.tsx` — a lit three.js cube with a creeping push-in, 1080×1920, 30 fps, 3 s; rendered in 14 s on the cloud CPU.
- **Rule:** every value is a function of `useCurrentFrame()`; never clocks, timers or `requestAnimationFrame`.
- **Animated shorts:** to run `toolkit/claude-animated-shorts/templates/bridge/` as-is, copy it to `src/videos/<name>/`, register its composition in `src/Root.tsx`, and add `@react-three/postprocessing` + `postprocessing` (the upstream used 3.0.4 / 6.37.2). See skill `claude-animated-shorts`.
