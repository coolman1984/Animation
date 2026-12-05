# TECHNIQUES — reusable recipes with numbers

For soundtrack-led effects and prepare-once depth/retiming utilities, see [Factory effects](FACTORY_FX.md).

Field-tested in `showreel/` and `showreel2/`. Each: what it is → how → watch out. Code references are real files/functions.
Your film may use none of them; they are tools, not a house style.

## Time and sync
- **One grid for picture and sound.** 128 BPM → beat 0.46875 s, bar 1.875 s, 1/8 note 0.234 s. Define `BEAT` once; scene starts = bar lines; type cards = 1/8 notes. `score.mjs` places hits from the same numbers (`placeCues(fx, plan.cues)`).
- **Recording clock ≠ film clock.** When recreating a screen recording, the recording starts late (≈ 0.35 s here). Measure the offset on a hard event (first impact), then express every time in film seconds.
- **Everything pure in t.** Springs via `springStep(t - start, {duration, bounce}).value`; classic eases written out (`outBack`, `outExpo`, `outElastic`, `outBounce`, `inOut3`) so six dots can race with real curves.

## Picture
- **Directional blur** (`dblur(node, id, bx, by)` in `showreel2/film.js`): one `<filter>` per id with `feGaussianBlur stdDeviation="x y"`. Drive blur from velocity, not time; blur must be 0 when settled or the result looks soft in the final hold.
- **Width-axis kinetic type:** variable Archivo, `fontVariationSettings: 'wdth' 62…125, 'wght' 900`; letters in spans; each letter's width follows a smooth wave (`1 − 0.55·sin²(π·p)`) staggered 0.07 s. Cards use width + font-size fraction of frame (`frac` 0.44–0.94) so each word fills differently. Re-fit with `fitWord` after changing width.
- **Measure while visible.** Layout of hidden (`display:none`) text returns 0. `layout6` shows every card, measures, then hides — otherwise cards were invisible.
- **Procedural burst glyph** (`burstPath(n,R,seed,grow,spin,inner,width)`): n rounded spokes with seeded length jitter; grow/spin animate. Original geometry — no logo reproduced.
- **Truchet field with waves:** per-cell rotation/flip, three colour waves at 0.38 s offsets; print the live tile count in the HUD (true data, not decoration).
- **570-vertex mesh → sphere → torus:** 30×19 grid, `project5(T)` perspective, trails from `project5(T − 0.04)`; keep trails and captions in different screen areas.
- **Shape morph:** polar radius functions (`RAD`: circle/triangle/square/star) interpolated per angle, spring on progress, `clamp` the spring so no overshoot blur.
- **Iris reveal:** circle clip ramp 0.2 s on the downbeat + a rim that exits ≈ 0.2 s later (a diagonal cream/blue sliver in corners is the rim leaving, not a defect).
- **HUD overlay:** persistent index label, timecode, fps, BPM + bar n/8, progress line, registration brackets; colour switches only outside hand-off windows (index must never be paper-on-paper).
- **End lock-up:** confetti fades 14.25 → 14.7, credit fades in 14.35 → 14.6; hold ≥ 0.6 s logged as a `holds` span.

## Sound (code-synthesised)
- Riser into the first impact; groove with i–VI–III–iv colour (Dm9/Bbmaj9/F6/9/Gm9); breakdown bar before the drop; 1/8-note hits under type cards; linear-frequency sine sweep for a word about linearity; bloom impact + bell chord + sparkles for the end; fade to silence by the last frame.
- Leave master headroom: final mix measured −14.1 LUFS / −3.2 dBTP after mastering.

## Gates and tooling
- **`darkSpans`** (`lib/measure.mjs`): declare intentional near-black passages (`[[0,0.7],[1.7,1.95]]`) per delivery or config; shifted automatically for `--range`. Use only for deliberate dark openings, never to hide a bug. Companion to `holds` (intentional stillness).
- **SVG tags:** `el()` in `lib/motion.js` needs the tag in its list — `text`, `textPath`, `polyline`, `polygon` were missing and rendered nothing without error.
- **`settleCapture`** (`lib/cdp.mjs`): first screenshot after load may be torn; retry until two consecutive captures match.
- **No raster history:** avoid `will-change` and rest transforms; they make seek order change pixels (≤ 1 level on ≤ 3 % of pixels is tolerated in the determinism test).
- **Fractional viewports** (337.5 px) must be `Math.round`-ed before CDP.
- **Read-back for graphic type:** kinetic type drawn as graphics is not tracked by text read-back (0 lines is expected); check it with frames instead.
- **Duration gate is frame-accurate** (`lib/measure.mjs`): |probe − brief| ≤ 1/fps + 30 ms (one AAC packet of container slack). The old ±10 % let a 30 s film be 3 s off.
- **Exact slice timescales** (`lib/render.mjs`): worker slices are written with `-video_track_timescale` and `-movie_timescale` = fps × 1000. With B-frames (review/final) the edit list is stored in the movie timescale, 1000 by default, so each slice lost up to 1 ms and every join shifted later frames (FFmpeg 9: 15 frames probed 30.039 fps). Now 60/60 frames sit on the 1/fps grid with 4 workers.
- **Seek 1 ms early for stills** (`ss()` in `lib/review.mjs`, `stillAt` in `lib/finish.mjs`): input `-ss` returns the first frame with pts ≥ target, and `t.toFixed(4)` can land just past a frame (3.9667 > 3.96667). For the last frame that decoded nothing: JPEG output failed with a misleading "Non full-range YUV" error, PNG output exited 0 without writing a file.

## GPU engines in the composer (2026-10-03; studies `examples/three-study`, `examples/pixi-study`)
- **Install and import:** `node studio.mjs setup gpu` pins Three.js 0.186.1 and PixiJS 8.22.0 into `vendor/` (git-ignored). The composer import map lets films write `import * as THREE from 'three'`, `'three/addons/…'`, `'pixi.js'`. Three's addons import the bare name `three`, so a relative path alone fails.
- **Determinism:** no ticker or animation loop.
  - Three: build the scene in `init`; in `render(t)`, set poses and camera from t, then call `renderer.render()`.
  - Pixi: `await app.init({ autoStart: false, preference: 'webgl', preserveDrawingBuffer: true, resolution: 1 })`, then `parts.update(); app.render()` per frame.
  - Proof: the same frame from two separate browser runs gave identical PNG hashes for both studies.
- **Look on software WebGL:** use a PMREM `RoomEnvironment` for metal/glossy products and ACES tone mapping with sRGB output. A radial-gradient plane gives the contact shadow (shadow maps are costly and noisy on SwiftShader). PixiJS handles 20,000 `Particle`s in one `ParticleContainer` with `dynamicProperties: { position, color }`.
- **Framing:** the first three-study frame put the title over the bottle. Moving the camera from 7 to 9.5 and looking 0.8 lower freed the copy band. Check framing on stills before motion, as usual.

## Rigid-body bake (2026-10-24; lib/physics.mjs; study `examples/physics-study`)
- **Install:** `node studio.mjs setup physics` pins `@dimforge/rapier3d-compat@0.21.0` (Apache-2.0) into `vendor/`. The composer import map exposes `@dimforge/rapier3d-compat`. The `-compat` build inlines its WASM, so init does not fetch a separate `.wasm`. The study also needs `setup gpu` and `config.gpu: true`.
- **Bake, then sample.** Films render frames out of order, so `render(t)` must not call `world.step()`. `bake()` runs the world once at a fixed `1/120` or `1/240`, records each body's position and quaternion, and `sample(t)` blends the two steps around any time (the same blend react-three-rapier uses between its fixed steps). Sleeping intervals hold the settled pose. `hashBake` is an FNV-1a of that record; two bakes of the same spec match.
- **Patterns, not a port.** Fixed timestep, previous-state interpolation, auto colliders (box, sphere, convex hull, trimesh) and sleeping follow pmndrs/react-three-rapier (MIT). The studio does not use that React wrapper.
- **Preview only when Rapier is absent:** semi-implicit Euler with a ground bounce, labelled `preview · semi-implicit Euler (not Rapier)`. Bodies do not hit each other, so a stack will not topple. Do not deliver that preview.
- **Study:** the same box, sphere and stack drop twice. The left copy is `ease.outCubic` / `ease.outBack` from `lib/motion.js` (overshoot, then smaller bounces) and stays one rigid group. The right copy is the Rapier bake, and the crooked stack topples. Arabic labels use `textLine`.

## Colour, review, voice (2026-10-03)
- **Colour round-trip:** a 24-patch chart is encoded with the film's exact `encodeFilter`, x264 at CRF 14, then decoded with BT.709/tv.
  - Result: ΔE76 mean 0.70 / max 1.22, and 0.54 / 1.07 with `dither`. Under 1 is invisible.
  - Re-run `node studio.mjs color check` after any encoder change.
- **LUT in FFmpeg on Windows:** `lut3d=file='D\:/path with spaces/x.cube'`. Use forward slashes, escape the drive colon, and quote the path.
- **OCIO without config files:** `ocio://studio-config-latest` (OCIO 2.6) bakes `.cube` LUTs, e.g. ACEScg → "sRGB - Texture".
- **One launch for many scopes or measurements:** use a `select=eq(n\,N)` branch per moment. `measureAll` adds a `signalstats` branch for legal range.
  - `metadata=print` with several `key=` options keeps only the LAST key: print everything and parse it.
- **Review player:** a `<video>` needs HTTP Range to seek frame by frame (`lib/review-server.mjs`).
  - Seek to `(n + 0.5)/fps` so the shown frame is exactly n, and display the floor frame.
  - Approval stores the file's SHA-256; a re-export voids it.
- **Windows TTS:** OneCore voices (Microsoft Hoda ar-EG) are visible only from PowerShell 7 (`pwsh`). In Windows PowerShell 5 a failed `SelectVoice` silently fell back to an English voice that rendered Arabic as 0.3 s of silence.
  - Set `$ErrorActionPreference='Stop'`.
  - Make SSML `xml:lang` the voice's locale (`ar-EG`).
  - Never use `prosody rate="0%"`: it dragged a 3 s line to 9.5 s. Use "default" or a signed percentage.
- **Mixed-language ASR:** Whisper picks one language per decode. Decode each VAD phrase separately with `language=''` and the English sentence inside Arabic speech survives.
- **Mono check baseline:** identical L/R measures exactly 3 LU lower when folded to mono, so only warn beyond 4.5 LU.
- **Blocked downloads:** if `raw.githubusercontent.com` is blocked, take the same file from the project's PyPI wheel (`pip download <pkg> --no-deps`, then unzip the one file).

