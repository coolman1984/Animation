# FX — the studio's effects library (CapCut / After Effects grade, in code) — 2026-12-05

Owner order (2026-12-05): "the transitions, moving and bouncing type, lights, filters, smoke, steam, brightness and fast animation on the beat
that CapCut and the pro programs have — made in code in our repo and used in the production line". This is that library. It lives inside the
factory engine (`engines/remotion/src/factory/fx/`), so every factory episode and every `fx edit` uses the same code.

**Two libraries, one engine (merged 2026-12-05):** Codex built `FACTORY_FX.md` in parallel (WebGL two-still transitions, ten type presets incl. text behind a matte, depth parallax, licensed sound bank, Python beat/depth prep). Both live in `factory/fx/`: this library uses `shot.transition` + `shot.fx` (array of layers); Codex's uses `shot.pictureFx` (options object). One transition per cut; `factory check` enforces it.

## 1. The four mechanisms (why it looks "pro" and not like CSS tweens)
1. **Light is added, not painted:** atmosphere and light are WebGL fragment shaders (fbm noise, beams, rays) drawn per frame and laid over the
   picture with `mix-blend-mode: screen`, never opaque PNGs (`gl.tsx` `ShaderLayer`, synchronous draw in `useLayoutEffect`, half resolution).
2. **Optical velocity:** transitions peak their speed AT the cut (`bell(p)`, expo in/out), with ghost-sample motion blur, zoom blur and an RGB
   split while fast; the sound lands 2 frames before the cut (`transitionSounds`, ±6 % level per hit).
3. **Rhythm from evidence:** one audio pre-pass (`lib/fxmap.mjs`) measures three bands per frame (sub/kick, mid, high), kick onsets, tempo,
   beat-grid phase, sections (quiet / body / build / peak) and the drop. Effects read the map (`rhythm.ts`: `kickAt`, `bassAt`, `pump`, `shake`);
   the browser never analyses audio.
4. **Velocity ramps that keep sync:** `g(u) = u + c·sin(2πu)/2π` slows into the drop and slingshots out, but both ends sit on the original clock,
   so the music never drifts (`rhythm.ts velocity`).

## 2. The catalogue (one registry: `engines/remotion/src/factory/fx/presets.json`)
| Module | File | Items |
|---|---|---|
| Transitions | `transitions.tsx` | cut, dissolve, whip_pan, whip_zoom, exposure_flash, light_leak, rgb_glitch, ink_wipe, zoom_through, spin |
| Kinetic type | `typography.tsx` | pop (bounce per word), karaoke (colour sweep), slide_up (masked rise), slam (3D drop + shake), neon (glow on the bass) |
| Lighting | `lighting.tsx` | lasers, godrays, flare (anamorphic), sweep (specular), strobe, bloom |
| Filters | `filters.tsx` + `lib/luts.mjs` | RGB split, motion blur, zoom blur, glitch slices; LUT looks midnight_trance, teal_orange, warm_clinical, cyber_neon, golden_hour, bleach_bypass (33³ .cube made by code, `lut3d` tetrahedral) |
| Atmosphere | `atmosphere-layers.tsx` | smoke, steam, haze, leak (light leak), bokeh, dust, sparks, rain |
| Rhythm | `rhythm.ts` + `lib/fxmap.mjs` | beat map, kick pump (scale), shake, velocity ramp, auto flash on the drop |
Each entry in `presets.json` has its defaults, its sound (transitions) and its purpose ("when to use it"). See them all: `node studio.mjs fx list`;
watch them all: `node studio.mjs fx catalog` (Remotion `FxCatalog`, 52 items × 2 s on the sugar-heart stills, labelled — the quality gate:
a new effect is not used in a film before it looks right in the catalogue).

### 2b. DaVinci Resolve tools (owner order 2026-12-05: "Resolve and After Effects have great tools — build them in code and use them")
| Resolve tool | In code | Use |
|---|---|---|
| Primary node: lift / gamma / gain / offset wheels, contrast + pivot, saturation, temperature / tint | `resolve.tsx GradeNode` (one SVG filter) · `shot.grade` · film-wide `factory.look.grade` baked to a .cube (`lib/luts.mjs gradeFn`) | grade per act: cold threat → warm hope |
| Glow · film halation | `Glow`, `Halation` · `shot.filters: [{ fx: "glow" \| "halation" }]` | highlights bloom; red fringe makes AI/3D renders feel filmed |
| Lens blur · focus pull | `LensBlur`, `RackFocus` · `lens_blur`, `rack_focus` | a shot arrives soft and pulls sharp |
| Film gate weave + flicker | `GateWeave` · `gate_weave` | subtle "shot on film" |
| Power window (with tracking by keyframes) | `PowerWindow` · layer `power_window` | relight the subject, darken the rest (draw the eye) |
| Film damage | `FilmDamage` · layer `film_damage` | archive / retro only |

### 2c. After Effects tools
| AE tool | In code | Use |
|---|---|---|
| Keyframes + graph editor easing, expressions `wiggle`, `loopOut` | `keys.ts`: `kf(frame, [[f, v, ease]…])`, `bezier`, `wiggle`, `loopOut` | every authored move; seeded wobble |
| Shape layer + Trim Paths | `aftereffects.tsx TrimPath` · layer `trim_path` (underline, circle, ring, ekg, arrow, bracket, check) | point at a word or object; draw an EKG |
| Shape + Repeater burst | `ShapeBurst` · layer `shape_burst` | a hit in ads (not on medical facts) |
| Turbulent Displace · Wave Warp | `TurbulentDisplace`, `WaveWarp` · `turbulent_displace`, `wave_warp` | heat haze, liquid, underwater |
| Echo | `Echo` · `echo` | trails on fast action |
| Text animators: Typewriter, per-character range selector | `typography.tsx Typewriter`, `Cascade` · caption styles `typewriter`, `cascade` | titles, captions |
Any layer can live on part of a shot: `{ fx, at, dur }` (seconds inside the shot). Picture effects stack in the order written, then the grade.
Also new in the factory: plate `start` (trim) and `loop` (cycle seconds), shot `pulse: { bpm, lub, dub }` (a heartbeat synth on every lub frame of a beating
clip), cue `plus` (seconds after its anchor), shot `at` < 0 (seconds before the scene ends: a loop bridge), house synths `heartbeat` and `splash`.

## 3. Using it
**On an existing video (`fx edit`)** — `node studio.mjs fx edit <video.mp4> --name=<n> [--look=midnight_trance] [--cuts=4,9.5] [--energy=0.8] [--plan]`
1. `fxmap.json`: bands, kicks, bpm, grid, sections, drops and picture cuts (ffmpeg `scdet` on a 270 px proxy; a candidate ON the beat grid weighs
   ×1.8, the heaviest within ±0.45 s survives — pyro flashes and text animations lose to real cuts). `--cuts` adds cuts the detector missed.
2. `edit.json` (`autoDirect`, `lib/fxedit.mjs`): a transition on every cut chosen by section (peak: whip_zoom, rgb_glitch, whip_pan, zoom_through ·
   build: whip_zoom, zoom_through · body: light_leak, whip_pan, ink_wipe · quiet: light_leak, dissolve), never longer than the shot allows;
   exposure_flash + velocity ramp + anamorphic flare on the drop; haze over all, lasers + sparks + strobe in peaks, god rays in builds,
   bokeh + dust in quiet parts, a soft leak in the body, a specular sweep on the end card; kick pump and peak shake.
   Every choice is written to `takes/fx/<n>/edit.json`; edit it and add an empty `edit.locked` beside it to keep your edits on re-render.
3. Remotion `FxEdit` renders the picture (source frames re-timed, transitions, layers, grade), then ffmpeg adds the LUT look, the original sound +
   transition sounds (house synths, −10 dB), loudnorm −14 LUFS, BT.709 → `takes/fx/<n>/<n>-fx.mp4`.