## Memory, crashes and hangs (2026-10-03, after two renders killed the host session)
- **Commit, not RAM, is the limit on Windows.** 15.7 GB RAM but a FIXED 2 GB page file → commit limit 17.7 GB; with the host app, the owner's Chrome and services committed, only ~1.7–3 GB remained. Six Chrome workers (1080p, SwiftShader) exhausted it: node died with a native out-of-memory stack and the host application was killed too. `memoryBudget()` (lib/platform.mjs) reads free RAM AND commit free (one PowerShell CIM call); headroom = the smaller one.
- **Workers are sized, never requested blindly:** `plannedWorkers()` = floor((headroom − 3 GB reserve) / per-worker), per-worker ≈ 0.45 GB + 0.5 GB when `gpu` + 10 frame buffers (1080p 3D ≈ 1.03 GB), capped at cores − 1 and the request. `STUDIO_WORKERS=n` forces. make logs the decision and `measure.json` records `render.workers`.
- **Orphans:** every launched browser is registered in `takes/.studio-procs.json` (lib/procs.mjs: pid, parent, profile). The next launch reaps entries whose node is dead (`taskkill /T /F` on Windows, profile removed); a `process.on('exit')` hook kills this run's browsers. `node studio.mjs cleanup` does it on demand and reports headroom. Measured leftovers before this: 32 Chrome processes, 1.9 GB, one hung node.
- **Hangs become errors:** every CDP request has a deadline (90 s, `STUDIO_CDP_TIMEOUT`), page loads 45 s, and a closed socket or an exited browser rejects everything in flight. Abandoned screenshot retries carry a `.catch` so a late timeout is never an unhandled rejection.
- **Resume:** slices (`<out>.slices/sNN.mp4`) survive a failed run; `key.json` holds {content key, worker count, fps, range}. The next run with the same key reuses complete slices (ffprobe packet count) and renders only the missing ones. Slices are deleted only after a successful join.
- **Lazy chapters:** a scene with `lazy: true` builds itself on its first frame (film7's 3D chapter: WebGL renderer, PMREM, geometry ≈ 0.5 GB), so workers whose slice never reaches it pay nothing. Proven: 79.5 s rendered alone under lazy init is byte-identical to the eager render; rendered after another frame it differs by 1 pixel × 1 level (PSNR 116 dB), the known raster-history tolerance.
- **One way to render long films:** `node studio.mjs build <film> [make flags]` reaps orphans, prints headroom, runs make.mjs as a child and tees EVERYTHING (including a native crash message that make itself can never log) into `takes/<film>/build-full.log`; make also keeps `takes/<film>/build.log`. Never again a `Select-Object -Last N` on a render: it dropped the crash reason.
- **The owner's one-time fix:** set the Windows page file to system-managed (or ≥ 16 GB). The doctor's "Memory headroom" row says FIXED while it is not; with it, this machine can run 3–4 workers instead of 1.

## Cross-platform (Linux CI + the owner's Windows machine, 2026-10-03)
All OS differences live in `lib/platform.mjs`; `test/platform.test.mjs` fails on a regression.
- **Browser:** `STUDIO_CHROMIUM`, else Linux paths, Windows Chrome/Edge under Program Files / LocalAppData, macOS Chrome. Get the version from DevTools `/json/version`: on Windows `chrome.exe --version` opens a window.
- **Closing Chromium** (`shutdown()` in `lib/cdp.mjs`): send `Browser.close` on the browser websocket, wait for the exit, then delete the profile with `maxRetries`. A bare kill left helper processes holding the profile and our stderr pipe: 69 orphaned profiles (746 MB) in one day and a ~17 s wait before node could exit.
- **Builds run a lighter doctor** (`doctor({ optional: false })` from `make.mjs`): no Python imports, no GPU test-encodes, no `takes/doctor.json` overwrite. The first frame's width gate in `render.mjs` still enforces the device scale. A build's tool check went from 31 s to about 10 s here; each `ffmpeg`/`ffprobe` spawn costs about 1.1 s on this machine.
- **Main-module check:** `isMain(import.meta.url)` (`pathToFileURL`), never the raw `` `file://${process.argv[1]}` ``: on Windows with spaces in the path the CLI body silently did nothing.
- **Python:** `PYTHON` = `STUDIO_PYTHON`, else `python` on Windows (`python3` is the Microsoft Store stub), else `python3`. Python tools reconfigure stdout/stderr to UTF-8 and open text files with `encoding='utf-8'`: Windows defaults to cp1252, and `≈` or Arabic crashed `audio_deep.py`.
- **FFmpeg:** `os.devNull` for the first pass of a two-pass encode. Use a concat list, not `-pattern_type glob` (Windows builds lack glob). Give `drawtext` an explicit `fontfile=` (Windows builds have no Fontconfig configuration, and the process crashed). Use forward slashes in concat lists and page URLs (`slash()`).
- **Files:** `node:fs` (`rmSync`, `renameSync`), never `execFileSync('rm'|'mv')`. Use `statfsSync` instead of `df`.
- **Test env:** `npm run test:render` loads `test/render.env` with `node --env-file`, not the POSIX `VAR=1 cmd` syntax.
- **One OpenCV package per Python environment:** mediapipe brings `opencv-contrib-python`. Installing `opencv-python-headless` and `opencv-python` as well overwrites the shared `cv2` folder.

## Review recipes (cheap and effective)
- Extract the acceptance frames **from the exported mp4**, not from the preview path: `ffmpeg -ss T -i master.mp4 -frames:v 1 f.png`, then a strip with `hstack`/`tile`.
- Build matched boards (reference frame above, ours below, same timestamp after offset) to judge timing and scale; take a crop of the HUD at 1:1.
- Give the critic: brief, reference pack, boards, exported frames, and a list of deliberate non-defects, so it does not re-report them.
- Record each finding as time → issue → severity → fix → result *on the exported file*.

## Reference recreation checklist
1. Never copy the player chrome (play bar, rounded frame, speaker icon, counter) — crop or ignore it.
2. Fix the clock offset first. 3. Read palette from large flat areas, not from anti-aliased text.
4. Use density grids for fast sections (6 grids for 15 s was enough). 5. Hypotheses only: observed result, likely technique, confidence, alternatives.
6. Own geometry, OFL fonts, own score. 7. Say exactly what fidelity means (structure, timing, palette, type roles) and what is not claimed (pixel equality, code, audio).

## Film 5 recipes (25 s Reels ad, `film5/film.js`)
- **Two worlds on one grid.** OLD = paper gradient + 90 px arabesque pattern (two radial gradients), film strip (perforations from `repeating-linear-gradient`), polaroid, seeded scratches/dust/light-leak (`filmLook`, `hash(frame, i, k)`), gate weave (`noise1`), Aref Ruqaa. NEW = green fields, crisp cut-outs, Archivo width axis, lime. One colour bloom (`sepia 1 → 0`) turns the old frame into the new one.
- **Tape rewind exit** (1.55–2.0 s): desaturate + sepia ramp, `drop-shadow(±7..16px)` red/cyan split driven by `noise1`, rolling noise band, horizontal jitter, white flash on the cut.
- **FLIP card fly:** each card slams at the centre (spring scale 1.9 → 1, ±9° rotation) and flies to its row slot with `inOutCubic`; labels need a higher z-index than every moving card or the flying cards cover the next label.
- **Dotted-eighth cuts:** 0.375 s = 3/4 of a beat at 120 BPM; five cards fit 1.875 s and the groove feels syncopated against the 4/4 maqsum.
- **Marquee bands** (`marquee()` + `marqueeRender()`): outlined or filled text, `translateX(-(t·speed mod unit))`, unit measured once in render. Used to fill the unsafe top/bottom zones with motion instead of content.
- **Arch portal:** `clip-path: path('M x0 yb L x0 top+r A r r 0 0 1 x1 top+r L x1 yb Z')` on the depth scene; two offset gold outlines echo the edge; width/height spring from 180×400 to 880×1100.
- **Diagonal split swap:** `clip-path: polygon()` on the old layer, split position springs between stops on every beat (`stops` table), gold line on the edge, Truchet tiles (seeded rotations, quarter-turn on each beat) on the old side.
- **Portrait macro from a square photo:** 1600² at 1.5× gives a 1280 px window for a 1920 px frame. Fill the missing area with the same photo scaled 3.4× + `blur(36px)` and fade the sharp window with `mask-image: linear-gradient(transparent, #000 10%, #000 90%, transparent)`.
- **Words above, not behind, a product:** stacked decorative words hid behind the cup; swap one word at a time in the same spot above the product (hide/show per beat).
- **Safe-area gate vs exit animation:** an exit that rises 10 px crossed y = 269 on the last frame; keep `exitRise` ≤ 3 near the safe edge.
- **Score:** darbuka maqsum on an eighth grid (`[D,T,-,T,D,-,T,-]`), D hijaz arps/pad, `lpSweep()` time-varying one-pole low-pass (radio opening into the drop, tape spinning down), ping-pong stabs (±0.8 pan), snare roll with accelerating spacing, bell chord on the logo. Cue-sheet impacts must not be duplicated in `score.mjs` (identical seeds double the level).

## Artistic reference grammar → original direction
Use reference/artistic.mjs (ARTISTIC_FORENSICS.md): five passes, 20 sections, 1–48 adjacent whole-film intervals; subjective 0–5 curves with null for unknown, 8–24 important observations recommended (80 maximum), 1–12 principle-to-original-execution transformations. Playback required for temporal ratings; available listened audio required for sound ratings. Compare hook/proof/payoff hierarchy and emotional intent, not identical pixels.

Low-effort forensics: analyze → prepared private draft with <=12 real interval groups / suggested evidence → inspect → one decision with multiple topics → autoSections report → original direction. prepare refuses overwrites and never claims candidate evidence was viewed.

Owner-facing workflow: AUTONOMOUS_FILM.md — one natural-language request, agent completes every internal step, one finished video. lib/build-options.mjs ownerRequest enforces exact single-delivery width/height/duration/fps.

Capture startup reliability: create the server, launch inside cleanup protection, close the server even on startup/client-close failure. cdp.mjs permits one bounded retry only for transient Chromium startup failures, never for failed product verification.

## Tooling speed without quality loss
- **One decode, many images** (`grab()` in `lib/review.mjs`, 2026-10-03): every review still, strip frame, crop, raw contrast/thumbnail buffer and the contact sheet come from one `split` → `select=eq(n\,N),setpts=0,…` graph. Strips hstack their own branches, so a frame may repeat. Long graphs are chunked to stay under the Windows command-line limit. This replaced the earlier `pool()` of one ffmpeg launch per image (39 launches for a 4 s clip). Review evidence went from 23 s to 4 s on the owner's machine.
- **Process launches are the cost on Windows:** even `cmd /c exit` takes 0.8 s here, and node, python and ffmpeg each take 0.9–1.4 s. Count them with an `--import` preload that wraps `child_process` (NODE_OPTIONS) before optimising anything else. A fresh 4 s review build went from 61 launches / 78 s to 24 / 46 s, using `grab()`, `measureAll()` (loudness + freeze + black in one pass, numbers identical) and `buildCheck()`, plus a one-process `vm.SourceTextModule` syntax check reused while the files are unchanged.
- **Onsets from frame 0:** an opening impact is a real onset; local-max windows clamp at the start instead of skipping frames.

## Product-UI promo grammar (learned from a 15 s SaaS promo, 2026-10-02; kit: `lib/uimotion.js`)
Reference facts (observed on stills + numbers; motion/audio not played): dark navy radial field with sparse twinkling specks; 15.5 s; a beat every ~1.1–2.2 s; one idea per beat.
| Observed move | Native recipe |
|---|---|
| UI cards live in 3-D (input bar, app window): tilted ~7–20°, slow resting drift, never flat | `planeTransform` + `tiltSettle` (spring from a stronger tilt/offset/negative z) + `planeDrift` (±0.6–0.9° sine drift) |
| Typewriter in the input bar with a caret, then the Send button pulses | `typeOn` (Latin by grapheme, Arabic by whole word), `caretVisible` (solid while typing, blinks after), `typeEnd` to cue the press/transition |
| "Whoosh" into the next scene: the card zooms/blurs away, the next scene resolves from blur | `applyTransition('zoomContinuation', …, { factor: 2.4, maxBlur: 14 })` (already in the transition vocabulary) |
| Provider logos orbit the window at different depths, then scatter outward blurred | `orbitPoint` (depth drives scale/opacity/blur, z-order flips at the front/back of the orbit) + `scatterOut` (stagger 0.03 s) |
| Left copy / right UI card layout; tiny tracked eyebrow, then a white line and a blue line rising out of a mask | `stackLines` (clip/rise/blur per line) + one eyebrow line; the card slides in from the right with a tilt that flattens |
| Rows inside a UI card appear one by one (API keys, list items) | `stagger` from `kinetics.js` per row, 0.1–0.2 s apart |
| UI wall: dozens of dim windows on a steeply tilted plane, 2–3 lit like spotlights that travel, slow push-in, centred headline over it | `wallCells` + `litCells` (epoch cross-fade, seeded) on `perspective(1000px) rotateX(42deg) rotateZ(-12deg)`, `scale 1 → 1.08` |
| Centred statement stack: each new line dims the older ones to ~50 %; the last line (blue) is biggest/brightest; badges and a trust line fade in last | `stackLines(..., { dimTo: 0.5 })` |
| Logo outro: one thin ring expands from the icon, the icon springs in, the wordmark reveals left to right, tagline and URL pill follow, then the end loops back to the opening bar | `pulseRing`, spring on the icon, `clipInset` wipe for the wordmark; end the film on the opening frame for a loop |
Taste notes: the reference never uses more than two type families, no frame borders and no confetti; colour = navy + one blue + white, with a single warm icon as accent.
Counter-case: a calm luxury product should not use the whoosh/orbit energy; the kit is for tech/UI explainers.

## UI-morph showreel grammar (two owner references, measured 2026-10-03; film: `film6/film.js`; reusable kit: `lib/uimorph.js`, `tools/logo_trace.py`)
Reference facts (`reference.mjs timeline/audio` + 30 fps strips): 0 hard cuts in 20 s and 15 s; one black container on warm off-white springs between
shapes (button → spinner → check → player card → volume pill → toggle …) in 0.2–0.27 s with motion blur; old content blurs out first (≈3 frames),
new content blurs in staggered (≈5 frames); a cursor causes every change; holds 0.5–1.5 s; both tracks 120 BPM (bar 2.0 s).
| Move | Native recipe |
|---|---|
| One container that becomes the next UI | per-property `springTrack([[t, value], …], t, {duration ≈ 0.42–0.45, bounce 0.14–0.18})` for w/h/radius/x/y — retargeting carries momentum; `mblur()` = summed per-property speed × 1/1100–1/1500 → CSS blur ≤ 4–5 px; colour via `mixHex` |
| Content swap | old content opacity/blur out over 0.1 s, new in over 0.15–0.2 s from blur 8 px, staggered rows (tiles 0.08 s apart) |
| Cursor | arc path (`cursorAt`: ease-in-out + perpendicular sine offset), dip to 0.8 on click, a ring at the tip (0.45 s) |
| Portal dive | click → camera scales the scene around the clicked pixel (1 + 2.4u²) while the pixel grows exponentially to 5200 px and becomes `inset(... round r)` clip of the next world |
| Circle wipe from an object | the object first lands exactly on the wipe centre at the same size; radius ease-out ×1.08 of the cover radius so it completes before the cut-over |
| Dark-mode toggle wipe | knob slides (spring 0.3 s), track darkens first, then the dark world opens from the knob |
| Pixel assembly of a logo | sample the traced logo on an 11 px grid (1,699 cells), quadratic-bezier flights from the burst point with a perpendicular swirl offset, `springStep` progress (0.55 s, bounce 0.16), random 0.02–0.32 s delays biased by distance; mosaic dissolves cell by cell into the crisp vector letters |
| Animator's in-jokes | onion skin = 6 outlined ghosts 2 frames apart; spacing chart = one dot per frame along the path; squash on contact anchored at the floor, stretch along velocity |
| Pixel grid motif | square 4 px dots every 54 px on every world; ripples (`exp(-((d - v·t)/band)²)`) on landings, seeded twinkles keep holds alive |
Counter-case: the grammar is calm and precise; it is wrong for loud retail promos.

### Film 6 encode and review recipes
- **`config.dither: true`** for films with dark or saturated slow gradients (radial glows): error-diffused RGB→YUV via 10-bit (`encodeFilter` in `lib/render.mjs`). Same file size; check `crop` + `-level 0%,18%` on the exported master and share copy.
- **Faithful logo trace:** `film6/logo_trace.py` — coverage from local max of distance-to-white (handles dark, grey and blue strokes alike), potrace at 4×, colour plate with the fringe inpainted, letters as `<img>` + `clip-path: path()` (awaited by `ready`, unlike SVG `<image>`).

## Live action: real people + animation (2026-10-03; full guide `LIVE_ACTION.md`, example `live1/`)
- **Matte sandwich:** plate canvas → behind layer (words, bursts, far half of an orbit) → cutout canvas (frame × matte alpha) → front layer (near half, labels). Depth split for orbits: `sin(angle) > 0` → front canvas.
- **Frame break:** clip the plate to a rounded card (`clip-path: inset(... round 48px)`), leave the cutout unclipped, put the card's top edge below the chin → the head pops out with no double image.
- **Sticker outline:** hard silhouette (alpha ≥ 50 %) tinted white, drawn at 12 offsets of 6–7 px under the person on the same canvas.
- **Word timing for scripted ads:** VAD groups = sentences (longest gaps), words spread by spoken length (letters + 1.5), boundaries anchored on ≥ 30 ms gaps 22 dB under speech, re-spread between anchors: median 0.03 s.
- **Ducking:** `sidechaincompress=threshold=0.025:ratio=6:attack=15:release=350` with the voice as key, music −9 dB before; measured > 4 dB extra drop under speech in the test.
- **Energetic bed fitted to an edit:** pick the tempo from the cut grid (cuts every 1.8 s → bar 1.8 s → 133⅓ BPM) so each scene change is a downbeat; four-on-the-floor + clap 2/4 + 16th hats, supersaw I–vi–IV–V-style loop with sidechain pump, a two-phrase hook (A asks, B answers); a freeze-frame = musical stop (tape-stop stab + riser + snare roll), the unfreeze = the drop (`live1/score.mjs`).
- **Recurring hook across chapters (film6 v2):** keep the picture grid, write one two-bar hook, re-voice it per chapter and build each drop with an accelerating snare roll + riser; two chords per bar (Am–F | C–G) keeps a 2 s bar moving (`film6/score.mjs`).
- **Conform 12 → 30 fps:** `minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` (smooth, can warp limbs; RIFE is the upgrade); `fps=30` repeats frames honestly.


Commands (optional Python: numpy, scipy, OpenCV, librosa — `pip install -r reference/requirements-optional.txt`; the doctor lists them):
```bash
node reference.mjs timeline <pack|video> [--crop=x,y,w,h]                     # moving/still spans, hard cuts, energy chart
node reference.mjs strip <pack|video> --range=a:b [--crop=...]                 # every decoded frame, real timestamps
node reference.mjs track <pack|video> --roi=x,y,w,h [--ref=t] [--range=a:b]    # per-frame position/scale + fitted easing per move
node reference.mjs audio <pack|video> [--range=a:b]                            # tempo, grid, drums, key/mode, chords, melody, sections, SFX
```
- **Every frame, real timestamps:** variable-frame-rate recordings are timed by decoded PTS, not by an assumed fps.
- **Easing fit with its own keyframes:** each model is fitted together with its start t0 and duration D (an ease-out reaches 99 % long before its last key). Candidates: linear, power in/out/in-out 2–5, expo, sine, back-out, spring (→ `springStep {duration, bounce}`), free cubic-bezier (→ `cubicBezier`). A visible overshoot ranks the spring first.
- **Proven on clips with known answers** (`test/forensics-tools.test.mjs`): keyframes within one frame (0.508–1.284 s for a true 0.5–1.3 s quint ease-out, recognised as `out5`), spring 0.58 s / bounce 0.27 for a true 0.6 / 0.3; audio: 119.9 BPM for 120, key A minor, chords Am→F→G→Em, four-on-the-floor kick after the drop, the drop section at 8.29 s for 8.25 s.
- **Audio extras for our region:** a mode hint from the flat 2nd and the 3rds (film 5's score reads "Hijaz / Phrygian dominant"), 16-step drum patterns per bar (kick / snare-clap / hats from the percussive layer).
- **Limits:** a speech transcript needs a speech model; the model hosts (huggingface.co, openaipublic.azureedge.net) are blocked by this environment's network policy. Taste and mood still need a human ear and eye.

### Measured on the SaaS UI promo (replaces the earlier estimates)
| What | Measured |
|---|---|
| Music | 127.97 BPM (beat 0.469 s, bar 1.875 s), A major; typing clicks on 1/8 notes in the intro, groove from 1.28 s, rising sweeps before ~3.0 s and before ~13.1 s, breakdown 13.17 s, silence from 14.95 s |
| Edit | hard cuts at 3.95, 5.83, 9.58, 11.44, 13.19 s; inside the card section a change lands every 0.46–0.50 s = **one card per beat** |
| Headline lines | each line rises out of its mask in ≈ 0.10 s (6 frames at 60 fps); the second line starts 0.233 s after the first = **half a beat** |
| UI card entry | 0.20 s, 23 px slide + 1.2 % scale, ease-out close to `outExpo` (fit `cubic-bezier(0.33, 0.61, 0.03, 0.82)`), no overshoot |
| Dropdown expand | 0.10 s, `out5`-type, 64 px |
| UI wall | continuous slow drift 9.58–11.44 s (the only long moving span), exit at 11.44 s |
Rule taken: in a beat-driven UI promo, put every content change on the beat and every secondary element on the half beat; keep entries ≤ 0.2 s with an expo/quint ease-out.

## Calm premium brand film: night → dawn (2026-10-03; film `film7/`)
- **Ground rises along the line:** one line function `lineY(x, t)` drives the drawn line, the objects riding it and the ivory world's clip polygon (`clip-path: polygon()` of the region below the line, bottom edge first, then the line); chips follow with tilt = slope, lift and fade by words.
- **Weights on a line:** per-weight spring × Gaussian bump (`118·spr(t,tk,.6,.3)·exp(-((x-xk)/185)²)`) gives overshoot and a shared sag; chips fall with ease-in over 0.36 s, land with squash anchored at the bottom.
- **Outline-to-fill:** SVG `pathLength=1` + dash offset draws the outline; a faint full blueprint underlay first (so early fragments read as construction), fill fades in 0.3 s, halves lock with a spring.
- **Path draw by clip polygon:** offset the dense centre line ±w along the normal, add round caps, set `clip-path: path()` on the group; nonzero fill unions the self-crossing at the infinity's crossing. Pen of light = a radial glow at the head.
- **Logo pieces by colour:** `film7/icon_trace.py` (class masks → components → potrace); overlapping parts keep their white halo as a stroked underlay.
- **Keeping holds alive without decoration:** two large soft glows orbiting slowly (amplitude 150 px, ω 0.55–0.8) are enough for `freezedetect`; no particles needed.
- **Score:** story-timed groove (96 BPM): E7 → C (deceptive resolution) on the dawn, a 0.15 s cut of every bus + a 0.5 s breath before it, one hook voiced per chord (`HOOK[chord]`) so any chord order stays coherent.
- **Cutting a section without re-authoring:** render the scene on its long timeline with `t < cut ? t : t + skip`, compose the score on the long timeline too and splice it on a bar line (equal-power 20 ms crossfade), mapping cue times back (`film7/score.mjs`).

## Formal pitch film: the production-line rail (2026-10-03; film `film8/`)
- **Statements as stations:** a rail along the bottom with numbered, labelled stations; the brand object travels station to station (spring per station, hop + squash on arrival); the visited part fills with the brand gradient and flowing dashes keep the line "running" (also keeps holds alive for `freezedetect`).
- **Two-column 16:9 layout:** statements right-aligned in x 1000–1800 (RTL), visuals in x 140–880; keep headlines ≤ 84 px so long Arabic lines never cross into the visual column.
- **Copying a reference's argument, not its claims:** transcribe it (`tools/live.py transcribe`), map each statement to the client's true equivalent, and replace any claim the client cannot make ("and many more") with an honest forward line.

## Calm educational reel without music (2026-10-03; film `film9/`)
- **Letters that decode:** per character, show `GLYPHS[hash(i, frame)]` until its resolve time (`t0 + i·0.09`), deterministic per frame; strike the old word with a gold bar measured from the word's rect.
- **Causes as dendrites:** cubic branches from the subject's head to each list chip, drawn just before the chip lands, with a spark travelling the same Bézier.
- **Effects-only sound:** a very low room tone so silence is never dead, one effect per on-screen event, and `tanh` soft limiting before normalisation (sparse transients overshoot the true-peak ceiling when mastered to −16 LUFS).
- **Physical foley without samples (film 9 v2):** a creak = stick-slip friction (clicks at 28–70 per second, rate swelling mid-gesture, each ringing a 480–620 Hz resonance with a 2.31× partial); a body on a seat = 55–125 Hz pitch-drop thud + short 350 Hz felt noise; breath = band-passed noise sweeping up (in) or down (out); heartbeat = two 48–68 Hz thuds 0.16 s apart. Keep a scene's level within ~3 dB of the rest or LRA fails.
- **Emotion by sound, not foley (film 9 v3, owner's choice):** for "this patient has a problem and is worried" the owner wanted a low wavering warning bell, not body sounds: detune each bell partial by 0.6 % so it beats, add 5 Hz vibrato + 6 Hz tremolo, toll on each failure a semitone lower and longer, over a faint hum beating at 1.6 Hz.

## Showreel in real CSS 3D at 1080p60 (2026-10-04; film `film11/`)
- **One clock for picture and sound:** `film11/timing.js` exports `BPM/BEAT/CH/EV`; `film.js` (browser) and `score.mjs` (Node) both import it, so every flash, slam and impact is the same number. At 144 BPM one beat is exactly 25 frames at 60 fps, a bar is 100 frames, 15 bars = 25.000 s.
- **3D stage:** `perspective` on a full-frame shell, one zero-size camera node at the centre (`transform-style: preserve-3d`), children placed with `translate3d/rotateX/Y/Z`. Move the *camera node* (orbit, dolly, push-through), never the children, for a cinematic move.
- **Extruded type:** 26–30 copies of the same text stacked on `translateZ(-i·step)` with dark side colours and a gradient front copy; add a mirrored, faded copy under it for the floor reflection.
- **Flip cards:** `rotateX` 0→180 on a `preserve-3d` card with two `backface-visibility:hidden` faces; fit text by measuring width and scaling the font; morph icons by cross-fading old/new SVG paths while the card turns.
- **Cylinder ring:** N cards at `rotateY(i·360/N) translateZ(R)`; spin the group, push the camera through it on a beat with speed-line canvas.
- **Kinetic type:** `slam()` = spring scale from 1.6 with blur, letters of one `.line` keep a single opacity so the text gate reads it; camera shake is a small decaying hash-noise on beat hits.
- **Latin + Arabic in one line breaks bidi:** split into two `.line` elements (rtl / ltr), give ltr lines a `margin-inline-end` between words.
- **Parent before children:** a background appended after a 3D rig covers it; insert it first.
- **Music for a showreel:** drop only one beat before the biggest chapter, never a whole bar (a 0.8 s hole read as a bug); soft-limit the mix with `tanh` before normalising so the master can reach −14 LUFS without pumping.
- **Cost of CSS 3D in headless software rendering:** ~200 stacked text layers plus `drop-shadow` filters and a masked mirror made one frame take > 16 s and the capture gave up. Keep a scene under ~70 extruded layers, put glow on a layer as `text-shadow` (no `filter` inside `preserve-3d`), use few far-spaced layers for a faint reflection and `display:none` anything at opacity 0. Bisect with `node lib/render.mjs video <film> --t0 --t1 --workers=1`.

## Real 3D architecture showreel (2026-10-07; film `film12/`, Three.js 0.186 on software WebGL)
- **Measured plan → 3D:** read wall lines off the owner's plan screenshot (px → m from the ruler, 66.6 px/m), store walls as `[x0,y0,x1,y1,thickness,openings]`, split each wall around doors/windows into pieces; a window piece is a sill (≤ 0.9 m) + a glass box above. Each piece is a `BoxGeometry` translated up 0.5 so `scale.y` = wall height; materials array `[side,side,cap,side,side,side]` gives the dark cut top the app shows.
- **Wall rotation:** plan direction (ux, uy) maps to world (ux, −uy); `rotation.y = atan2(uy, ux)`. (The sign error put every wall at a mirrored angle on the first try.)
- **Herringbone parquet without an image:** staircases of one horizontal (L×W) and one vertical (W×L) plank at (nW, nW); staircases repeat at (L, −L); period 2L in both axes (L = 4W = 128 px → 256 px tile). Seed plank tint by the plank's position modulo the period so the tile is seamless; rotate the texture 45° in UV.
- **Finish wipe in 3D with no shader:** three copies of floor/wall materials with clipping planes driven by two sweep positions (A keeps x > s1, B keeps s2 < x < s1, C keeps x < s2; `renderer.localClippingEnabled = true`); furniture gets its own material per part and flips palette when the sweep passes its centre, with a 7 % pop.
- **Drop + squash:** fall with `inCubic` over 0.3 s onto the beat, then `sy = 1 − 0.2·e^(−k/0.1)·cos(30k)`, `sxz = 1 + 0.45·(1 − sy)`; a radial-gradient contact shadow fades in with the fall (no shadow maps on SwiftShader).
- **Tile cascade:** one `InstancedMesh` of 130 floor tiles; each tile's spring starts at `0.045 s × distance from centre`, flipping from 80° and rising from −1.2 m.
- **Camera as springs:** azimuth, elevation, distance and target X/Z are separate `springTrack`s keyed on the beat (retargets keep momentum); `camera.setViewOffset(W, H, 0, −150…−260, W, H)` keeps the subject under the copy band on a 9:16 frame. DOM labels sit on 3D points with `Vector3.project(camera)` (the view offset is included).
- **Cost:** 600 frames 1080×1920 with ~400 meshes, three workers on 4 cores: 1.4–1.7 fps, 7.4 min render; text read-back 1.6 min.

## 3D stadium + 2D chalk/HUD (2026-10-07; film `film13/`)
- **Stadium kit:** pitch = one 2040×1360 canvas texture (18 mowing stripes, FIFA line set, grain); stands = open `CylinderGeometry` frustums with `BackSide`, scaled 0.72 in z for an oval, crowd canvas as map + emissive map; phone lights = three `Points` sets twinkling out of phase; six floodlight banks = lamp-disc grid (fog off) + glow sprite + horizontal streak sprite + additive open cone; `FogExp2` thins as the lights come on.
- **2D → 3D lift:** each pass is a `QuadraticBezierCurve3` whose control height is multiplied by a lift factor; the `TubeGeometry` is rebuilt only when (lift, draw progress) changes and drawn with `setDrawRange` in whole tube segments; a cone rides the head with `quaternion.setFromUnitVectors(up, tangent)`.
- **Ball:** equirect canvas texture with dark patches where the direction is within ~15° of an icosahedron vertex; trail = 22 additive sprites placed at `ballAt(t − k·0.018)` (pure in t), faded by the distance travelled.
- **Goal:** wireframe net plane whose vertices bulge by a Gaussian around the impact point × a decaying sine; 260 ballistic spark points from fixed seeded velocities; SVG rays from the projected net point; a 0.09 s white flash.
- **Bullet-time replay:** `ballAt` maps 10.0–10.3 s back along the shot parameter (rewind) and holds it; the camera orbit is blended in with a weight; SVG rings are sized from the ball's projected radius and the remaining trajectory is projected to an SVG polyline every frame.
- **Footage in 3D:** pre-extract frames to JPG, load them all as textures in `init` (registered with `window.studioWait`), pick `hostTex[floor((t − t0)·24·speed)]` per frame on a `MeshBasicMaterial` (fog off, `toneMapped: false`) — deterministic, no `<video>`.
- **Up vector for top-down shots:** blend `camera.up` between (0,1,0) and the attack direction with the same spring as the shot keys; a straight-down `lookAt` with up = (0,1,0) is degenerate.

## 2D football graphics kit (2026-10-07; film `film14/`, pure DOM/SVG, 150 BPM)
- **150 BPM = 12 frames per beat at 30 fps:** bar 1.6 s, 16th 0.1 s; 12.5 bars fill 20 s, the last half bar is the ring-out + final whistle.
- **Vector football:** circle + five edge pentagons + a centre pentagon (`BALL(r)`); bounce = parabola per beat with squash `1 − 0.28·e^(−Δt/0.04)`; a kick through the lens = scale 1→26 with `inCubic`, the next scene opens as a growing `circle()` clip from the same point.
- **Chalk board:** dark-green radial field + a half-resolution canvas of chalk dust and eraser smears in `screen` blend; lines and arrows are `pathLength=1` dash reveals; formation morph = per-player lerp between two coordinate tables; the "ball" is a glowing dot riding the same quadratic arrow paths.
- **One shirt, many teams:** a single SVG shirt (body, sleeves, clipped stripes, collar/cuffs, shading gradient) recoloured per team while `scaleX` passes through 0 (the flip hides the swap); team field = diagonal gradient + moving stripe pattern + an outlined marquee of the name.
- **Slot-machine score:** digits show `floor(hash(card, frame, d)·10)` until their landing 8th, then the real score with a decaying bounce; real results only, sourced in the BRIEF.
- **Analysis without fake numbers:** canvas heat map from noise-driven radial blobs (additive), pass network as dash-revealed lines with pulsing widths, a radar polygon morph, a ring fill and a ball on a dashed run path — no labels; a match clock is the only number.
- **Crowd chant hook (score):** 6–8 detuned saws per note through three vowel formant band-passes ("o" 470/820/2600 Hz, "a" 730/1090/2440 Hz), ±15 ms timing jitter, octave-down voices, wide pan — reads as a stand singing.
- **Recorded orchestra sampler (film14 v2, `film14/score.mjs`):** VSCO 2 CE (CC0) files in git-ignored `assets/audio/vsco/`; parse PCM WAV chunks, pick the nearest recorded note, resample by `sr/SR · 2^(Δ/12)` with linear interpolation, cut sustained samples at the note length with an exponential release; rolls are faded in so they END on the downbeat. Arrangement: brass fanfare (trumpet sus+stac, horns an octave below), trombone/horn pads, violin+viola spiccato 16ths with cello 8ths, timpani on the bar, crashes on chapter downbeats, under an EDM kick/sub/supersaw bed.
- **Person in front of a graphic:** `rembg` (`u2net_human_seg`, model from GitHub releases) → RGBA WebP per frame; stack plate → title → cut-out; a 2× `minterpolate` slow motion of the plate first.
- **Logos from the owner's screenshots:** crop each crest, flood-fill the flat background from the borders (tolerance ~26), feather the alpha, 4× Lanczos + unsharp; keep a raster photo card when keying would damage the mark.

## Spec-authored sculptural showreel and Windows Studio Engine (2026-10-04)
`studio-engine/films/form-function/spec.json` + brand.json are the film; CASE_STUDY.md explains the architecture and evidence. `studio-engine/lib/ribbon.js`: 100 longitudinal segments x 9 width bands, per-face directional shading, depth sorting, analytic absolute-time rotation; odd-twist seam reverses width. CPU Canvas is deliberate on this memory-limited machine. Parameters: radius, width, twist, phase/fold, tilt, speed, palette role, layout/count. `modules.js` cursor points and clickAt drive a deterministic gesture; target shape morph uses the same beat.
`player.js`: transition='wipe' clips the incoming scene over 0.4 s; predecessor post=0.4 carries its sculpture. Text out=7.2 beats clears before the boundary. vignette=false preserves a clean flat palette. `run.mjs` forwards spec.creative and per-scene craft into the generated production plan.
Windows: use fileURLToPath(import.meta.url), never URL.pathname; list files with readdirSync, not shell ls. Literal #rrggbb scene backgrounds feed the contrast lint. A failed build stops before prior-take discovery.
Mandatory Chrome launcher: its new --studio-cdp-port 9333 --studio-profile <dedicated-path> mode launches a separate production profile on the interactive desktop. Original URL behavior is preserved and backed up in local takes/launcher-original.py. Set STUDIO_CDP_URL=http://127.0.0.1:9333 for every production command. Studio closes only isolated CDP contexts; one browser job at a time. Render through studio.mjs build.
Targeted verification: node --test --test-isolation=none studio-engine/test/engine.test.mjs studio-engine/test/ribbon.test.mjs. This avoids the sandbox's child-test-process EPERM without changing test assertions. No slow test suite was run.


## Studio Engine review fixes (2026-10-04)
`studio-engine/lib/pipeline.mjs` centralizes hold spans, gate failure collection, numeric new-take discovery and measured-final share validation. `spec.mjs` deep-merges format overrides and forwards supplied-media dependencies/rights; positive musicOffset trims, negative pads. Input errors block before capture; text and sync/motion failures return failure. Zero eligible hard-hit events explicitly remain UNCHECKED.
Asset libraries constrain IDs/cache filenames, resolve supplied paths from the film folder, hash changed supplied files and commit manifests atomically only on changes. Narration transcript caches hash voice contents and tool source, invoke absolute tools/live.py through PYTHON, and validate the probe. No Whisper run was needed for process-stub regression checks.
`platform.mjs` bounds STUDIO_WORKERS by memory/CPU/request limits. `cdp.mjs` bounds HTTP/WebSocket startup and cleans up failed private session setup. Scene cuts remain opaque at their first frame; fades/wipes retain backing coverage. Morphs inherit geometry and analytically evaluate interrupted retargets.
Focused check: `node --test --test-isolation=none studio-engine/test/review.test.mjs studio-engine/test/engine.test.mjs studio-engine/test/ribbon.test.mjs test/platform.test.mjs test/options-cache.test.mjs test/pipeline.test.mjs`. No slow suite/full render. Details and limits: CODE_REVIEW_2026-10-04.md.

## Voxel motion-graphics showreel (film 15, 2026-10-08)
- **Cube engine (`film15/voxel.js`)**: `makeVoxels({img, src, dest, cell, order, start})` samples an RGBA image on a grid (box-filtered downscale), keeps cells with alpha ≥ 0.5, precomputes three face colours (top +34 %, side −38 %) and seeded scatter/spin/delay per cube. `drawVoxels(ctx, V, {p, e, ext, ox, oy})`: `p` assembles (per-cube delay from `order`, ease-out-cubic, spin while far), `e` bursts outward from (ox, oy) with gravity, `ext` is extrusion — feed it the bass band for music-reactive relief. ~12 k cubes/frame is fine in canvas 2D. Text: rasterise with canvas `fillText` (browser Arabic shaping) → `alphaBBox` → cubes; cross-fade to the real DOM title on the downbeat so the final title is crisp.
- **Cube football**: lattice shell r = 292, cell 26, icosahedron dot test for black patches, rotate per frame, perspective 1/(1−z/2200), sort by z, skip back-facing cubes.
- **3D cube pitch (`film15/pitch3d.js`)**: pinhole projector `proj(x,y,z)` from azimuth/elevation/distance; painter's sort per tile; draw only the visible side faces (camera position vs box). Pitch-control = nearest-player distance difference per tile → tint + height; 1134 tiles × 22 players per frame is cheap. Drop-in with bounce, markings drawn by progress along cumulative length, offside as a translucent wall, pass trails as lifted arcs.
- **Audio-reactive equalizer from the real mix**: `score.mjs` FFTs (2048, Hann) the final mix at 30 fps into 32 log bands (50 Hz–12 kHz), normalises each band between its 8th and 97th percentile and writes `data/spectrum.js`; picture imports it. Use `pow(v, 0.7)` so quiet tails stay visible.
- **Lookahead limiter** in JS (sliding minimum over ±3 ms, 90 ms release) before a soft clip took the mix from −4 dBFS-peaks/−16.7 LUFS to −14.2 LUFS without true-peak trouble (−3.5 dBTP after mastering).
- **Comic-ink photo**: blur 1.1 px → luminance contrast ×1.8 → white above 0.64, ink below 0.30, 2-px halftone checker in between, alpha from the person matte; inverted copy for negative flashes.
- **Transitions as clip paths**: iris (arc), venetian blinds (rect union), cube-wipe (grid of scaling squares with `easeOutBack`), whip (translate both scenes + streaks), flash (white ±2 frames). The incoming scene draws with negative local time so its heroes start assembling inside the clip.
- **Plates in code** (`film15/plates.py`): MediaPipe selfie-multiclass for people, grabCut + colour rules for a trophy, colour key + flat colour for a logo; needs `libegl1` on Debian.

## One hero container through a whole film (film 18, 2026-10-08)
`film18/film.js` → `HERO` is a list of anchors `{ t, f(t), cfg }`; `heroSeg(i, t) = lerp(heroSeg(i-1, t), HERO[i].f(t), springStep(t - HERO[i].t))`. Each anchor may be a live function (the logo's copper bar at the current zoom, a progress bar that grows per paid cell), so the container follows moving targets and still retargets with spring momentum; pure in t. Properties: cx, cy, w, h, r, rot (a bar becomes a vertical laser by turning 90°, not by a squashed "T"), hot (colour), glow. Labels live inside the container and fade by time.
- **World inside the tile:** the next scene's root is clipped to the growing tile rect (`clip-path: inset(... round r)`) and sits just under the mark's bars, so the dive shows the new world inside the logo; the reverse (a full-frame tile shrinking into the logo) closes the film.
- **Rising level transition:** `clip-path: path()` with a sine-wave top edge climbing the frame (numbers chapter).
- **Text that leaves the frame:** set `visibility: hidden` on a scene's `.line` elements while it is flung, dived or pulled away; the text gate ignores them and the eye cannot read them anyway.

## Four-questions showreel-ad (2026-10-08; film `film16/`)
- **Ball on a ruled page:** `ballAt(t)` in `film16/kit.js` is a closed form of t: a parabola between floors with stretch along the fall (`1 + 0.16|1−2u|³`) and a 0.12 s contact squash anchored at the floor; each landing time is also the time a question is born, a kick, a pitched note and a camera shake (`timing.js T.hop`).
- **One list for picture and sound:** the 119-dot student field, its 82 present dots and each dot's lit time live in `timing.js` (`PRESENT`, `dotLit`, `litList`); the canvas draws them, the counter counts them, the score plays one bell per dot (pitch rises with the wave).
- **Container morph chain:** dot → card (scale from 0.04) → button (follows the card's scale) → circle → dot flying to the field centre. Fix learned: scale the button with the card about the card's centre, or it pops in at full size.
- **Thermal printer:** paper `translateY` fed in 14 steps (`(⌊v⌋ + easeOutCubic(frac)) / 14`) under a clip window whose bottom is the slot; one tick per step in the score.
- **FLIP sort with springs:** rows keep their DOM node, `top = lerp(i, final(i), spring(t, start + rank·0.045)) · rowHeight`; dues light up one by one (the counter counts them) before the sort.
- **Circle reveal from a UI element:** `clip-path: circle(r at x y)` on the incoming scene's root, centred on the clicked moon icon; the night scene is a different world, not a filter.
- **Chips → tiles → one point:** morph size/radius with `ioQ`, crossfade the mini and big content while the background passes through an intermediate colour (no grey mid-state); then everything converges on a bright core and the logo tile blooms from it.
- **Phone-band presence:** `bp 1500 Hz Q 0.45` copy of the music added at ×1.1 and sub 0.8 → 0.62 took the phone loss from −10.2 to −6.2 LU.


## Motion numbers: springs, subframe blur, speed graph, GIF timing, beat grid (2026-10-11; source: an external motion-design article; used in film 22)
- **Spring by one number, the damping ratio** `ζ = c / (2·√(k·m))` (c damping, k stiffness, m mass). 1.0 never overshoots; 0.7–0.85 premium; 0.4–0.6 playful; < 0.3 cartoon. Remotion's default (m 1, c 10, k 100) is ζ 0.5; react-spring's (tension 170, friction 26) is ζ ≈ 1.0. Closed form for ζ < 1, so any frame renders alone: `ω = √(k/m)`, `ωd = ω·√(1−ζ²)`, `x(t) = 1 − e^(−ζωt)·(cos(ωd·t) + (ζω/ωd)·sin(ωd·t))`. Position and size may overshoot; opacity and colour never (clamp them).
- **Motion blur from subframes (180° shutter):** for output frame n at fps f, render S subframes at `t = n/f + (i/(S−1) − 0.5) · 0.5/f`, i = 0…S−1, convert each to linear light (`c ≤ 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4`), average, convert back. **Implemented:** `config.subframes = S` in a film's config → `lib/render.mjs` captures S frames per output frame and `shutterFilter` averages them in ffmpeg (16-bit, gamma-2.2 approximation of linear light). Film 22: S = 4, ~2 min for 300 frames at 1080×1920 on 3 workers. Cost is S× capture time; keep S = 4–8 and only where motion is fast.
- **Speed graph:** because every position is a pure function of t, sample the hero's position per frame in Node (no browser) and plot the distance moved per frame. A flat line means linear motion; a vertical jump means a pop or a missed ease. Pair it with the onion-skin check (even spacing = robotic).
- **GIF frame delays are centiseconds:** 24 fps (41.7 ms) cannot be stored exactly; all-4 cs runs 4 % fast. Use 4,4,4,4,4,5 cs per 6 frames (exactly 0.25 s); for 30 fps use 3,3,4 cs per 3 frames. Measure the total GIF duration after export and fix per-frame delays with gifsicle if it is off.
- **Beat grid without drift:** `frame(b) = round(b · 60 / BPM · fps)` from time, never `frame(b−1) + round(fpb)`. At 128 BPM and 30 fps (14.06 frames/beat) adding a rounded 14 drifts 2 frames by beat 32. Cut on the beat, change layout on the bar.

## Orange-cursor hero + terminal UI in 10 s (2026-10-11; film `film22/`)
- **One cursor, ten jobs:** `motion.js hero(t)` hops between waypoints (spring ζ 0.6–0.7, arc bow, stretch along velocity) — problem cursor, window seed, typing caret, step bullet, edit marker, test dot, wipe origin. `speedgraph.mjs` prints per-frame distance and flags linear runs/pops.
- **Container morph:** the terminal window grows out of the cursor's rect with ζ 0.8; its content is a full-stage layer clipped by `clip-path: inset(... round r)` to the live window rect.
- **Typing shared by picture and sound:** `CHAR_T` (24 chars/s, +45 ms after each space) is the single list the picture counts characters from and the score places one tick on.
- **Diff fix:** strike grows left→right, the green line is clip-revealed behind a flat 10 px orange front (no glow).
- **A caption that must stay inside the safe band:** put it on the stage root, not in the scaled camera layer, and keep centre ≤ 1212 px for 28 px Arabic (its line box is taller than the glyphs).
- **Hold the typing beat alive:** a continuous camera push (1.00→1.065 over the typing) cleared the frozen-span gate that tiny text changes did not.

## One page that becomes a product window (2026-10-14; film `film23/`)
- **Morph chain for one container:** keep a list `[t0, chapterRect, ζ, ω]` and spring from the previous rect to the next (`film23/motion.js winRect`). Content for each chapter is authored in that chapter's rect and *follows* the live rect with `translate + scale` around the rect centre, so overshoot carries the content instead of leaving it behind.
- **Text lines → badges:** each grey line of the page springs (ζ 0.62, ω 15, staggered 0.05 s) to a 26 px badge with a 70 px arc lift and speed blur (`|Δp|·240·0.4`, capped 5 px), colour mixing from grey to the unit colour on the click. Reads as "the page's content became the structure".
- **Feathered theme flip:** reveal the dark (or light) world with `mask-image: radial-gradient(circle at toggle, #000 r, transparent r+140px)`, r growing over 0.75 s (out-cubic). A hard `clip-path` circle bands into rings under 4 subframes. Drive each element's theme from the radius at *its own distance* from the toggle (window ≈ 420 px, copy column ≈ 1250 px), not from a timer.
- **Mosaic and implosion:** 41 tiles pop in staggered 8 ms each, light in reading order over 0.75 s (one pentatonic tick per page in the score), then fly to the logo with a start delay proportional to distance (0.18 s across the frame), in-cubic over 0.36 s, scale to 0.18, small alternating rotation, blur peaking mid-flight; the logo tile pops whole on the drop.
- **Row → card:** the clicked list row springs (ζ 0.78) into the full card rect while the other rows fade; the card's content fades in only after 60 % of the morph.

## A web page as a 3D set (2026-10-15; film `film24/`)
- **Capture:** Playwright at the target width, device scale 2, reduced motion; hide chrome (top bar, sidebar); mark floating pieces with `data-layer`; screenshot the page in 2048 px tiles with pieces hidden, then each piece on transparency with padding; write `capture/layout.json` (page size, tiles, piece rects). Lock the page before timing anything.
- **Scene:** one textured quad per tile on a gradient floor, each piece its own quad at its height, drawn lowest first with no depth buffer; rounded-rect mask in the shader; pieces fade into the haze colour before going transparent.
- **Camera:** look-at point on the page, tilt θ from straight down, distance D, focal F. Screen y of a page point = `576 + F·cosθ·a / (D − a·sinθ)` with `a = py − ly`; pin an edge at a screen row by solving for `a`. Speed curve integrated in a 1/2000 s table so position is a pure function of t.
- **Depth of field:** MRT scene target (RGBA8 colour + RGBA16F coc/depth), 40-tap golden-angle gather, LOD matched to blur, and a reach rule so far taps never smear over nearer ones. Near blur strong (75·Δz/z), far blur weak (6·Δz/z).
- **Motion blur:** sum the subframes' scene colour (linear) and coc/depth, then run depth of field once (`film24/film.js sumInto` + `dofInto`). Long frames on CPU WebGL need `STUDIO_SHOT_TIMEOUT` (ms) above the default 4 s screenshot wait.
- **Check:** `python3 film24/flowcheck.py preview.mp4 flow.csv` — Farneback flow on textured pixels of a fixed band: cruise speed, dips, zoom-in frames.

## Director's kit for any model (2026-10-16; `ANY_MODEL.md`)
- **Plan:** `node studio.mjs director plan <film> --placement=reels --duration=15 --brand=… --cta=… --problem=…` → hook 4–8 beats, chapters of 6–8 beats (idea on a flash drop; proofs rotate card+icon · cursor-click button · full-frame wipe), payoff 6–12 beats with hold + breathe; one hero (`hero` key, ids `hero-N`, `morphTo` chain, constant colour — a colour morph between hero states passes through grey).
- **Critic:** `director review <film> [--frames] [--json]`: pass 1 · warn ½ · fail 0 → score /100; FAIL blocks. Rules: hook-2s, payoff, one-action, one-hero, one-idea, read-time, type-size (Arabic ≥ 34, Latin ≥ 26), copy-budget (2.2 words/s), reel-band (copy above y 0.65), two-families, transition-variety, no-template, scene-length, settled-end, taste-guard, music-hook, drops, numbers-sourced, no-placeholders, director-brief, lint (+ frame-* rules with `--frames`).
- **Eyes:** `director inspect <film | filmNN> --times=…` → per time: focal, balance, text boxes with size/colour/contrast on what lies beneath, findings, and a character map (T text · # shape · o outline · @ image · * vector · : canvas · + safe corners). Works on hand-written films via `config.mjs`.
- **Storyboard lint + taste gate (2026-10-16):** `node studio.mjs storyboard <film>` before code (subject = shot.subject / craft.subject / craft.hero / craft.scale; action = purpose; `craft.oner` exempts a deliberate long take). After the render: `node studio.mjs taste <mp4>` — 12 fps, 320 px grey, subtitle band masked; cut = pair diff ≥ max(8, 3·median+2); fast pair ≥ 9; blank frame = edge pixels (|dx|+|dy| > 24) < 0.2 %, run ≥ 0.3 s away from cuts and the first/last 0.5 s.
- **Style cards (2026-10-16):** `styles/<slug>/STYLE.md` + `styles/index.json` (brand tokens incl. `accentHi`); `director plan <film> --style=<slug>`. Direction rules: camera-variety needs min(4, scenes − 1) distinct moves (`craft.camera`, else read from `camera.from/to`, lockup orbit, ring push, wipe, breathe); breath-before-peak = the scene before the last drop has music `build`/`breath`; read-hold = letters ÷ 15 + 1.5 s (≥ 1.8 s); not-the-demo compares six fingerprints with `films/aixhr`, `demo`, `form-function`.

## Web: animated static sites from site.json (2026-10-16; `web/WEB.md`)
- Reveal: `@supports (animation-timeline: view())` → `animation-timeline: view(); animation-range: entry 0% entry 100%`, else IntersectionObserver (`rootMargin: 0 0 -12% 0`) adds `.in`; blur 8 px + 28–40 px rise; words split on spaces with 70 ms stagger.
- 3D ring: cards `rotateY(i·360/n) translateZ(r)`, r = clamp(200, 0.38·width, 520), opacity 0.25 + 0.75·front, blur on the back half, drag velocity with 0.95 decay, arrow keys step one card; section `overflow: clip`.
- Check thresholds: overflow vs `visualViewport`; contrast 4.5:1 (3:1 for ≥ 24 px or bold ≥ 18.66 px); text ≥ 14 px; taps ≥ 44 px below 900 px wide; weight ≤ 700 KB before photos.

## Named moves from the move library (2026-10-18; `library/README.md`)
- Find: `node studio/studio.mjs moves search <words>` (English, Arabic, Japanese; both libraries) → `moves show <#id | technique-id>`.
- Place a Motion Prompt card: `drawCard(ctx, pack, no, u, { x, y, scale })` (`lib/mpcard.js`); `u = holdU(t - start, uHold)` for an entrance that stays, `loopU(t, cycle)` for a loop; cards are 539×208 (ui 542×191), cycles 4.5–9.4 s. Photo cells #105/#106/#111 cache scratch canvases on first call: `drawCard` warms every cell across its cycle first, so slices rendered in fresh browsers match.
- Plan: `moves draw --format=<launch|feature|loop|sting|walkthrough|vertical> --seconds=N [--energy=calm]` → about one technique per 3.5 s calm (2.5 s otherwise), weights role (workhorse 3, accent 2, signature 1) × proof (1 + evidence/4, ≤ 3) × energy fit; calm never draws a high-energy entry; one signature move (two from 10 picks). Log the seed.

## Quality bar from the motion-director prompt (2026-10-17; QUALITY_PLAYBOOK §10)
- facts.json: `{ "claims": [{ "id": "c1", "text": "…", "source": "https://…", "sentence": "exact sentence" }], "copy": ["tagline", "CTA"] }`; element `"fact": "c1"` (or `["c1","c2"]`). Lines are matched to claims/copy after removing tashkeel/tatweel and extra spaces; a tagged line may paraphrase, but each number it shows (Arabic digits read as Latin) must appear in the claim's text or sentence. MCP: `spec_save` takes `facts` and writes facts.json.
- Edit pace: per scene, change times = 0, end, every element `at`/`out`/`clickAt`/`pushAt`/`implodeAt`/`midAt`, `morph[].at`, `items[].at`, `lines[].at`, `points[].at`, `times[]`, cards steps (beats × 60/bpm); longest gap > mode max + 0.05 s → warn. Scenes with `hold: true` or music `breath` are exempt; more than two of them → warn.
- Sound-off sheet: `ffmpeg -i share.mp4 -vf "fps=2,scale=270:-2,tile=8x8" -an -frames:v 1 sheet.png` (one sheet per 32 s).

## Web taste lights (2026-10-19; `web/lib/check.mjs`)
- Headline lines = round(box height ÷ computed line-height) for h1/h2 at 390/820/1440. Typefaces = first family of every text node outside code/tables/forms/`[data-ui]`.
- Untinted neutral: max−min channel < 6 on a background covering ≥ ¼ screen (not white, not near-white) or pure #000 text. Grey on colour: neutral text (40–215) on a ground with chroma > 60.
- Bounce: any `cubic-bezier` y value outside −0.05…1.05 in transition/animation timing. Long line: p/li/blockquote > 120 characters and width ÷ (0.5 em) > 95.
- Blank stretch: merge the document-y spans of text, media, buttons and scroll scenes (`[data-steps]`, `[data-ring]`); any gap > ½ screen height.
- Hero media: on-screen area of img/video/canvas/svg/ring larger than 50×50 px in the first desktop screen ÷ screen area.
- Audit compare: each light carries `n` (findings count; KB for weight; shortfall for typefaces > 2, moving < 8, hero media < 40 %). A colour step decides; within one colour a larger `n` is worse (weight: > 10 % larger).
## Borrowed recipes from the ten-repo toolkit (2026-10-24; `toolkit/README.md`)
- **Sharp UI text in 3D (video-shotcraft Q2):** Chromium rasterises a 3D layer at its layout size and then scales the bitmap, so a push-in blurs text whatever the depth of field. Enlarge with the layout-level CSS `zoom` property instead of `transform: scale()` and convert the camera offset (`tx = W/2 ÷ zoom − cx`); capture pages at deviceScaleFactor 2 and hero elements at 4×; cross-fade 6 frames from the low-res plate to the hi-res one. Debug order for soft text: capture scale → rasterisation path → scaling method → only then the camera.
- **Readable size in rendered pixels:** caption cap ≥ 5.2 % of frame height (≥ 56 px at 1080 p; 60 px is the safe step), helpers ≥ 3 % (≥ 32 px); effective height = font-size × every ancestor scale × cos(rotY) in 3D. Check by shrinking a frame to 480 px wide.
- **Beat budget (shotcraft R4):** treat any whole-frame hit (frame scale pump, shake, flash, negative frame) like a slam: ≤ 3 per film on the strongest hits, ≥ 16 beats apart; a pump run ≤ 4 beats, once per film; a kick list is a candidate pool, not a trigger list.
- **Mass entrances (shotcraft R2):** many similar elements arrive faster and faster on a physical metaphor (dealing cards), then the full board rests 0.5 s before the next beat; brand marks hold ≥ 1 s after landing (R1).
- **Arabic per-letter animation (lesson from Remotion's agent skills, written in our words):** prefer word or line units. When letters must move, split into units the browser can still join: marks (harakat) stay with their letter, lam-alef stays one unit, runs of digits/Latin stay one unit, and put a zero-width joiner (U+200D) on each side of a unit whose neighbour connects (right-joining letters such as ا د ذ ر ز و connect only to the previous letter; ء connects to neither), so each unit is drawn in its connected form. Set `dir="rtl"` on the line: inline-block words are bidi-neutral and an unset base direction prints the sentence backwards; decide the direction by counting RTL words, since Arabic lines often start with a Latin brand.
- **Design system in one command (UI UX Pro Max):** `node studio/studio.mjs web system "<product, industry, audience, mood>" --site=<site>` → pattern, style, 16 colour roles with contrast-checked "on" colours, type pair, effects, anti-patterns; swap its Latin font pair for an Arabic-capable one before DESIGN.md §B.
- **Shot recipes with numbers:** `moves search <words> --library=shotcraft` → a card's parameter table is at 30 fps (frames) and its pitfalls are client rejections; keep the numbers, change content and colours, write the card name in the LEDGER.

## Open-source checks (2026-10-24)
- **Easing is not physics.** In `examples/physics-study` the same box, sphere and stack drop twice. `ease.outCubic` / `ease.outBack` overshoot and stay one rigid group. The Rapier bake (fixed 1/120 or 1/240, then `sample(t)` per frame) lets the crooked stack topple. Two bakes of the same drop hashed `627898d4c31116cd`.
- **Satori Arabic.** The cover `بكسل بلس` / `استوديو` / `فيلم يُصنع بالكود` came out with joined letters, right alignment, the gold bar on the right and the mark at the bottom right. Arabic stays on Satori. A Chromium side-by-side was not run.
- **Whisper on music.** A 14.7 s music screen recording, faster-whisper 1.2.1, Systran tiny, VAD off, came back as "Thanks for watching!". The same file with Silero VAD on (bundled; no download) and the WAV decoded in Python returned 0 words (av 19.0.2 was installed, and was not used). Leave `vad_filter` on.
- **Motion Canvas under Vite.** `@motion-canvas/vite-plugin` and `@motion-canvas/ffmpeg` 3.17.2 are CommonJS. A default import is not a function until the config unwraps `.default`, or Vite reports `motionCanvas is not a function`. There is no headless CLI.

## UI showcase loops and landing pages (2026-10-25; `toolkit/design-to-motion`, `toolkit/landing-page-design`)
- **Empty → loaded → story → rest:** a UI showcase opens on the empty state (background, plus the joined surfaces of an app frame), loads in reading order (containers 80–90 ms apart, items 30–80 ms, ~2–2.5 s total; rise 10 px + blur 4 px → sharp, cards 24 px + scale 0.985 + blur 6 px), then each visual acts out its job (a stack receives an item, a chart is scrubbed, a prompt is retyped), offset per card, and returns to the exact design before the loop dissolves (12 s cycle default).
- **Four frame checks for a seamless loop:** seam (first frame of the window = the frame one cycle later), empty beat (every reset frame = the frame before start: catches JS state that did not reset), rest (last frame before the dissolve = the still design), overflow (pixels outside the containers' real rounded shapes never change during the stories). All four are ffmpeg PSNR comparisons on exported frames.
- **Never `scale(0)` an object;** only lines and bars grow from zero (they draw). Data bars fill like progress (left-to-right clip-path, 0.7–1.1 s, in-out). No loading lines that are not in the design.
- **Tagline word reveal (landing pages):** one two-line benefit statement, its own section below the hero; words go from ~30 % to full colour one at a time in reading order as they cross a trigger line, ease-out, IntersectionObserver (never an unthrottled scroll listener). Arabic: by word.
- **Landing page order:** headline (outcome + audience) → subheadline → one CTA (verb + what they get) → one proof signal → hero visual; then problem→solution, 3–5 benefits, 3-step how-it-works, proof beside the claim, FAQ, risk reversal, the same CTA again. Build and review one section at a time.

## Poster-grid music video (2026-10-25; owner post by Kōda, three prompts run on Claude Opus; written in our words)
A square (1:1) music video whose length equals the track's. The frame is cut into near-square cells by thin grey lines (1–2 px, ~40 % grey),
and the **source footage stays one continuous, recognisable picture across the whole grid**: each cell shows its own crop of the same frame,
so the eye still reads one scene. Footage shorter than the music (15 s clip, 40 s track) is stretched by the cells' own time play, never by a slow-down.
- **Centre anchors the story:** the middle ~6 cells play the footage in sync, each with one distinct treatment (duotone, posterise, halftone,
  edge/ink, RGB split, invert). The outer cells vary independently. Effects enhance the footage, never replace it.
- **Three variants, one per film:**
  1. *Poster Grid* — dense, evolving layers in the outer cells: typography (a title word set big across 3–4 cells, small cell labels and
     timecodes), icons/reticles, flashes; bursts on the beat.
  2. *Style Infection* — a transformation starts in one cell and spreads to its neighbours like a wave (chain reaction over 4–8 cells on
     consecutive 1/8 notes), explodes, then resets on the bar line to reveal the plain footage beneath. Bold but always temporary.
  3. *Temporal Mosaic* — the outer cells play the footage at other times: echoes (cell n = t − n·Δ), stutter repeats, reversals, freezes on
     impacts; the centre stays in sync so the action remains identifiable inside the controlled chaos.
- **Build:** a cell = clip-path rect over the full-frame footage layer (same stage coordinates), its own `t` offset and filter; beats from the
  track (`studio.mjs` audio tools / skill `audio-forensics`, one grid for picture and sound); seeded choices per cell (`hash(cell, bar)`).
- **House limits:** this is "controlled chaos" — use it only when the owner asks for a high-energy music piece or a reel teaser; the
  beat budget still applies to **whole-frame** hits (≤ 3 per film), per-cell bursts are free. Only footage and music we have the right to use
  (Openverse first, licence in the LEDGER); text in Arabic is split by word, never by letter.

## Text → hand-painted short (2026-10-25; `studio-engine/story.mjs`, `studio-engine/lib/painted.js`)
- **One line = one painted scene.** The author's line breaks win; a paragraph splits at sentence ends (. ! ? ؟), long sentences at commas, ≤ 14 words a line. Words choose the composition (rain → storm sky without sun, road → a walking figure on a path, sea, mountain, night → moon and stars, sunset → dusk palette); the sky carries over from the previous line.
- **Hand-animation boil:** paint each drawing into cached layers (far / mid / near) 12 times a second with fresh seeded edge jitter; every video frame only composites the layers with a slow parallax drift (far 0.25, mid 0.6, near 1) and a 6 % push-in, then multiplies a paper grain shifted per drawing. Drawing at 12/s and moving at 30/s keeps the hand feel without a stuttering camera. Weather (rain, snow, birds) moves continuously on top.
- **Looks as brushes:** watercolour = several low-alpha passes + soft pigment blooms (dark blooms ≤ 0.11 alpha, or large areas read as holes) + a darker edge; oil = opaque base + short thick strokes at varied lightness; crayon = a light fill + diagonal hatching re-scribbled per drawing; ink = greyscale washes + black outlines.
- **Captions live in the sky** (reel y 0.30, youtube 0.15, square 0.18), clear of the figure; words sit at 62 % and light to 100 % when spoken. A title holds the first 2.5 beats in the centre and the caption starts after it.
- **Score for a story:** `verse` on every scene and `finale` on the last (an `intro` ramp pushed loudness range to 8.4 LU and failed the gate); `shake: 0`, no grid. Calm films get a yellow "barely moves" taste light — expected; raise `drift` if the owner wants more motion.

## Painted shorts, rebuilt: flat drawing → GPU brush pass, shots on caption chunks, quick render (2026-10-27)
- **Two layers of work:** draw flat and readable (storykit: big shapes, strong value contrast, silhouettes that read on a phone), then paint the whole
  frame in one shader pass. Texture never belongs in the drawing.
- **Oil without copying anyone:** anisotropic Kuwahara (structure tensor → direction, 8 elliptical sectors, keep the calmest) flattens colour along
  the forms; on top, stroke-shaped cells in that direction smear the colour along their length and carry their own value/warmth; a share of cells is
  re-laid every drawing (boil). 5×5 sector samples keep it ~1.3 s per half-resolution drawing on the CPU (11 s at 9×9 full resolution).
- **Watercolour:** the rim of a wash is where the sharp image is darker than its blur; displace the lookup with slow noise (bleed), add low-frequency
  density blooms, high-frequency granulation and dry-brush gaps where the rim breaks.
- **Cut on the words:** 2–3 shots per narrated line, cut where a caption chunk begins (chunk lengths by characters, or the voice's word times); each shot
  its own move; the second shot a close-up on the figure. One caption chunk on screen at a time, with a 0.15 s gap — two chunks overlapping read as noise.
- **Quick render:** capture only the drawings (12/s) and let the encoder repeat them to 24 fps; one encode with the score and voice; check a one-frame-per-
  second sheet and the loudness. Measured: 16 s reel, 194 drawings, 287 s on a CPU-only cloud box.


## Frame triage: measure everything, look at little (2026-10-27; `lib/triage.mjs`, idea from SageCut by levantolabs)
- **Order of cost:** numbers on every frame (free) → a flag list → the expensive eye (a vision model or a person) only on flagged frames. On the baker
  reel 169 frames became 5 views; a "look at every frame" review would have spent ~34× more.
- **Locate text, don't read it:** a tiny text *detector* (PP-OCRv3 det, 2.4 MB) answers "where is text and how tall" for Arabic and Latin alike; size,
  edge and safe-area checks need nothing more. Box height ≈ type size + 8 px, so the 36 px floor at a 1080 short side ≈ 26–28 px type.
- **A flag is "look here":** neighbouring flags of one kind collapse into one moment; the worst 12 are drawn with a box and handed over with a short
  brief (`CRITIC.md`) and the owner's own yes/no questions (`--ask`). A missing tool reports "not measured", never "pass".

## 2026-10-29 — Planned machine-inspection recipe (not yet field-tested)

Canonical brief: `../VISION_3D_AND_MOTION.md`. Proposed sequence: assembled hero → authored exploded view with anchored labels → selective ghosting → moving cutaway revealing modeled internals → meaningful part motion → exact reassembly. Timing follows the future brief and house method, not a fixed template. Use one shared clock, named parts and original transforms. Clipping needs sectional caps where visible; transparency cannot invent hidden geometry. Validate the one-machine browser example and normal-speed export before promoting this recipe to proven.


## 2026-10-29 — Industrial reference pack (documentation only)

Reference-driven industrial inspection recipe — PLANNED / NOT EXECUTED: select credible assembly geometry plus industrial and cinematic references; record licence/revision; preserve part IDs, pivots and assembled transforms; compare one exploded/reassembly, ghosted, cutaway and working-motion sequence in browser and film. Root ../REFERENCE_PACK_3D_AND_DIGITAL_TWINS.md contains the evidence and compatibility checklist. No recipe output verified.


## 2026-10-29 — First industrial experiment brief (documentation only)

PLANNED / NOT EXECUTED: a proposed 30-second hero → staged explosion → precise reassembly → ghosted working internals → cutaway → hero sequence. Use one canonical assembly with stable part IDs, pivots and assembled transforms; separate presentation from simulated process state. See ../EXPERIMENT_FIRST_INDUSTRIAL_SCENE.md for timing and evidence criteria.


## Verified web and text rasterization fixes — 2026-11-03
Installed local Chromium 131.0.6778.0 (npm @sparticuz/chromium 131.0.1), SwiftShader, and the repository-pinned PixiJS 8.22.0 / Three.js 0.186.1. Retrieved original font files. Web unit tests: 5 pass, 0 fail. Targeted original example comparison loop: pixi-study, shader-study and three-study all pass across separate sessions and forward/reverse seeks, with unchanged pixel thresholds and without per-frame settle workaround. Before the fix, three-study at 4s differed in 2246 channel values by up to 29; differences were confined to the DOM title (bbox 75,272–195,303). Removing persistent will-change:transform from textLine word spans fixes history-dependent text rasterization here. Browser audit after typography/touch fixes: no red lights and no readability/tap-target warnings; remaining three taste advisories concern intentional multi-line display type, scanner-unrecognized IntersectionObserver motion, and a 37% desktop hero media area. Full repository suite, real devices, newer Chromium and original CI host were not run; this is targeted evidence, not a universal determinism claim. No new paid service or API used.


## Content-first web cleanup — 2026-11-03
Removed automatic decorative patterns and effect quotas in the first-party web pipeline. Explicit author choices remain available; no new third-party assets. See `studio/web/ANTI_SLOP_AUDIT.md` for findings, changed behavior, screenshots reviewed and passing unit/browser checks. No universal aesthetic guarantee or full-repository test claim.


## Reference-led composition upgrade — 2026-11-03
The owner's supplied visual references now guide composition, imagery, type and mobile art direction (`studio/web/ART_DIRECTION.md`). Presets remain fallbacks: per-site theme tokens/fonts and hero/features/width composition controls are validated, contrast checked, and browser-tested. Preserve intentional gradients, shadows and depth when justified; the earlier cleanup only removes automatic decorative defaults. Controls alone do not certify artistic quality. Uses existing font assets; no new third-party imagery.

## Industrial kit, web delivery and media tools — 2026-11-06
- **Exact parts without CAD** (`lib/mechparts.js`): `gear({ teeth, module, width, bore })` draws real involute teeth (pressure 20°,
  addendum m, dedendum 1.25 m). Two gears mesh when the centres are `centreDistance(m, zA, zB)` apart and B turns
  `θ · meshRatio(zA, zB) + meshPhase(zB)` (an even tooth count needs a half-pitch offset). `pumpBody` / `boltCircle` / `hexBolt` /
  `tube` / `flange` share one unit. Client STEP files go through profile `cad` (build123d) or Blender instead.
- **Cutaway that reads solid** (`lib/xray.js` `cutaway`): subtract a box with three-bvh-csg once in `init()`; the cut faces take the
  hatched `sectionMaterial`. Cut every shell the box passes through (body *and* plates), or the open quarter shows a wall behind it.
- **Ghosted shell**: `xrayMaterial` (fresnel rim, FrontSide, depthWrite off, base opacity ≈ 0.025). DoubleSide doubled the haze.
- **Exploded view**: `explodeAt(parts, k)` — orders leave in turn (bolts → cover → gears → back plate the other way) with overlapping
  windows, ease-out; reassembly is the same function run backwards, so render(t) stays pure.
- **One finish pass**: postprocessing `EffectComposer` (multisampling ≤ maxSamples) → RenderPass → EffectPass(OutlineEffect on the
  hero part with pulseSpeed 0, ACES ToneMappingEffect, Vignette); renderer tone mapping off, `composer.render(0)` for determinism.
  Study: `examples/industrial-study` (6 s gear pump), identical md5 across two runs on software WebGL.
- **Web delivery**: `web optimize` then `web speed` (see `web/WEB.md` "Delivery weight and speed").
- **Upscale / stems**: `node studio.mjs upscale in out --scale=2` and `node studio.mjs stems <file>`; both pick the AI route when
  installed (Real-ESRGAN ncnn / audio-separator) and otherwise a labelled classic FFmpeg route; both write a sidecar JSON for the LEDGER.

## Build swarm — a page built in front of the visitor — 2026-11-07
- Grammar from the owner's recording: coloured cursors select a part (box from the reading-start corner, live `W × H`, red vertical and
  blue horizontal guides), then the part resolves — words uncovered in reading order with `clip-path` + `steps()`, digits rolling
  then snapping to the real number already in the HTML, photos as a grey placeholder with handles that uncovers top-down.
- Keep the content real from the start (text is DOM text, numbers are final in the markup); the effect only hides it while it is built.
- Never make a visitor wait: parts that leave the screen finish instantly, long queues speed up, reduced motion gets the still page.
- Overlay in page coordinates (absolute layer as tall as the document) so boxes and cursors scroll with the content.
- Recipe in `web/WEB.md` "Build swarm"; first use `web/gallery/specimens/masar-coach.html`.
- Human-like pointer motion (round 2): cubic path with a random perpendicular bend (mostly arcs, sometimes an S), minimum-jerk
  timing `k³(10 − 15k + 6k²)` with duration ≈ 110 + 70·log2(1 + d/36) ms, a small sine wave across the path that fades at both ends,
  a 4–9 px overshoot that springs back in ~90 ms, and a 3-ghost trail. Idle cursors loop (circle / figure-eight) and drift; never
  keyframe a fixed path, so no two moves repeat.
## Scroll-drawn hero line, 3D product with a still twin, RTL split panels, site reel — 2026-11-06
- **Hero line (site engine `story`, gallery pipe/pen):** an inline SVG path in a column beside the stations, `preserveAspectRatio="none"` and
  `vector-effect: non-scaling-stroke` so the stroke keeps its width. Such a stroke dashes in **screen** units: sample the path 200 times,
  map each point to the SVG's screen box, sum the distances, set `stroke-dasharray: L L` and `stroke-dashoffset: L·(1−p)`; place any tip
  or nib at the same screen distance. `p = clamp((0.6·innerHeight − sectionTop) / sectionHeight)`. Re-measure on resize. No JS or reduced
  motion → no dash, the line is whole.
- **3D product from primitives with a still twin:** cylinders for body, shoulder, neck, cap and label band in a nested `Scene` (the vendored
  subset has no `Group`), hemisphere + key + rim light, rotation = one turn across the sticky scene's scroll. Decide the still SVG up front:
  reduced motion, `saveData`, ≤ 2 cores, ≤ 2 GB, no WebGL or `?still=1`. On phones give the canvas an explicit height and width
  (`calc(46vh − 24px)` × 0.75): a canvas with `width:auto` falls back to its pixel attributes and covers the page.
- **Split panels in RTL:** a two-column grid in DOM order reading → picture; with `dir="rtl"` the reading panel lands on the right by itself.
  Borders and paddings in logical properties (`border-inline-end`, `inset-inline-*`) only. The picture panel is `position: sticky; height: 100vh`
  and swaps to the offer whose top crossed half the screen. Phone: picture strip sticky under a fixed bar, menu in a bottom tab bar (≥ 60 px).
- **Edit timeline in Arabic:** the playhead moves in the reading direction of its labels (`right: p%` in RTL), the timecode stays LTR monospace.
- **Site promo reel:** CDP phone viewport 360 × 640 at device scale 3 → JPEG frames piped into `ffmpeg -f image2pipe` → H.264 1080 × 1920;
  scroll position = hold 12 % → ease-in-out cubic → hold 14 % of the frames, set with `scrollTo` + two `requestAnimationFrame`s before each shot.

## Front door, servers and checks hardened — 2026-11-11
- **One command table.** `studio.mjs` exports `COMMANDS` (the dispatcher), `HELP` (grouped usage) and `main(argv)`; `test/frontdoor.test.mjs` fails when a command has no help row. Throw `usage('…')` for a mistyped call (exit 2, one line) and a plain `Error` for a failure (exit 1, one line, `--debug` or `STUDIO_DEBUG=1` adds the stack). Validate numbers from flags yourself: a flag without a value is `true` and `Number(true)` is 1.
- **Static server (`lib/serve.mjs`):** byte ranges (`parseRange`, shared with the review server), HEAD, a folder URL serves its `index.html` (and redirects to the trailing slash), 40 media types, `cache` option. Renders keep `max-age=3600`; `web serve`, `lab` and `gallery` pass `cache: 'no-cache'` so an edit shows on reload.
- **Review server:** notes and approvals answer only this loopback host and, from a browser, only its own origin (`sameOrigin`); writes are POST.
- **MCP:** `argErrors(inputSchema, args)` checks required/type/enum/min/max/items before a tool runs; paths are contained by folder (`within`), never by string prefix.
- **Shared clock:** `timeline()` refuses a film longer than `MAX_SECONDS` (3600) and names `beats`/`bpm`; `critique()` returns the verdict "broken spec" with lint's messages instead of throwing on an unlinted spec.
- **Web check:** lights carry `items` (every finding); `missing-files` reads `PerformanceResourceTiming.responseStatus`; `names` computes an accessible name (aria-label, labelledby, text, labelled image, title) for links, buttons and fields; overflow inside an `overflow-x: auto|scroll` box is not page overflow.
- **Contrast helper (scratch, not in the repo):** to move a token the smallest step that passes, scale its RGB toward black (light page) or white (dark page) in 1 % steps until every ground it sits on reaches the target ratio.

## YouTube upload pack — 2026-12-04
`node studio.mjs youtube <share.mp4> --spec=studio-engine/films/<film>/spec.json --title="…" --fix` → `<video>.youtube/`. Chapters come from
`"chapter": "<title>"` on the scenes that open one (first at 0:00, ≥ 3, each ≥ 10 s). `--fix` re-masters audio only (`masterAudio`, −14 LUFS,
ceiling −1.5 dBTP) and copies the picture stream. Shorts: render with `--format=shorts` (text band [48, 288, 888, 1248]). Guide: `YOUTUBE.md`.

## Cartoon story Short numbers (from `toolkit/claude-animated-shorts`, measured on 20 reference shorts) — 2026-12-04
- **Script:** voice from frame 1, 3.5–4.1 words/s, no intro/logo/outro; hook = a paradox stated as fact (10–16 words); 3–6 escalation beats;
  one mystery beat; pivot "You see," + an everyday analogy; ironic payoff in the last 1–2 sentences; the video ends on the last word.
- **Camera:** ~80 % of frames hold, but no hold is static — push in 0.15–0.35 %/frame, 0.6 %/frame on punch words; moves are smootherstep
  glides of 18–40 frames peaking ≤ 25 px/frame at 720p; hard cuts only on big jumps; place changes = 6–8 frame dissolve or a followed object;
  impacts = a shake that flips sign every frame and decays over 7 frames; rolls 4–5°; a foreground prop in ~1/3 of shots.
- **Depth:** lens blur on ~1/3 of screen time (close-ups 12–14 px, mediums 10–12 at 1080 wide), focus on the eyes; wides sharp; fog colour = horizon colour.
- **Light/colour:** two-tone shade (cool tint only in shadow), golden hour = low backlight with violet-blue shadows, never brown; day median luma ~.57,
  no crushed blacks (non-ink p5 ~.23); bloom only on true highlights (threshold 1.0); no film grain (it bloats the file and YouTube smears it).
- **Ink:** a separate outline pass (depth jumps + normal creases) BEFORE the blur; ~3 px at 1080, near-black; characters keep their own plum
  outline and are excluded from the world ink.
- **Sound:** voice unchanged, music +3 dB, SFX −6 dB relative; −14 LUFS, LRA ~2.4 LU (Shorts are heavily compressed).
- **Look-match loop:** one measurer per topic writes numbers (not adjectives) → one owner per file in sandboxes → merge → a verifier scores 8 areas /10 with frame numbers.

## Arabic narration on a finished picture: section remap — 2026-12-05 (bridge-ar)
- Write one voice line per picture section; generate the voice; stretch each section to `lead 0.18 s + line + tail 0.32 s` (floor 0.72× the source).
  The picture reads a fractional source frame (`srcFrame()` in `remap.ts`), so 1.5× is smooth slow motion, not stutter.
- Remap music and SFX stems with the same map (ffmpeg `atrim` + `atempo` per section, `concat`): beats stay on footfalls and impacts.
- Offline Arabic male voice: Piper `ar_JO-kareem` (sherpa-onnx < 2), **fully voweled** text, speed 1.1. Arabic runs ~35 % longer than the English line:
  cut words before you speed the voice up.
- Captions from the script: strip harakat for display, ≤ 4 words a chunk, break on punctuation, time by letter count inside the line.
- `@react-three/postprocessing` under Remotion: use 3.0.4 (composer built synchronously); 3.2.x renders blank stills.

## One recorded hit re-placed on the score's beats — 2026-12-05 (sugar-heart)
- A recorded heartbeat or monitor loop never matches a picture whose tempo changes. Cut ONE event around its loudest sample (`cut_peak`: 0.12 s before,
  0.55 s after, 10 ms fades), then place it on each beat of the beat list the picture already pulses to. Real texture, exact sync.
- Licensed music shorter or longer than the film: end-align it (`m[-N:]`) so the track's own closing phrase lands on the end card; duck −5 dB under speech.
- Real photo into 3D: show the photo full-frame with a slow push for ~1.5 s, then blur + fade it over the matching 3D object (sugar cubes → 3D sugar).

## Narrated episode from `script.json` — 2026-12-05 (`studio/EPISODES.md`)
- `node studio.mjs episode check <dir>` validates the contract and the retention rules (3 s hook for Shorts, promise + open loop for long videos, every loop closed, a pattern interrupt every 2–4 s in a Short and 10–20 s in a long video, no greeting or fluff opener).
- `episode build <dir> --voice --lipsync --thumbnail` → `takes/<name>/`: one WAV per scene, `voiceover.wav`, film-time `words.json`, `mouth.json`, `timeline.json`, `thumbnail.png`.
- Local English voice: `setup kokoro` (Kokoro-82M via sherpa-onnx). Arabic still uses Piper/Windows/cloud providers; fallback walks every ready one.
- Mouths: `setup lipsync`, then in scene code `mouthPose(cues, t)` / `drawMouth(ctx, pose, …)` from `lib/mouth.js` (browser and Node).
- Thumbnail: `node studio.mjs thumbnail --words "…" --angle hero|low|dutch --element jar|model:<glb>`; models are scaled to the slot, grounded and centred.

## Shorts kit — 2026-12-05
- **Dead air:** trim every TTS line before it sets the clock (lead/tail 0.08 s, pauses > 0.6 s → 0.6 s). With ffmpeg `silenceremove`, a long pause keeps
  `stop_duration + stop_silence`: set both to half the pause you want. Trim the tail by reversing (`areverse,silenceremove=start…,areverse`).
- **Hand-drawn charts in Remotion:** Rough.js generator → `toPaths()` → SVG paths with `pathLength=1` and `strokeDashoffset = 1 − progress`: draw-on
  with no measuring; a fixed `seed` keeps strokes still across frames, `seed + floor(frame / 4)` gives a deliberate boil.
- **Sounds when the web is blocked:** git still works, so a sparse clone of a CC-licensed sound repo is the reliable route (`setup sfxlib`).

## THE FACTORY line — 2026-12-05 (`FACTORY.md`, `lib/factory.mjs`)
- Words place everything: scene = first word − 0.25 s; a cut `on` a word = word − 2 frames; a number `land`s on its word; a sound cue = word − 5 frames.
- Captions: break on punctuation, then balanced chunks (≤ 5 words, no weak last word); `caption: "a / b"` overrides; a number's `sub` lines replace the caption.
- Mix in one ffmpeg graph: voice · beds (loop, fade, stop on a scene) · file cues · synth hits · music (end-aligned) — music and beds ducked under
  every voice span by a volume expression (−8 to −12 dB, 0.2 s down, 0.3 s up) → loudnorm −14 LUFS / −1.5 dBTP.
- Stills gate: one frame per shot at 60 % of its length → sheet; a frame whose 10th–90th percentile luma spread is under 12 is "flat" (fails).

## FX on the beat — CapCut-grade effects in code (2026-12-05, `FX.md`)
- Analyse once (`lib/fxmap.mjs`), render many: bands per frame + kick onsets + sections + drop + beat-weighted cuts in `fxmap.json`.
- Transition speed peaks at the cut (`bell`, expo); the incoming shot of a zoom settles from 1.45 → 1 so no border shows; sound 2 frames early, ±6 %.
- Light and atmosphere = fragment shaders over the picture with `screen`; subtle defaults (haze .22, leak .16) — check a still per section first.
- Velocity ramp `u + c·sin(2πu)/2π` keeps both ends on the clock: a slow-mo drop that never drifts from the music.
- LUT looks are generated `.cube` files (`lib/luts.mjs`), applied in ffmpeg with `lut3d=interp=tetrahedral` before the BT.709 encode.

## Resolve + After Effects tools in code (2026-12-05, `FX.md` §2b–c)
- Colour per act with `shot.grade` (lift/gamma/gain wheels as one SVG feComponentTransfer chain); film-wide node via `look.grade` → .cube.
- Glow/halation = luminance key → blur → tint → screen, one filter per shot: AI and Blender shots read as one filmed world.
- AE moves are keyframes with named bezier easings (`keys.ts`); Trim Paths need strokes in pixel space (non-scaling strokes break dash maths).
- A beating clip gets `pulse` so the heartbeat sound lands on its lub frames; cut on lub frames.

## Medical explainer Shorts — what billy's kit taught (2026-12-05, sugar-heart V2)
- **Restrained documentary beats decoration:** one beautiful heart from frame 0 (≤ 2 % push), a readable cutaway, then real life. Plates are clean
  (no baked text); labels, captions and sound go on top in the edit.
- **Picture must not teach a wrong mechanism:** no sugar cubes or grains inside the body, no "sandpaper", no artery that heals on screen after a
  meal or a walk. Tag every 3D shot "Medical illustration"; give the comparison group for every risk number (vs. people without diabetes) and the
  source link in the description.
- **Endings:** finish on the takeaway picture; no separate 3-second logo/end-card tail. Hard cuts, no white flashes; heartbeat/music under the voice;
  no alarm-style monitor beeps.
- **Blender in the cloud box:** `bpy` 4.5 wheel needs Python 3.11 (`uv python install 3.11`); EEVEE needs a GPU/EGL, so Cycles CPU: 16 spp + OIDN at
  540×960 ≈ 7 s/frame on 4 cores (a full 30 s Short ≈ 1.5 h). Render only the frames the edit uses; prefer short plates.

## Cartoon story Shorts — the author's video, extra rules (owner's summary, 2026-12-05; `docs/studio/ANIMATED-SHORTS-VIDEO.md`)
- **Pull the original audio track** of a reference before transcribing: YouTube may serve an automatic dub (German, etc.) by default.
- **Analyse at full 30 fps** (contact sheets of 60 frames = 2 s), never a few sampled stills: the quality lives in micro-moves of camera, light and cuts.
- **Lighting follows the story:** warm and bright through hook and escalation; a shift to deep night blue at the pivot ("You see…").
- **No pure black anywhere** in the picture; day shadows long and blue, sunset shadows purple, never brown.
- **Idea check:** before writing, make sure the reference channel has not already told the story; check every fact (date, count, depth) first — the "two feet deep" fact became the best joke.
- **Stills before any render** caught a camera inside a house (3 shots), teal trees and a chain across faces.
- **Render small, then upscale** cut a 7.5 h render to about 1 h (the author's figure; check the upscaler's look on text and ink first).
- **Agents:** 7 measurers (colour, ink, light/shadow, textures, characters, depth/framing, motion), 1 audio, 4 rebuilders (camera, world, characters, final look), each on an isolated copy owning its own files, merged file by file.
## Live show web apps — 2026-11-19 (`web/rave-studio`)
- **Frame the 3D stage inside the uncovered band.** With a console over the bottom half, set `camera.aspect = w / band` and `camera.setViewOffset(w, band, 0, 0, w, h)`: the designed field of view spans the visible band and the strip under the console just shows more floor. Clear it for recordings and screenshots so files get the centred composition.
- **Web Audio scheduling under load.** A fixed 0.1 s lookahead drops notes when frames take 200 ms+ (software GL, busy phones). Grow it with frame time — `lookahead = clamp(max(prev·0.995, dt·3), 0.15, 0.6)` — call the scheduler from both `setInterval(25 ms)` and the frame loop, and still play steps up to 0.12 s late at `currentTime`.
- **Know the drops before they play.** Bar-averaged low-band energy (one-pole 180 Hz) under 0.5 × the 60th percentile for ≥ 4 bars = break; its last min(8, len/2) bars = build; the first loud bars after it = drop. Tempo: autocorrelation of a log-energy onset envelope at 100 fps, then a comb fit ±1.5 BPM in 0.02 steps that also returns the beat phase.
- **AudioWorklet on `file://`.** Opaque origins refuse `blob:` worklet modules; `data:application/javascript;base64,…` loads, and keep a ScriptProcessor fallback.
- **Transitions as a freeze.** A pass armed for one frame copies the tone-mapped picture into a target; the final shader blends that frozen frame with the live new one (dissolve, flash, whip, glitch, iris, zoom, slices, luma, pixel). One extra copy per cut, no second scene render.
- **Crowd silhouettes.** Thousands of people in one `InstancedMesh`; arms rotate about shoulder pivots for vertices with |x| > 0.215 and y < 1.47 (no skeleton); rim light from the stage colours; multiply by `smoothstep(3.5, 14, distance)` so heads near the lens read as black silhouettes, like real concert footage.
- **Titles inside the recording.** Draw logo, lower third and the drop word with Canvas 2D (correct Arabic shaping) into textures the final pass composites; size the word box by its own aspect (`vec2(h·texAspect/screenAspect, h)`), never stretched to the screen.
- **Colours for coloured light:** keep palette colours in display values for emissive beams under ACES; converting orange to linear turns it red.

## Real 3D shot in Blender from one script, headless (2026-12-05)
- **Build:** one Python file builds the whole shot: geometry from formulas, materials as node graphs, seeded placement, keyframes and camera. Runs with `python -I script.py -- key=value …` on the `bpy` wheel.
- **Denoiser:** the Ubuntu `blender` package is built without OpenImageDenoise. The `bpy` 4.2 wheel (Python 3.11) has it.
- **Order:** a 25 % still to check composition, then a 50 % still to check look, then show it. Never start the frames before the still is approved.
- **Never a black void:** a warm light far down the space gives depth, plus thin low-density haze, a cool key from camera-left and focus on an empty at the subject.
- **Correct shapes, built from formulas:** red cells use the biconcave (Evans–Fung) profile, revolved; a glucose ring has 5 carbons + 1 oxygen.
- **Textures on long or bent objects:** use Object coordinates; Generated coordinates stretch along the long axis.
- **Budget on this container:** 1080×1920 at 32 samples took 4 m 41 s a frame on 4 CPU cores. A 150-frame 4K clip belongs on the owner's GPU.

## Hype montage of action footage (2026-12-05)
- **Order:** hook (densest 1.3 s) → sped-up build (×1.5) → the first hit on the music's drop → ramps on the 2–3 biggest hits → freeze + comment-bait question.
- **Ramps keep the clock:** `velocity` keeps both ends of every ramp on the original timeline, so the game's own sound stays in sync outside the ramps. Mute it inside them and lay a whoosh + impact.
- **Vertical from 16:9:** blurred footage behind, a square band in the middle (2.3× upscale), beat-lit accent edges, titles above the band.

## Trend Shorts line (2026-12-05, SHORTS.md)
- **Optical-flow slow motion in ffmpeg:**
  - Filter: `minterpolate=fps=90:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=3*PTS`, output `-r 30`.
  - Cost: ~10 s of compute per source second on 4 cores.
  - Clip frame 3j matches source frame j (mean difference 0.0014). Only the ramp windows are rebuilt, never the whole clip.
- **Titles and transitions:** a title must be fully in or out before a transition touches it (± half the transition + 3 frames).
- **Hook on frame 0:** a hook title starting at frame 0 is mounted 8 frames early, so frame 0 already shows it landing.
- **Pacing:** fill any gap over 2 s with a punch-in on the strongest music kick inside it (zoom 1.11×, 3.5-frame decay, a faint white lift).
- **Loop bridge:** the last 8 frames whip-zoom into the first frame, with a whoosh; measure last↔first on the 96×54 proxy (≤ 0.12).
- **Repeated overlays:** rotate and mirror each repeat (0°, 38°, −27°…) so the same PNG never reads as copied.