**Hype montage of action / gameplay footage (`fx montage`, 2026-12-05)** — `node studio.mjs fx montage <video> --music=<track> [--drop=<s in track>] [--hook="…" --end="…"] [--plan]`
The footage's own hits (gunshots, impacts: low-band onsets; a lone sound more than 1.5 s from any other is ignored) give the action span.
`lib/montage.mjs planMontage` writes `takes/fx/<n>/montage.json`:
1. **Hook** (≈1.3 s, whole beats): the densest action window first.
2. **Build** (≈2.2 s, even beats): the footage just before the action at ×1.5, with god rays and the hook title.
3. **Drop:** the first hit lands on the music's drop (`--drop`, else the map's first drop). Exposure flash, flare, sparks.
4. **Ramps:** up to 3 speed ramps on the strongest hits, ≥ 1.6 s apart (`velocity`: slow at the hit, both ends on the clock, so the game sound stays in sync outside the ramps).
5. **Motion:** punch-in on every music kick (stronger after the drop); shake, white flash and RGB split on the footage's hits.
6. **End:** a freeze with the comment-bait title.
`srcOf[]` (the source frame of every output frame) is the one source of truth. Remotion `Montage` draws it: blurred footage behind, a square band in the middle (2.3× upscale instead of 4× for full-bleed), beat-lit accent edges and titles in Lalezar.
Options: `--bpm` when the map misreads half/double time, `--burst=<png>` (energy burst on the drop) and `--sparks=<png>` (a spark pop on each ramp): licensed PNGs on black, screen-blended.
Sound: the music from `music_start`, the game's sound per segment at its real speed (muted inside ramps, −9 dB), house hits, then −14 LUFS. Put an empty `montage.locked` beside the JSON to keep hand edits.
Titles are questions or instructions, never claims ("ركّز في الحركة", "تعرف تعمل كده؟"). A training-range clip is not a "clutch".

**In a factory episode (script.json)**
```json
{ "kind": "still", "src": "x.jpg", "transition": { "type": "whip_zoom", "frames": 10 },
  "fx": [ { "fx": "steam", "opacity": 0.4 }, { "fx": "godrays", "drive": "mid" } ] }
"factory": { "captions": { "style": "pop" }, "look": { "lut": "warm_clinical", "accent": "#ffd23f" } }
```
`transition` = how this shot ENTERS (its sound is added automatically 2 frames before the cut; `"sfx": false` turns it off). `fx` = layers over the
shot, driven by the mix's own beat map (`drive`: kick | bass | mid | high). `factory check` refuses names that are not in `presets.json`.
The voice stage writes `fxmap.json` from `mix.wav`; draft and final apply `look.lut` with `lut3d`.

## 4. Engineering laws (the five rules)
1. **Zero `Math.random`:** every value = f(frame, seed) (`noise.ts` hash/noise1, shader `u_seed`). Same input → same film.
2. **GPU or ffmpeg, not heavy CSS:** shaders for light and atmosphere; LUTs in ffmpeg; CSS only for transforms, clips and opacity.
3. **Audio pre-pass first:** `fxmap.json` is written before any render; components only read it.
4. **Catalogue is the gate:** add an effect → add it to `presets.json` + its renderer + the catalogue → look at it there → only then use it.
   `test/fx.test.mjs` fails when a preset has no renderer, a sound that is not a house synth, or a look not made by `luts.mjs`.
5. **Sound is part of the transition:** every transition with motion has its sound, 2 frames early, level varied ±6 % so repeats never sound copied.

## 5. Taste (house method still decides)
- Effects serve the music and the story: calm sections get soft transitions, the drop gets the one big hit. Explainers and medical films keep clean
  hard cuts (FACTORY §3) — FX there are light (steam, god rays, a LUT), never glitches.
- Overlays are subtle by default (haze 0.22, leak 0.16): a light leak at full strength washes the picture pink/grey (lesson 10).
- Never cover baked-in text: when the source already has titles, keep layers away from the text or lower them.

## 6. Next (deferred, not active work)
- Text behind the subject (needs a person matte: rembg/RVM in `LIVE_ACTION.md` tooling) — planned as the typography `behind` mode.
- Real CC0 overlay footage (smoke, film burn) from Openverse when the network allows; the shaders are the offline default.
- More transitions (page curl, shape mask, liquid) only when a film needs them, through the catalogue gate.
