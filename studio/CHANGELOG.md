# CHANGELOG — how the studio evolved

## 2026-12-05 — Reel format: a 30 s Apex Short from many clips (`lib/reel.mjs`)
- **New:** the Shorts line's `format: "reel"` (`SHORTS.md` §3a). Several clips are cut on the music's beat grid into one spine. The drop clip's hit is solved onto the music's drop, and slow motion uses the original 60 fps frames. Kit sound effects are placed by the plan, with music ducking under the game and CC BY credit lines in the description.
- **Grok's firing-range v2 review (5/10) built in:**
  - no flash on the drop (a punch-in instead)
  - burst 50 % / sparks 60 % masked off the crosshair
  - game at −2 dB with sidechain ducking
  - 2× slow motion
  - the loop returns to the first scene
- **First reel:** `shorts/apex-30`. Clips are Grok's CC BY Apex pack (11 of 12 used, 7 creators credited), the music is "Skill Test" (CC0), and the sound effects are DAEDAL (CC0) from the media kit.
- **Inbox:** the free media kit (asked of Codex) was delivered by Grok; Grok also sent the owner's Drive kit and a media guide. A Codex onboarding prompt is in `shared/guides/`.

## 2026-12-05 — Factory effects

- Added shot-level transitions, atmosphere, title motion, optional depth plates and beat-map motion. Transition sound cues feed the existing Factory audio bus. See [Factory effects](FACTORY_FX.md).

Newest first. One entry per closed scope: what changed, what it proved, what stayed unverified.
Operating rule: **a scope is not closed until this file, `../STATUS.md` and every doc/skill the scope touched are updated**
(`test/docs.test.mjs` enforces the checkable part). Evidence lives in each film's `LEDGER.md`; techniques in `TECHNIQUES.md`;
lessons in `CRAFT.md`. Renders (`out/`, `takes/`) are never in git.

## 2026-12-05 — THE SHORTS LINE (`SHORTS.md`): trend Shorts from footage + real music
- **Research → rules** (OpusClip, CapCut, Kapwing and others; vendor numbers treated as hypotheses):
  - the hook on frame 0;
  - a change every ≤ 2.5 s;
  - an ending that loops back;
  - velocity ramps on the beat;
  - optical-flow slow motion;
  - text inside the Shorts band.
- **New tools:**
  - `lib/shorts.mjs`: stages `new`, `stills`, `draft`, `final`, `check`; brief `shorts/<name>/short.json`.
  - `lib/shortcheck.mjs`: the gate, 13 checks.
  - `lib/motionmap.mjs`: per-frame motion and luma.
- **Montage upgrades:**
  - optical-flow ramp clips (`smoothClips`: minterpolate mci/aobmc, clip frame 3j = source frame j, measured);
  - punch-ins that fill gaps over 2 s;
  - a loop bridge;
  - the hook title landing on frame 0;
  - titles inside the Shorts band;
  - an end title that pulses with a sweep;
  - a riser into the drop;
  - the LUT at 70 %;
  - rotated and mirrored spark pops.
- **Grok's review rules are in the gate:**
  - no transition while a title enters or leaves;
  - one glitch per 2 beats;
  - the drop on motion;
  - LUT mix.
  The gate caught a title leaving on the drop flash in our own plan.
- **First Short through the line:** `shorts/firing-range` (the owner's gameplay clip, "Skill Test" by HoliznaCC0, CC0). Tests in `test/fx.test.mjs`.

## 2026-12-05 — Hype montage (`fx montage`) + first real 3D test shot in Blender
- **Montage** (`lib/montage.mjs`, Remotion `Montage`, FX.md §3b): hook → build → action on the music's drop, speed ramps on the biggest hits, kick punch-ins, hit shake/flash/RGB split, square band over the blurred footage, Lalezar titles, game sound kept in sync, −14 LUFS. First use: the owner's 21 s gameplay clip → 13.2 s vertical Short on "Skill Test" (HoliznaCC0, CC0, 140 BPM, drop 6.85 s) with Grok's CC0 lightning/spark overlays. Test in `test/fx.test.mjs`.
- **Blender (study of an outside method, own words):** a headless Cycles shot built from one Python script, inside a vessel with true-shape red cells and glucose rings on a roughened wall (`episodes/sugar-heart/blender/vessel_s04.py`). The Ubuntu Blender package has no denoiser; the `bpy` 4.2 wheel does. Half-res test frame: 4 m 41 s on 4 CPU cores, so a 150-frame 4K render needs the owner's GPU.

## 2026-12-05 — Resolve + After Effects tools in code; sugar-heart v3 on Grok's HQ pack
- **Resolve:** colour wheels node (`shot.grade`, `look.grade` LUT), glow, halation, lens blur / rack focus, gate weave, power window, film damage.
- **After Effects:** keyframes + bezier easing + wiggle/loopOut (`keys.ts`), trim paths, shape burst, turbulent displace, wave warp, echo, typewriter and cascade text.
- **Factory:** picture filters + grade per shot, plate trim/loop, heartbeat `pulse`, cue `plus`, negative `at`, synths `heartbeat` and `splash`; karaoke colours only the spoken word.
- **sugar-heart v3:** Grok's 15-clip HQ pack, hook on the splash, loop bridge back to the splash, flash cut into ×2 (2.5 s), amber light leak into hope, heartbeat on lub frames. Tests `test/fx.test.mjs` 8.

## 2026-12-05 — FX library: CapCut / After Effects grade effects in code (`FX.md`)
- **Library** `engines/remotion/src/factory/fx/`: 10 transitions, 5 kinetic type styles, 6 light effects, 4 filters + 6 LUT looks, 8 atmospheres,
  rhythm helpers (pump, shake, velocity ramp); one registry `presets.json`; WebGL shaders blended with screen; everything seeded.
- **Audio + picture pre-pass** `lib/fxmap.mjs`: 3 bands per frame, kick onsets, tempo, beat grid, sections, drop, beat-weighted scene cuts.
- **Automatic editor** `lib/fxedit.mjs` + `lib/luts.mjs`: `node studio.mjs fx edit|map|catalog|list`; first use on the owner's Trance Plus promo
  (120 BPM, drop 14.3 s, 16 transitions, ramp + flash on the drop, lasers/sparks in peaks).
- **Factory:** shots take `transition` and `fx`, captions take a style, the look takes a LUT; voice stage writes the mix's beat map; gates check names.
- Tests `test/fx.test.mjs` (5). Unverified: text behind subject, real overlay footage (deferred in FX.md §6).

## 2026-12-05 — Factory polish pass (outside QA 7/10)
Captions in one lower-third zone, labels and cards at the top, disclaimer 32 px at y 1400 (`safe.ts`); shared finish layer `grade.tsx` (black floor, vignette, seeded grain); default tail 0.3 s; shorts pace target 2.8–3.6 words/s; whooshes on cuts. sugar-heart: care-team line moved on screen, final shot is the real jogging footage, 17.9 s. Lessons 5–8 in `FACTORY_LESSONS.md`.

## 2026-12-05 — THE FACTORY: one production line (owner: "one factory we agree on and keep improving" → "موافق")

- **Agreed line:** `FACTORY.md` (six stages with gates), `FACTORY_LESSONS.md` (numbered lessons), `AGENTS.md` now sends every new film there;
  Studio Engine, `story.mjs`, composer and Motion Canvas are frozen (kept runnable, not extended).
- **Command:** `node studio.mjs factory check|voice|stills|draft|final|pack|all <episode>` → `lib/factory.mjs`: factory gates (shot kinds, words,
  assets, credits, over-promise words), voice → frames plan (scenes 0.25 s before their first word, cuts and number landings 2 frames before their
  word, sound cues 3 frames earlier), balanced captions (DP chunks, manual `caption` breaks, `sub` replaces the caption), 5-bus mix with music and
  beds ducked under speech, stills sheet + flat-frame gate + black-floor warning, BT.709 encode, frozen-run gate, description + review request.
- **Engine:** `engines/remotion/src/factory/` — one `Factory` composition (props `{ episode }`, length from `plan.json`), shot kinds still, plate,
  number, sketch, title; overlays headline, tag, card, sub, note in fixed safe-zone slots (`safe.ts`).
- **Episode contract:** `voice.lead`, `voice.gap`, scene `shots[]` and `caption`, top-level `factory` block (schema + `timeline()`); shots cut on a word
  count as pattern interrupts in `retention()`.
- **Voice:** `tools/kokoro_tts.py` also runs the small `kokoro-en-v0_19` model (its own speaker ids).
- **Acceptance:** `episodes/sugar-heart/` rebuilt the V2 Short from data alone (scenes 0/112/274/416/620 of 766 frames vs 0/110/274/414/618 of 769 hand-timed).
Evidence: `test/factory.test.mjs` (9 tests), stills sheet, draft and final renders (`takes/sugar-heart/factory/`, not in git).

## 2026-12-05 — Guide gaps: Kokoro voices, lip-sync, episode contract, 3D thumbnail

Owner order: add what the Arabic guide has and the studio lacked (4K upscaling not now). Added:
- **Local narrator voices:** provider `kokoro` in `lib/voice.mjs` (Kokoro-82M, Apache-2.0, through sherpa-onnx; `tools/kokoro_tts.py`), `setup kokoro` downloads the model into `models/`, four English voices in `voice/voices.json`. Graceful fallback when a provider is not ready or a batch fails (`fallbackFrom`, `notes`); `final` only picks cleared voices.
- **Word times:** `lib/wordtime.mjs`; every generated line writes `<line>.words.json` and `voice script` writes film-time `words.json` (estimated inside the measured speech span, transcript-compatible).
- **Lip-sync:** `lib/lipsync.mjs` (Rhubarb Lip Sync 1.14.0, MIT; `setup lipsync` downloads the release into `bin/`), `lib/mouth.js` (cues → shape, smoothed pose, canvas and SVG mouths, film-clock merge), `node studio.mjs lipsync`, `voice script --lipsync`.
- **Episode contract:** `lib/episode.mjs`, `templates/script.schema.json`, `episodes/example-honey/` (research first), `node studio.mjs episode check|build` → voiceover, words, timeline from the real voice, lip-sync, thumbnail; retention rules measured (hook, promise, nested loops, interrupts, fluff, pace, pauses). Skill `retention-writer`; `EPISODES.md`.
- **3D thumbnail:** `lib/thumbnail.mjs`, `node studio.mjs thumbnail`, and `make.mjs` renders `config.thumbnail` on a final build.
- **Downloads:** `lib/download.mjs` (per-OS URL, check file, licence record; bz2 without bzip2 via Python).
Verified on Linux: Kokoro two lines (4.06 s, 1.14 s); full `episode build --voice --lipsync --thumbnail` on an English copy of the example (7 lines, 28.8 s voiceover, 104 words, 187 mouth cues, 1280×720 thumbnail, contrast 0.79); `test/guide-gaps.test.mjs` 13 tests. Not verified: Windows setup downloads, the Arabic example's voice (needs Windows Hoda or Azure), a film that draws mouths, a listening review.

## 2026-12-05 — Shorts kit: dead-air trim, hand-drawn look, local sound library (owner's guide gaps)

Owner: "keep going with Shorts and add what is missing" (from the code-driven studio guide; the rest already existed: voice-first timeline,
script.json, retention-writer, Kokoro, Rhubarb, ducking, loudness, stills QA, thumbnail).
- **Dead air:** `tightenSilence()` / `silenceFilter()` in `lib/voice.mjs` (ffmpeg `silenceremove`, tail via `areverse`); episode builds trim every
  line by default (`voice.tighten`). Note: ffmpeg keeps stop_duration + stop_silence of a long pause, so each is half of `maxPause`.
- **Hand-drawn look:** `engines/remotion/src/lib/Sketch.tsx` on Rough.js 4.6.6 (MIT): seeded, draw-on shapes, arrows and a bar chart; `SketchProof`.
- **Local sound library:** `node studio.mjs setup sfxlib` (sparse git clone; GitHub's zip/API are blocked here) of Meta-open-sound's
  Oculus Audio Pack 01 (CC BY 4.0, 289 sounds / 508 takes); `sfx "…" --local [--loop] --download=<film>` writes the credit. Openverse stays first.
Evidence: quick suite 215 pass / 0 fail (new: `test/sfxlib.test.mjs`, a real ffmpeg trim check in `test/voice-sound.test.mjs`); SketchProof stills; library search for whoosh / rain / sting.

## 2026-12-05 — "Sugar and your heart" V2: recut on billy's visual kit after Grok's review

Grok scored the first final 7/10 and advised against publishing (the "sandpaper" picture sold a wrong mechanism, the ending over-promised).
The owner then asked for world-class graphics and, after seeing billy's kit, said "billy's work is enough — learn to do like him".
The Short is recut on billy's plates and edit plan: heart key art from frame 0, artery cutaway → blood flow (original Blender), ×2 over the softened
heart, real footage for the habits, a clean takeaway; new VO, quieter heart, no beeps, no flashes. 25.6 s, every YouTube check PASS.
Our own Blender pipeline (bpy 4.5 wheel + Cycles CPU, BodyParts3D heart) works here and stays in `sugar-heart/blender/` as a tool.

## 2026-12-05 — "Sugar and your heart": 30 s English Short, final with real media (sugar-heart)

Owner order: a 30 s Short on how high blood sugar harms the heart, real photos, real sounds, a very human English voice; "start with a quick draft and the free voice".
- **Film:** `engines/remotion/src/videos/sugar-heart/` (LEDGER there) — six scenes timed by the voice (Kokoro `am_michael`, offline): beating 3D heart, inside the
  artery, a vessel cross-section with a hurt nerve and a skipping ECG, "×2" built from sugar grains (CDC), the vessel healing, "Check your number".
- **Real media through the AI mailbox:** Openverse/Unsplash/Freesound are blocked here, so billy sourced 12 photos, 4 SFX and the music
  (`public/sugar-heart/`, credits table there). The film uses 4 photos (sugar opener, walk, plate, meter), one stethoscope lub-dub re-placed on every
  score beat, scrape, water, one monitor beep re-timed, and Kevin MacLeod's excerpt end-aligned on the end card. CC BY lines go in the description.
Evidence: draft at half scale (111.6 s render), stills check of the real photos, full-resolution final, YouTube pack `--fix`.
## 2026-12-05 — Merge everything, always (owner order)

Owner order: "merge automatically, always, everything from any branch that needs merging". `AGENTS.md` now says agents open AND merge their pull requests
(main brought in, conflicts resolved keeping both intents, quick suite green, CI waited for). Merged today: Animation #51, #38, #43, #47, #53 (Rave Studio,
had no request), #54 (the 2026-11-09 engine audit, had no request; its fixes carried onto main's newer code: build lock, review token, "//host" links
refused, doctor rows by name, collection alias, real image sizes, Meta reel band, taste judges the newest final), and Video-Creation #1.
Evidence: quick suite 202 pass / 0 fail on the audit merge; CI on each request.
## 2026-12-05 — First Arabic cartoon Short: "the bridge" (bridge-ar)

Owner order: "make the first cartoon Short about the bridge story, in Arabic, with a man's voice (Edge TTS?)".
- **Film:** `engines/remotion/src/videos/bridge-ar/` — the upstream bridge picture (MIT) retold with our own Arabic script, an offline Arabic male voice,
  burned-in Arabic captions (Cairo, inside the Shorts band) and the upstream march/SFX synths; 1080×1920, 30 fps, ~77 s. LEDGER beside it.
- **Voice:** Edge TTS is blocked here (speech.platform.bing.com; the network change was declined), so Piper `ar_JO-kareem` via sherpa-onnx; **pin `sherpa-onnx<2`**
  (2.x fails with "phoneme_codepoints is empty"). Fully voweled MSA reads correctly; unvoweled text guesses vowels.
- **Timing by remap:** `tools/build_audio.py` stretches each picture section to its spoken line (`remap.json`, fractional source frames = smooth slow motion)
  and remaps the music/SFX stems with `atempo` by the same map, so footfalls stay on the picture.
- **Fixes to run the template on our pins:** `@react-three/postprocessing` 3.2.x creates its composer in an effect, so Remotion's single `advance()` per frame
  draws nothing (blank frames); pinned 3.0.4 (+ `postprocessing` 6.39.6 for three 0.186). `render.mjs` gained `REMOTION_STILLS`, `REMOTION_SCALE`,
  `REMOTION_FRAMES`, `REMOTION_PROPS` and browser error logging.
- Openverse first: blocked here (api.openverse.org 403) — recorded; the synth fallback applies.
Evidence: 13 QA stills (one per section), a 60-frame full-size test (2.2 s/frame on the cloud CPU). Delivered: the owner's 15 s cut `BridgeAr15`
(450 frames, every YouTube pack check PASS after a yuv420p/BT.709 re-encode — Remotion's h264 is yuvj420p/bt470bg by default). The 77 s cut is not rendered yet.
Not verified: the voice by ear (no speakers in the cloud); the Kenney props (kenney.nl blocked) are missing.

## 2026-12-05 — The animated-shorts video: documented, learned, one tool fixed

Owner order: "get every word, document it and learn from it" for the author's video (YouTube OtbLL6OBNE4). YouTube is blocked in the cloud session and the network change was declined twice, so the owner supplied an Arabic summary; a request also waits for Grok in the Inbox.
- Kept word for word in `docs/studio/ANIMATED-SHORTS-VIDEO.md` (with a note on two figures the repo does not match: "5,000 images", ~4 vs 3.7 words/s); a copy in Video-Creation `tools/animated-shorts/VIDEO_NOTES.md`.
- New rules in `TECHNIQUES.md` (original audio track, 30 fps analysis, story-driven light, no pure black, idea/fact check, stills first, render small + upscale, 7/1/4 agent split) and two lessons in `CRAFT.md`.
- **Fix, `tools/reference_motion.py`:** the video's lesson — a tracker blind to slow push-ins — was true of ours. Synthetic zoom clips: 0.15 %/frame push read as a pan in 22 of 29 pairs, 0.1 %/frame missed in 29 of 29. Thresholds are now per second (`classify()`), slow pushes are labelled "slow creep", and a still frame is a hold, not a pan. After: still → hold 29/29; 0.1 %, 0.15 %, 0.2 %/frame → push 29/29; a 40 px/s pan → pan 27/29. Test in `test/forensics-tools.test.mjs`.
Not verified: the video itself was not seen or heard here.

## 2026-12-04 — Remotion renders through the guarded path (review fix, PR #51)

Codex review (P1): `engines/remotion/render.mjs` rendered straight, bypassing the render rule (orphan reap, memory headroom, build log). `buildCmd`'s guard is now `guardedRun()` in `studio.mjs`, shared by `build` and the new `node studio.mjs remotion [Comp] [out.mp4]` (refuses below 2 GB headroom, logs to `takes/remotion-<Comp>/build-full.log`); `render.mjs` exits 2 unless started by it. Evidence: direct `node render.mjs` refused; `node studio.mjs remotion Proof` rendered in 15.0 s, exit 0, log written; quick suite green.

## 2026-12-04 — YouTube upload and study fetch

Owner order: "do both" (a YouTube downloader and direct upload to the channel).
- **Upload:** `lib/ytupload.mjs`, `node studio.mjs youtube login | upload <video>`. YouTube Data API v3 with Node fetch only: PKCE loopback sign-in, refresh token in `~/.config/animation-studio/` (never in a repo), resumable 8 MiB chunks with resume-on-error, thumbnail and caption upload. Private by default; YouTube's limits (title 100, description 5000 bytes, no `<`/`>`, tags 500, scheduled = private) checked before sending, so an unfilled pack placeholder can never go up. `--dry-run` prints the request.
- **Fetch:** `lib/ytfetch.mjs`, `node studio.mjs fetch <url>`, `setup youtube` (yt-dlp 2026.11.23, Unlicense). Public/unlisted, ≤ 300 s, ≤ 720p, no live, no cookies; `source.json` records the licence and the rule (standard = study only, CC = reuse with attribution). A network block is reported as such.
- Guide: `YOUTUBE.md` §6 (the owner's one-time Google Cloud steps).
Evidence: `node --test test/ytupload.test.mjs` 5/5 (fakes, no network); CLI: dry run on a 3 s clip, the placeholder refusal, login without a client file. yt-dlp installed here; the cloud network blocks youtube.com (proxy 403), so no real fetch ran.
Not verified: a real sign-in and upload (needs the owner's Google Cloud client), a real fetch.

## 2026-12-04 — Blender and Godot running in the cloud session

Owner order: "we need Blender and Godot". Godot 4.5.1 installed with `native/install.sh godot` (hash checked); `native/preview.sh godot` wrote the 2 s preview video. The proxy refuses download.blender.org, so `install.sh bpy` installs Blender 5.3.0 as a Python module from PyPI (cached venv) and `preview.sh blender` runs the same script with `STUDIO_BLENDER_PY`: scene.blend + Cycles PNG in ~3 s. Fixed the demo: its teal was viewport-only and Cycles rendered grey; the Principled BSDF now carries the colour. `install.sh` download time is `STUDIO_DOWNLOAD_MAX_TIME` (default 300 s).
Not verified: the Blender app 4.5.15 download (host blocked here), a Blender scene used in a film, GPU rendering.

## 2026-12-04 — three.js and Remotion installed

Owner order: "install both". `node studio.mjs setup gpu` → three 0.186.1 + pixi.js 8.22.0 in `vendor/` (caps: three ready, pixi ready). Remotion 4.0.548 as an isolated project `engines/remotion/` (exact pins, own README, `render.mjs` using the machine's Chromium so nothing is downloaded); capability `remotion` LEARN → EXPERIMENTAL.
Evidence: `node render.mjs` rendered `Proof` (three.js cube, 1080×1920, 30 fps, 3.0 s, H.264) in 14.2 s; three frames looked at. Not verified: the claude-animated-shorts bridge source inside Remotion (needs @react-three/postprocessing), Windows Chrome path. Licence: Remotion needs a company licence above 3 people.

## 2026-12-04 — claude-animated-shorts: one copy, lessons and Video-Creation copy

The same upstream was vendored twice the same day (this branch as `toolkit/claude-animated-shorts`, main as `toolkit/claude-animated-shorts`, entry below). Merged onto main's copy: the duplicate folder, skill and manifest row were removed and every link points at `claude-animated-shorts`. Kept from this branch: the numbers in `TECHNIQUES.md` (script formula, camera, depth, light, ink, sound), the measure-then-match lesson in `CRAFT.md`, `YOUTUBE.md` §2b, and a copy for the Video-Creation repo (`tools/animated-shorts/`). The wrapper skill now notes that Remotion is installed in `engines/remotion/`.

## 2026-12-04 — YouTube layer: Shorts format, upload pack, retention guide

Owner order: "videos and Shorts on YouTube made as code in the browser, turned into professional uploads, at the level of the big channels".
The studio's vertical delivery was built for Meta Reels; nothing modelled YouTube.

- **`shorts` format (Studio Engine):** 1080×1920 with the text band [48, 288, 888, 1248] (right-side buttons, bottom channel/caption row; strictest third-party measurement, verify in the app). `--format=shorts`; a spec's `reel: {}` overrides apply first, then `shorts: {}` (`spec.mjs` `INHERITS`); `only: "reel"` elements stay in. The player now takes the safe box from the named format, not the first one with the same size; the critic treats `shorts` as portrait. `studio.mjs` placements: `shorts` added, the `reels` note no longer claims YouTube.
- **`node studio.mjs youtube <video>` (`lib/youtube.mjs`):** measured upload checks (H.264, yuv420p, BT.709, AAC, fps, loudness −14±1 LUFS / ≤ −1 dBTP), Short or video (vertical/square ≤ 180 s), YouTube chapter rules on chapters from the spec (`"chapter"` on a scene) or a `0:00 Title` file, `chapters.txt`, a `description.txt` skeleton (no invented copy), three thumbnail candidate frames, captions copied, and `--fix`: a loudness-corrected copy with the picture stream copied.
- **`YOUTUBE.md`:** the two shapes, retention craft for code-made films, the production path and sourced platform facts.

Evidence: `node --test test/youtube.test.mjs` 5/5 (one encodes a real 2 s clip and fixes its loudness to −14 LUFS); CLI run on a 40 s landscape test clip: 3 valid chapters, fixed copy −14 LUFS. `aixhr --format=shorts --stage=stills`: the text gate refused the reel layout (CTA pill, host names, comparison cards under the Shorts UI) — the format works and a reel is not automatically a Short. `npm test`: 189 tests, 170 pass, 0 fail, 19 skipped.
Not verified: a Short rendered final and posted; the real YouTube app overlay; YouTube's own loudness behaviour; Arabic captions upload.
## 2026-12-05 — Arabic code-driven studio guide (docs only)

Owner order: put the Arabic guide on the Animation repo. Added [`docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md`](../docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md) (owner text kept; Markdown headings, lists and code spans only), and linked it from the root handbook and `docs/studio/PROJECTS.md`. Documentation only; no studio code or pipeline changes. Not verified: none of the guide's proposed tools were installed or run in this change.

## 2026-12-04 — claude-animated-shorts vendored (DONE)
Owner order (a YouTube video, "get this tool and put it on the Animation repo"): Mr omi's free Claude skill, MIT, from the video description.
- **Vendored** into `studio/toolkit/claude-animated-shorts/` @ e3b817b (SKILL.md, README, STYLE_BIBLE, 7 reports, `templates/` source, LICENSE): wrapper skill
  `claude-animated-shorts`, SKILLS.md row, capability row, TECH_RADAR row, toolkit README row, Arabic guide in `docs/studio/SKILLS.md`.
- **Left out on purpose:** `references/frames` and `references/sheets` (about 18 MB of another channel's frames; upstream says study only). Code was read: no network calls,
  only ffmpeg subprocesses.
- **Caveat:** its render route uses Remotion (company licence above 3 people). Not run here; no film made with it yet.
## 2026-11-19 — Rave Studio: 3D concert visualiser, two-deck DJ, lighting desk, director, layers, recording (Blender + Godot)

Owner (2026-11-19, with three "Trance Plus" pages and two stage references): go beyond them to world level, use Blender and
Godot, transitions, layers, far more controls, recording, mixing, a full DJ, 3D and effects.
Built `studio/web/rave-studio/` (see its README and DESIGN): one offline HTML file (~1.5 MB) with four worlds, Blender-modelled
stage assets (GLB + a Cycles key-art render), a live trance generator (4 original tracks) and file decks with offline
analysis (colour waveform, tempo, beat grid, drops found ahead), mixer with auto transition, master FX with a tempo-locked
trance gate, a lighting desk that follows song sections, an eight-shot director with ten transitions, a layer compositor,
video + WAV + PNG recording, MIDI learn, scene memories and a Godot 4.5 companion that loads the same GLB and renders
offline movies. Proved: no page errors desktop/phone; audio measured; WAV/video/PNG files written; a 20 s Godot movie
synced to a mix recorded from the web app. Not proved: real phone GPU, Safari, a MIDI device, the owner's verdict.

## 2026-11-11 — Improvement pass: front door, servers, any-model door, web builder and the gallery

Owner order: "improve this app in all ways possible". The studio was probed the way it is used (every command with wrong input, malformed specs, the web check run on every page we show) and each defect found was fixed with a test.

- **Front door (`studio.mjs`):** the help printed 12 of 28 command lines; it now lists every command in five groups from one table (`HELP`/`COMMANDS`), `help <word>` filters, a mistyped command names the nearest one and exits 2 (it used to print the help and exit 0). A failed command prints one line instead of a stack (`--debug` adds it). `new --duration=abc` wrote a film with `NaN` seconds and `--duration` alone a 1-second film: both are refused. `route`, `mixcheck`, `voice`, `director`, `review`, `build`, `taste`, `triage`, `storyboard`, `web`, `moves`, `sfx` name what is missing. The doctor marks optional rows NOTE, not FAIL.
- **Local servers:** `lib/serve.mjs` answers byte ranges and HEAD, serves a folder's index, knows video/audio/font/3D types and lets previews turn the hour-long cache off (`web serve`, `lab`, `gallery` now show an edit on reload). The review server refuses notes/approvals from another origin or host and requires POST.
- **Any-model door (MCP):** arguments are checked against each tool's schema before it runs; `film_taste` accepted sibling folders such as `studio/out-old` (prefix test); a refused `film_plan` no longer leaves a half-made film; one corrupt spec or job file no longer breaks `film_list`/`film_job`; `web_check` takes `all: true`.
- **Engine checks:** a spec with `beats: 4000000000` passed lint and froze the critic; the shared clock now refuses films over an hour by name. The critic returns "broken spec" on an unlinted spec instead of a TypeError.
- **Web builder:** `layout.width: "wide"` did nothing (a max-width on a width-sized box) and is now 1440 px; pages get a tab icon, sharing tags and, when given, a canonical link and share image; validation refuses a missing brand/title, empty headings, malformed items, script links and in-page links to nowhere (a `null` section used to crash it); buttons answer hover and press; in-page links clear the sticky header; print styles.
- **Web check:** two new lights (`missing-files`, `names`), `--all` lists every finding, and a sideways carousel is no longer reported as page overflow.
- **Gallery:** the audit had never been run on the specimens. Before: 7 of 7 specimens and the gallery page "not ready" (contrast on six, a missing description on Athar; the gallery page had no viewport line, so served on its own a phone drew it 980 px wide). After: all eight "ready", 0 red. Also fixed: invisible doctor initials (لُمى), a drawer shadow on the page edge (عُدّة), every control the check found under 44 px on a phone. Lessons: `web/gallery/LESSONS.md` rule 8.

Evidence: `npm test` 184 tests, 165 pass, 0 fail, 19 skipped (before: 174 / 156 / 0 / 18). `test/frontdoor.test.mjs` (6), `test/web.test.mjs` (+3, the browser one run once with `STUDIO_RENDER_TEST=1`), `test/director.test.mjs` (+1). `web check example`: ready, 22 green. Engine `demo --stage=stills`: text OK. Not verified: real phones; Safari; Windows; the owner's verdict on the gallery; no film was rendered beyond stills.

## 2026-11-10 — Emil Kowalski's interface skills

Owner order: "learn and add them to our design". emilkowalski/skills @ 715c180 (MIT, 18 text-only skills, no scripts) vendored whole in `toolkit/emil-skills/` with the wrapper skill `emil-skills`, routed in SKILLS.md, WEB.md, web-director, FOUNDATION.md and AGENTS.md. Adapted: interface budgets (press 100–160 ms, dropdown 150–250 ms, never `ease-in` or `scale(0)` on UI) sit beside the world's motion grammar; React/Sonner/Vaul advice becomes CSS/WAAPI on static sites; subtle springs only for gestures; Arabic never split and gestures mirrored in RTL. Not installed with `npx skills add` (unpinned). Not verified: no site built or reviewed with them yet.

## 2026-11-10 — Web foundation: the "Fable 5.2" level

Owner order: the 76 studies at miaai-lab.github.io/Claude-Fable-5.2-HTML-Files are "exactly the level I want; make it the foundation of the websites section". All 76 files and briefs were downloaded and measured (76/76 reduced motion, focus-visible, aria and lang; 0 network requests or libraries; SVG 71, Canvas 52, WebGL 8, Web Audio 38; briefs 517–1,127 words) and the seven brand landing pages were viewed at 1440 px and two at 390 px. New [`web/FOUNDATION.md`](web/FOUNDATION.md) (twelve laws, Arabic/real-client adaptation, a 12-question stage-D bar, study map), [`web/templates/WORLD_BRIEF.md`](web/templates/WORLD_BRIEF.md) and DESIGN.md §0. WEB.md, the web-director skill, gallery/LESSONS.md, ART_DIRECTION.md and AGENTS.md point to it; it overrides older taste rules (one family, restraint in motion) where they disagree. Documentation only: no site was built to the new bar yet, and nothing from the reference (no licence) was copied.

## 2026-11-07 — Masar coach site, round 2: human-like swarm motion

Owner: "faster, more agents, random, circular, wavy, smooth like a human hand, like the original". `build-swarm.js` now drives all agents from one requestAnimationFrame loop: random cubic arcs and S-curves with a minimum-jerk profile, a small wave, overshoot and spring-back, 3-ghost trails, idle loops and drift, nearest-part picking, and boxes that grow with the cursor drag. 14 agents on desktop, 8 on phones; an element builds in ≈ 0.35 s. `web audit`: no red. Artifact republished.

## 2026-11-07 — Masar coach site, round 1: English and a professional redesign

Owner: "faster, bigger arrows, all English, professional design, colours and fonts". The page is English/LTR with Manrope + Instrument Serif and a cobalt / navy / warm-paper palette; the swarm builds an element in ≈ 0.45 s (was ≈ 0.7 s), agents are 28 × 35 px with larger tags, and the bar/agent labels follow the page language. `web audit`: no red. Artifact republished.

## 2026-11-07 — Build swarm and the مَسار coach site

From two owner references (a recording of a site built live by a swarm of cursors, and a coach-template screenshot): reusable `web/motion/build-swarm.js` (agents, live W × H selection, guides, word/number/photo reveal, control bar, instant finish off-screen, reduced-motion still page) and an original fictional Arabic coach site `web/gallery/specimens/masar-coach.html` with 11 CC0 photos. `web audit`: no red lights at 390 / 820 / 1440 and reduced motion. Published as a private artifact. Not verified: real phones, the owner's verdict.

## 2026-11-10 — Owner answers on the audit

Reel safe box unified on the published Meta band in `studio-engine/brand/brand.json` (same as `studio.mjs new`); `films/demo` text moved inside. Loudness range became a note (`lib/measure.mjs`). The root screen recording left git. New dev-only `npm run typecheck` (`studio/tsconfig.json`, TypeScript 5.9.3, pinned in `package.json` and `package-lock.json`) with JSDoc fixes in 10 modules; CI runs it.

## 2026-11-09 — Engine audit fixes

Fixed the confirmed bugs and broken links from `docs/studio/ENGINE_AUDIT_2026-11-09.md` in six commits: lock for one browser job at a time (`lib/procs.mjs`), time-sliced renders that resume with any worker count (`lib/render.mjs`), one duration for engine films, data-driven final extras and one finishing checklist in `make.mjs`, a spec vocabulary (`studio-engine/lib/vocab.js`), brand and config validation, `audio.sounds` with licences, safer Openverse downloads, sites and review approvals. Proved: quick suite, end-to-end build test, a refused second build, a resumed render. Unverified: Windows, a full engine final with narration. The report's status table lists what stays open.

## 2026-11-09 — Engine audit report

Added `docs/studio/ENGINE_AUDIT_2026-11-09.md`: a code review of the front door, build, render, Studio Engine, web builder and MCP server, with file and line for each finding, the fix and the test. Proved by running: truncated help, `review`/`taste` opening the source folder, extras tied to the `hero60` name; by calculation: engine films at BPM 110 fail the frame-range check. No code changed. Unverified: every finding marked READ, and the modules the report lists as not reviewed.

## 2026-11-07 — Remove the Arabic sales page

Deleted the root draft page (`index.html`, `.nojekyll`, `series5/`) and `.github/workflows/pages.yml`, which published only that page. Removed the handbook row that pointed at it.

## 2026-11-06 — Gap tools integrated

- Industrial kit: three-bvh-csg, three-mesh-bvh and postprocessing joined the `gpu` profile and the composer import map; our own `lib/mechparts.js` (involute gears that mesh, pump body, bolts, explodeAt) replaces build123d for parts we design; `lib/xray.js` adds the capped cutaway and the X-ray shell. `examples/industrial-study` (6 s gear pump: cutaway, ghosted cover, working gears, explode → reassemble, outlined drive gear) rendered identically in two runs → `industrial-3d` EXPERIMENTAL.
- Web delivery: `web optimize|images|fonts` (FFmpeg WebP/AVIF srcset, fontTools WOFF2 subsets renamed for the OFL) and `web speed` (our phone estimate; `--lighthouse` runs Lighthouse 13.6.0). Fixture page: 85 → 100, 910 → 95 KB; real Lighthouse 100.
- Media: `upscale` (Real-ESRGAN ncnn when installed, labelled Lanczos otherwise) and `stems` (audio-separator when installed, labelled mid/side otherwise), each with a sidecar record. New profiles: `webperf`, `stems`, `cad`, `upscale`.
- Ideas from Spark, Chatterbox, ACE-Step, Theatre.js and ComfyUI recorded as LEARN in TECH_RADAR.md.
- Not verified: the Real-ESRGAN and audio-separator AI routes (not installable in the cloud session), build123d, and anything on the owner's Windows PC.

## 2026-11-06 — Tool gap review

Compared the studio's capabilities with well-known GitHub tools and recorded 13 dated decisions in [TECH_RADAR.md](TECH_RADAR.md) ("Gap review against the whole repo"). Research only: nothing installed, cloned or promoted in `capabilities.json`. Next pilots: three-bvh-csg + postprocessing + build123d for the first industrial scene; Lighthouse, sharp and font subsetting for sites; Real-ESRGAN and audio-separator when a film needs them.

## 2026-11-06 — Athar shelf

Added an original Arabic [interactive shelf](web/gallery/specimens/athar-shelf.html), gallery entry and native links for the no-script reading experience.

## 2026-11-06 — Design reference sources

Linked the [owner-supplied reference catalog](../docs/studio/DESIGN-SOURCES.md) into web direction and research, with a mobile-friendly carousel study and optional connector links.

## 2026-11-06 — Portable Blender and Godot

Added [pinned Linux runtimes and a remote preview workflow](../docs/studio/NATIVE-ENGINES.md), with editable Blender and Godot demos.

## 2026-11-06 — Web and video research kit

Added the [research lab](../docs/studio/RESEARCH.md), ten pinned upstreams, a browser design inventory, a per-frame timestamp index and optional local OCR.

## 2026-11-06 — Repository documentation handbook

Added the [Arabic front door](../README.md) and linked guides for project intake, skill routing, milestones, troubleshooting and documentation ownership.

## 2026-11-06 — Prompt library, hero motions, one-section edits, publish guide, site reel (DONE)
Owner: apply the Skill Leap AI website video report in full, as additions, without publishing, merging or bumping a version.
Before the work, the unmerged branches (`ccr-62b4b736-sfc6qc`, `codex/reference-led-art-direction`, `codex/web-showcase-foundation`) were merged
into the working branch; the two codex branches were already squashed into main (#35, #36), so main's newer side was kept in each conflict.
- **New:** `web/prompts/` (7 groups, 12 briefs tied to gallery examples, Arabic/English template with site.json slots, 12 follow-ups);
  `web prompts`, `web prompt <id> --site=`; five gallery examples (pipe, 3D bottle with a still twin, pen, edit timeline, RTL split panels) and
  `gallery/devices.html` (three sizes side by side); site-engine section `story` (one hero motion with a required reason); `photos/` + credits
  warnings; placeholder-contact warnings; portable-output check; `web edit <site> --section=`; `takes/web/<site>/REVIEW.md` for the phone
  review; `web reel <site>` (1080×1920 scroll short); `web/PUBLISH.md`; the one-day package in `COMPANY.md`; effort rule in `ANY_MODEL.md`.
- **Proof:** `test/web-prompts.test.mjs` + the three web tests (14 pass). Chromium at 390 and 1440 + reduced motion for the five examples,
  the device page and the gallery: no script errors, no sideways scroll; the bottle renders in 3D and falls back under reduced motion.
  A throwaway copy of the example site with a story section: `web check` all green, `web edit` saved one section and shot only it,
  `web reel --seconds=3` gave a 90-frame 1080×1920 H.264 file; the copy was deleted.
- **Not verified:** real phones and tablets; the owner's verdict on the new examples; a real client site through the prompt library;
  Netlify and the artifact route (no publishing was done, by order).

## 2026-11-05 — Emil Kowalski's skills adopted; gallery re-choreographed (DONE)
Owner sent the /choreograph post: "learn this well".
- **New:** toolkit package `emil-skills` (MIT @ c8a7962: 13 web/motion skills + 2 cheatsheets) and wrapper skill `emil-skills` (RTL flip, CSS role pattern, timeline in DESIGN.md §C, film shots).
- **Applied:** the six gallery examples lost their per-section scroll reveals, the tab stagger, the dashboard loop and the slider lag; each has one role-cast hero entrance (`web/gallery/LESSONS.md` §Motion).
- **Proof:** frame-by-frame Chromium capture at 0/100/200/400/900 ms (one wave, < 1 s), reduced-motion run, no script errors. **Not verified:** real phones.

## 2026-11-03 — Gallery round 2: learned from 14 professional sites (DRAFT)
Owner: "very bad — fonts very bad, design and copy very bad; look at professional sites and learn from them well".
- **Research:** Chromium visits of 14 sites, computed type measured (`web/gallery/LESSONS.md`). Bot-checked sites were skipped, not bypassed.
- **Changed:** gallery page and six new examples rebuilt to the measured rules; the 12 sketches deleted. `WEB.md` now points every site at `LESSONS.md`.
- **Learned:** decorative Arabic display faces read as amateur; pros ship one text family (IBM Plex Sans Arabic at Tamara and Foodics). Copy is Modern Standard Arabic: promise, one line, one button. When photos are limited, draw the product UI in code (Stripe's method).
- **Not verified:** real devices; owner's verdict.

## 2026-11-03 — Website design gallery + first flagship example (DRAFT)
Owner order: a site to see many website designs we can make, choose from them, rate our existing work and improve it; then, with Behance references, "above this level and better".
- **New:** `web/gallery/` (`node studio.mjs gallery`): filterable wall of live previews, a viewer at phone/tablet/desktop, likes + 4-criterion stars + verdict + note per item, saved to the artifact database when published (localStorage locally) and a copyable summary. 13 directions in `specimens/` (flagship `pulse-gym.html` with CC0 photos; 12 sketches) and 4 existing pieces in `work/` with honest notes.
- **Learned:** Openverse `license=cc0&source=stocksnap` gives usable 960 px photos (larger sizes 404); frame them instead of stretching full-bleed. Outlined (`-webkit-text-stroke`) Arabic shows seams where letters join: use solid fills.
- **Not verified:** real devices; the 12 sketches are below flagship level until upgraded.

## 2026-10-30 — Quick suite green on the owner's Windows checkout (DONE)
After merging Motion Lab gaps (PR #28) and the baker branch, three quick tests failed on Windows only.
- **Fixed:** `lib/agents.mjs` reads skills as LF, so a `core.autocrlf` checkout passes the skill format and mirror check;
  `test/whisper.test.mjs` and `test/engines.test.mjs` compare paths in POSIX form (resolve/join give `I:\…` on Windows).
- **Proof:** `npm test` on Windows. **Not verified:** a real whisper.cpp or Motion Canvas run on Windows.

## 2026-10-27 — Frame triage: code checks every frame, the critic opens only the flagged ones (DONE)
Owner order: build the idea from a SageCut post (levantolabs; learned from the picture, nothing installed or copied).
- **New:** `lib/triage.mjs` + `node studio.mjs triage <video> [--format=reel] [--brand=…|--palette=…] [--ask="q1|q2"]`: 4 frames/s measured in code
  (blank, frozen ≥ 1 s, text box under the floor, text at the frame edge or outside the safe area, off-brand text colour, size/fps/loudness/true peak),
  neighbouring flags merged into moments, the worst ≤ 12 written as full-size stills with a pink box + `CRITIC.md` (open only these, answer these
  questions, reply as a ledger). `tools/textboxes.py` locates text with PaddleOCR's PP-OCRv3 detector (2.4 MB ONNX, Apache-2.0, from the pinned
  rapidocr wheel on PyPI); without it the text checks say "not measured". Capability `frame-triage` (EXPERIMENTAL).
- **Proof:** `test/triage.test.mjs` 3/3 on a synthetic clip (tiny caption, frozen pink title, text cut by the edge, black second, quiet tone).
  Baker reel: 169 frames measured, 5 opened (all painted details, no real defect), every delivery check PASS.
- **Rejected on the way:** a hand-written stroke/contrast text finder flagged oil-paint texture everywhere and missed pink type on olive (CRAFT lesson).
- **Not verified:** the critic step itself on a real client film; the detector on very stylised display type; Windows timing.

## 2026-10-27 — «عم حسن والفرن»: first film from owner-generated stills and Veo clips (DONE)
Owner order: build the 40 s vertical oil-painting short from PROMPTS.md with the 9 stills (Gemini / ChatGPT Image) and 4 Veo clips on the branch.
- **New:** `studio-engine/films/baker/make.py` (band crop, 2.5D depth parallax with Depth Anything V2 small, oven-light flicker, muted clips on the
  strongest beats, narration + captions + ducked score, QC). Output `out/baker/baker-reel.mp4` (not in git).
- **Proof:** 1080×1920, 30 fps, 42.2 s, −13.8 LUFS, true peak −6.1, LRA 1.6, no black or frozen span mid-film; contact sheet looked at.
- **Not verified:** an Egyptian voice (narration is the local Piper ar_JO voice, a draft until the owner adds an Azure key); 42 s, not 40.

## 2026-10-27 — Painted shorts rebuilt after studying Shorts Animator (DONE)
Owner order: "build everything" from the comparison with Shorts Animator (read only; no licence, nothing copied or run).
- **New:** `lib/brush.js` (our GPU brush pass: oil/gouache by anisotropic Kuwahara + stroke cells, watercolour, ink, pastel, flat; looks + words → numbers),
  `lib/storykit.js` (drawing kit with a jointed figure rig and 12 poses), `painted` rebuilt as flat drawing → paint pass with camera moves and shot
  windows, `caption` in ≤ 5-word chunks (box or plain), `story.mjs` shots on caption chunks, moves, close-ups, `--recording`, `--plan` + `scenes.js`,
  `--style`, `--captions`, `post` 4:5 format, `fast.mjs` quick render; `STUDIO_GPU=hardware` for the graphics card; run.mjs passes gpu, scenes.js and paint scale.
- **Proof:** stills of fable-test (oil, 6 shots) and kit-test (custom lighthouse + two people, gouache, square) looked at; fast.mjs rendered fable-test
  (16.1 s, 194 drawings, −13.5 LUFS, 287 s on this CPU box); story tests 9/9, engine tests 33 total pass.
- **Not verified:** a narrated film with a real voice; `--recording` on a real file; the speed on a graphics card; run.mjs final gates on the new painted path.

## 2026-10-26 — Text → hand-painted short: story.mjs + painted/caption elements + square format (DONE)
Owner order: "build everything that is missing" for shorts like Tobi's Shorts Animator (a verse or story + a look → painted, narrated, captioned, scored).
- **New:** `studio-engine/story.mjs` (text → spec: line split, word-driven composition, voice per line via `lib/voice.mjs` mixed into `voice.wav`,
  scene lengths from the voice or reading speed, calm score); elements `painted` (watercolour / oil / crayon / ink / storybook landscape that boils
  12×/s, parallax drift, paper grain, rain/snow/birds, a figure) and `caption` (word-lit line; `run.mjs` passes voice word times);
  `square` 1080×1080 format; the player picks the safe area of whichever format matches the frame.
- **Proof:** `films/fable-test` (3 Arabic lines, watercolour, reel, 12.4 s, no voice) passed every build gate: −14.2 LUFS, LRA 2 LU, safe-area text, no
  frozen span; taste lights yellow on motion (a calm film). `films/looks-test` stills: oil, crayon, ink in square. `test/story.test.mjs` 4/4,
  engine tests 25/25.
- **Not verified:** a narrated film (no voice model or key in this cloud session); word-timed captions from a real voice; Azure/ElevenLabs.

## 2026-10-25 — Poster-grid music video recipe (DONE)
Owner order: learn and add, from a post with three prompts (Poster Grid, Style Infection, Temporal Mosaic). Written in our words as
TECHNIQUES.md "Poster-grid music video" (cells as clip-paths over one footage layer, centre in sync, beat-locked waves, house limits) and a
TECH_RADAR row (LEARN, no dependency). Not verified: no poster-grid film rendered yet.

## 2026-10-25 — Elaya's design skills vendored; 15 design resources judged (DONE)
Owner order (two X posts): "learn and take what is useful for us".
- **Vendored** (MIT, elayadesign/ai-design-skills @ 38bbe57) into `studio/toolkit/`: `design-to-motion` (static design → pixel-exact
  showcase loop with per-visual stories and seam/empty-beat/rest/overflow checks) and `landing-page-design` (one action, intake, structure,
  conversion copy, states, ship list, tagline word reveal). Wrapper skills of the same names, routed in `SKILLS.md`, 2 EXPERIMENTAL
  capability rows, `toolkit/README.md`, `web/WEB.md`, skills `web-director` and `film-director`.
- **House rules on top:** its Latin fonts, gradient heading text, glass nav and invented "organic" numbers lose to §B, Impeccable and
  data-honesty; exports stay 30 fps unless the owner asks for 60.
- **Learned:** TECHNIQUES.md "UI showcase loops and landing pages"; TECH_RADAR.md dated rows for both skills and the 15 sites.
- **Not verified:** a film or site made with either skill; the 15 sites could not be opened from this cloud session (DNS blocked), so their
  rows rest on the post and secondary sources.

## 2026-10-24 — Motion skills, physics, covers, Motion Canvas, captions, lab (DONE)
Owner scope closed the same day as the ten-repo toolkit. Pins and licences are in `README.md` "Integrated open-source repos".
- **Vendored:** greensock/gsap-skills @ aed9cfd (MIT; the GSAP library is the standard no-charge licence and is not copied) and dylantarre/animation-principles @ 8359713 (MIT). Critic scores six principles. Review fix: `principle-arc` no longer looks for arc/via/bend fields. A bend is two morph keys (x in one, y in the next, or an intermediate key off the line).
- **Physics:** `@dimforge/rapier3d-compat@0.21.0` (Apache-2.0) via `setup physics`. Patterns from pmndrs/react-three-rapier @ ae5c3fe (MIT), not a port. `bake()` at 1/120 or 1/240, `sample(t)` per frame. Study `examples/physics-study`.
- **Anatomy:** `web/explainers/anatomy`, original coffee grinder, tree-shaken Three.js 0.186.1 (MIT).
- **Covers:** satori 0.63.2 and @resvg/resvg-js 2.6.2, both MPL-2.0, unmodified (`setup covers`). Arabic card stayed on Satori (joined letters, right alignment).
- **Motion Canvas:** isolated `engines/motion-canvas`, npm 3.17.2, each installed LICENSE MIT. Keep the pin. Upstream @ 7b91435 marks `packages/ffmpeg` GPLv3 (same version string). No headless CLI. Vite needs the CommonJS `.default` unwrap.
- **Captions:** `lib/whisper.mjs`. faster-whisper decodes the 16 kHz WAV with `wave` + float32/32768 and sets `vad_filter` (Silero, bundled). An installed backend that fails prints the error and one hint, not the install block.
- **Lab:** `web/lab`, original. Playhead clipped to the plot box. Two export blocks, each with Copy.
- **Verified in this pass:** named tests `director`, `whisper`, `lab` (19 pass). `npm test`: # tests 167 / # pass 154 / # fail 0 / # skipped 13. `toolkit check` all PASS. `web audit lab`: ready, no red; two yellows left on purpose (taste-motion wants eight reveals; taste-hero-media 21 % because the first screen is the curve). Desktop screenshot: the orange playhead stays on the plot (column y 367–813 at 1440×900, including the corner dot), not the old y 280–900. faster-whisper 1.2.1 + av 19.0.2 + Systran tiny on the 14.7 s music screen recording: 0 words (VAD on; the old path hallucinated "Thanks for watching!").
- **Not verified:** Motion Canvas reel; no headless Motion Canvas command was run (there is none). whisper.cpp and sherpa-onnx were not run. Anatomy and physics browser checks stay as that job reported them (anatomy audit ready with one yellow; physics draft 15 frames, bake hash `627898d4c31116cd`). No full physics delivery, no anatomy tour click-through, no Chromium Arabic cover comparison, no film through `config.engine`.

## 2026-10-24 — Ten-repo toolkit: the owner's design/motion repos vendored with skills (DONE)
Owner order (his post "10 GitHub repos to turn you into a design/motion studio"): add them with everything we can learn and every tool we
can take, for an award-level web studio and a world-class animation studio. All ten cloned read-only, read, then:
- **Vendored whole from pinned commits** into `studio/toolkit/` (manifest `toolkit/toolkit.json`, guide `toolkit/README.md`, code
  `lib/toolkit.mjs`, front door `node studio/studio.mjs toolkit [check|update]`): Impeccable (launcher removed), UI UX Pro Max,
  diagram-design, img2threejs, five HyperFrames skills, video-shotcraft text, the Blender MCP add-on; Lemo-Opuscar's 59 style cards into
  `library/lemo-styles/`. Licences beside every package; upstream `.gitignore`/caches never copied.
- **Eight wrapper skills** (`impeccable`, `ui-ux-pro-max`, `diagram-design`, `img2threejs`, `hyperframes`, `video-shotcraft`, `blender-mcp`,
  `penpot-mcp`) point at the copies and add the studio's rules; routed in `SKILLS.md`, mirrored to `.agents/skills/`.
- **New commands:** `web system "<brief>" --site=<site>` (UI UX Pro Max design system for web stage B); `moves search|list|show --library=shotcraft`
  (124 shot cards, our English one-liners in `library/shotcraft-en.json`); `styles --library=lemo` / `styles lemo/<slug>`. MCP `moves_search`,
  `moves_show`, `style_list`, `style_read` gained the same. Capabilities: 8 new rows (6 EXPERIMENTAL, 2 PLANNED).
- **Workflow:** web stages B and D now run the real tools for every model (`web/WEB.md`, `web/templates/DESIGN.md`, skill `web-director`);
  film-director, creative-director and any-model-director point at shot cards, style cards, diagrams, 3D and Blender.
- **Learned:** CRAFT.md "Ten-repo toolkit" (7 lessons) and TECHNIQUES.md recipes (3D text sharpness, readable size in pixels, beat budget,
  mass entrances, Arabic per-letter units, design system in one command); TECH_RADAR.md dated rows for all ten.
- **Not copied:** Penpot (a whole app → setup guide + skill), Remotion agent skills (no licence file → lessons in our words).
- **Verified here:** `web system` generated a full design system; diagram-design `self_check.py` OK on its example; img2threejs entry points
  answer; MCP handshake answered the new options; `toolkit check` all PASS; quick suite 131 pass / 0 fail.
- **Not verified:** a real site or film made with any of the new tools; the HyperFrames CLI (its npm install was refused in this cloud
  session); Blender MCP and Penpot (need the owner's PC and accounts); Impeccable's engine (not vendored).

## 2026-10-19 — One web workflow A–D + DESIGN.md per site (DONE)
Owner brief "world-class web design & motion engine": one unified, permanent workflow — A creative direction (taste-skill, three real
directions), B design architecture (UI UX Pro Max), C build + animate from a motion storyboard with the minimum tech (CSS / Motion /
GSAP+ScrollTrigger / Three.js / SVG-Canvas), D design director (Impeccable) — plus a mandatory visual quality loop and a delivery list.
`web/WEB.md` "One workflow", `web/templates/DESIGN.md` (written into every new site by `web plan` / MCP `web_plan`), AGENTS.md, skill
`web-director`, SKILLS, PLATFORM, TECH_RADAR (Motion LEARN, GSAP PILOT). Install of the three repos: blocked in this cloud session
(third-party code); the owner installs them in Claude Code with the `/plugin` commands in WEB.md, and the studio adaptation runs otherwise.
Review fixes (Codex): build/check/serve now refuse a site without a filled DESIGN.md (`--draft` for a labelled preview; the example
site carries a real record written after the fact); `web audit --before` compares each light's measure inside the same colour (finding
count; weight +10 %), so 1 → 6 small tap targets or 701 → 1499 KB now count as worse. Not verified: a full site made through stages A–D.

## 2026-10-19 — The three together for every site + `web audit` (DONE)
Owner order: "if I give you a site to improve, you must use them together." AGENTS.md, WEB.md ("The three together": taste & identity →
industry design system → audit & polish; installed in the host or through the studio adaptation, said in the report), skill `web-director`,
SKILLS.md, PLATFORM.md and TECH_RADAR now make it binding for every agent. New: `studio.mjs web audit <label> --dir=<folder>
[--page=] [--before=<label>]` checks ANY existing built site (not only site.json sites), saves `takes/web/<label>/audit.json`, and compares
before → after (any light that gets worse fails); MCP `web_check` takes `dir`. Test: `test/web.test.mjs` (compareAudits). Ran on the example
build twice (before/after: 0 better, 0 worse). Not verified: a real client site improved end to end.

## 2026-10-19 — Web taste pass from three owner-recommended design skills (DONE)
Owner asked to add taste-skill (Leonxlnx, MIT), UI UX Pro Max (nextlevelbuilder, MIT) and Impeccable (Paul Bakaus, Apache-2.0) to the web
factory. Read as web pages (cloning third-party code was blocked; house rule learn → adapt → integrate). `web/lib/check.mjs` gained ten
measured **taste lights**, all yellow (borrowed thresholds warn, never block): headlines ≤ 2 lines, ≤ 2 typefaces, decorative
gradients/shadows/glows, untinted neutrals and grey on colour, tiny tracked caps and long lines, bounce easing, blank stretches over half a
screen (scroll scenes excepted), ≥ 8 moving elements, hero media share. WEB.md and skill `web-director` gained the taste pass (idea sentence
+ competitor test, one claim per section, look-and-fix). TECH_RADAR 2026-10-19 records each repo and why nothing was installed (Impeccable's
binary + roll-API telemetry; UI UX Pro Max's large Latin-font dataset and premium tier). Example site: still READY, with four honest yellows
(three typefaces incl. Space Mono labels, shadows on buttons/ring cards, a type-led hero). Not verified: a client site built under the pass.

## 2026-10-18 — Move library: Motion Prompt + Cinetic (DONE)
Owner shared two X posts (Motion Prompt's gallery of 120 named moves; Cinetic v1.1, a launch-film skill with code-made sound) and asked to
use them. Both are MIT. `studio/library/`: Motion Prompt's catalog + five packs (upstream code wrapped as ES modules, unchanged) + our
Arabic names (`ar.json`, with pointers to the studio tools that already do a move); Cinetic's 273-technique library + seven reference
chapters. `lib/movelib.mjs` (search in English/Arabic/Japanese across both, element spec/prompt/code, Cinetic draw ported from pick.py with a
seeded PRNG, sync from upstream clones), `lib/mpcard.js` (place a card in a film: `drawCard`, `holdU`, `loopU`, `onceU`; warms cells whose
first draw differs). `node studio/studio.mjs moves search|list|show|prompt|code|draw|sync`; MCP `moves_search`, `moves_show`, `moves_draw`
(22 tools). Skills film-director, motion-composer, camera-director, web-director; SKILLS.md, ANY_MODEL.md, WEB.md, TECHNIQUES.md, TECH_RADAR.md.
Proof: all 120 cells drawn in headless Chromium at five times each, no errors, no blank frames, identical on repeat (after the warm-up fix);
`test/moves.test.mjs`. Not installed: Cinetic's Remotion/HyperFrames starters, earshot and Python scripts. Not verified: a film using the library.

## 2026-10-17 — Quality bar from the owner's motion-director prompt (DONE)
Owner shared a motion-director prompt (brief lines, modes, craft, audio, critic loop, measured quality bar) and asked to use it to raise
quality. Compared it with what the studio already measures (size/fps/duration, still spans ≤ 0.7 s, sync, −14 LUFS / −1.5 dBTP, music-only
file) and added only what was missing: critic rules **facts-traced** (`films/<film>/facts.json`, `"fact"` on each line; fails on a claim
without URL + exact sentence, an unknown id, or a number missing from the tagged claim; MCP `spec_save` takes `facts`) and **edit-pace** (`spec.mode`: showreel 1–2.5 s, product 1.4–3.5 s, ≤ 2 held breaths);
`numbers-sourced` passes when every number line carries a fact; `director-brief` asks for `endState`; the eyes warn on text contrast 3–4.5:1
(fail stays < 3:1) and a rule's level is now "fail" if any sampled frame fails (it took the first frame's level before). `director plan`
writes `mode` (default product) and `creative.endState`; CLI `--mode= --endState=`; `director review` and MCP `film_review` load facts.json.
Docs: QUALITY_PLAYBOOK §10 (brief lines, facts, pace, critic loop with a sound-off 2 fps sheet), brief template lines 6–10, catalog, ANY_MODEL,
skills data-honesty and qa-judge. Tests: `test/director.test.mjs`; quick suite green. The three worked examples score as before (80/79/74).
Not verified: a full film made under the new rules; gate thresholds were not changed (no render was run).

## 2026-10-16 — Web department: complete animated sites from one site.json (DONE)
Owner: "the repo should help build complete, beautiful websites with detail and motion" (from posts on a scroll/3D site prompt library and
the "be ambitious" agent prompt); owner chose steps 1–4. `web/`: **plan** (`web/lib/site.mjs`: ambition questions + house structure, ‹…›
placeholders), **motion library** (`web/motion/motion.js` + `site.css`: scroll reveals with native CSS scroll timelines and an observer
fallback, word-split headlines, parallax, sticky steps, a 3D card ring with drag/wheel/keys, sourced count-ups, magnetic buttons, progress,
marquee; reduced motion everywhere), **styles** (`web/styles/index.json`: paper-editorial, ink-studio, clay-3d), **static build** (zero
dependencies, RTL/LTR, fonts vendored, honesty validation), **real-browser check** (`web/lib/check.mjs`, 390/820/1440 + reduced motion,
screenshot strips). `studio.mjs web plan|build|check|serve|styles`; MCP `web_plan`, `web_save`, `web_check`; skill `web-director`;
`lib/serve.mjs` serves CSS. Example: `web/sites/example` (fictional café) — check READY after fixing what the check found: clay muted
contrast 3.97:1, small tap targets, a ring that widened the phone page by 27 px, hero buttons half-faded on the first screen; the check was
re-run on the broken version and catches both. Tests: `test/web.test.mjs`; `test/agents.test.mjs` restored (an earlier edit had emptied it).
Not verified: real phones, a real client's content, live hosting.

## 2026-10-16 — House style cards + direction rules (DONE)
Owner chose steps 3–4. **Style cards** `styles/` (format after Lemo-Opuscar's `STYLE.md`, MIT): six looks from our own delivered films — one-dot-hero
(films 6, 16), living-window (23), terminal-cursor (22), page-flyover (24), calm-decode (9), glass-room-3d (11 / aixhr) — each with essence/not, materials,
colour, type, motion, camera grammar, sound, native moves, pitfalls, how to build it here; `styles/index.json` carries engine brand tokens.
`lib/styles.mjs`, `studio.mjs styles [slug]`, `director plan --style=` (writes `films/<film>/brand.json`), MCP `style_list` / `style_read`.
**Direction rules** in the critic (after Lemo-Opuscar's DIRECTOR.md): three-structures, benchmark, camera-variety, breath-before-peak, read-hold
(letters ÷ 15 + 1.5 s), not-the-demo (≥ 3 of 6 equal to a worked example → warn). The plan now moves a real camera per chapter (push in / pull back /
locked / whip / slow push), builds before the payoff, drops the vignette and asks for the treatment fields. Engine: brand `accentHi` replaces the
pill's fixed yellow. A one-dot-hero skeleton filled with sample copy passes stills and text gates (paper world, readable card text).
Not verified: a full film in any style card through the engine; bespoke cards only point to their reference builds.

## 2026-10-16 — Taste gate + storyboard lint, from the owner's shared repos (DONE)
Owner shared posts on HyperFrames, Lemo-Opuscar and huashu-art-motion and chose steps 1–2. **Taste gate** `lib/tastegate.mjs` (after huashu's
`film_gate.py`, rewritten on ffmpeg only): empty mid-film frames → red; fast-motion ratio inside shots and sagging 10 s windows → thresholds from
`taste/calibration.json`, fitted by `node studio.mjs taste calibrate` on the owner's verdicts (`taste/verdicts.json`, 8 rows from the LEDGERs);
until fitted, motion is provisional and yellow at most. Runs on every engine delivery (`run.mjs`), as `studio.mjs taste <mp4|film>` and MCP `film_taste`.
**Storyboard lint** `lib/storyboard.mjs` (after huashu's `storyboard_lint.py`): a thing + an action per shot, copy ≤ 8 words, no 8 s+ shots, no
text-card first/last shot, camera repetition; in the production preflight (warnings), the critic (rule `storyboard`), `studio.mjs storyboard` and
MCP `film_storyboard`. On our films: house films 6, 7, 9, 22, 23 pass; film 24's one-take flight is now marked `craft.oner`. Test: `test/taste.test.mjs`.
Not verified: calibration (no exports on this machine — run `taste calibrate` on the owner's PC).

## 2026-10-16 — Any model, one studio: door + director's kit (DONE)
Owner challenge: make the repo let any model make animation films with the same competence as Claude (research online; later: no film now).
**Door:** `AGENTS.md` (shared rules; CLAUDE.md imports it), `.agents/skills/` mirror (`studio.mjs agents [--sync]` self-check), `mcp/server.mjs`
(MCP stdio, zero dependencies, 12 tools; `mcp/job.mjs` background renders) with configs `.mcp.json`, `.codex/config.toml`, `.gemini/settings.json`,
`.cursor/mcp.json`, `.vscode/mcp.json`; `studio-engine/catalog.json`; `ANY_MODEL.md` (ladder, loop, limits). **Director's kit:** `studio-engine/lib/director.mjs`
(house-method plan), `studio-engine/lib/critic.mjs` (house critic, ~22 rules), `lib/scenegraph.mjs` + `window.sceneGraph()` (eyes), `studio.mjs director
plan|review|inspect`, `bench/` (fixed briefs + score table), skill `any-model-director`. Engine fixes found on the way: `pill.parts` strings crashed the
browser; lint now refuses ‹…› placeholders. `lib/render.mjs` exports `openFilm`. Tests: `test/agents.test.mjs`, `test/director.test.mjs`.
Evidence: MCP handshake and calls from a non-Claude client; plan skeletons filled with sample copy pass lint, critic and stills text gates (reels 15/30, YouTube 30);
critic on AI × HR 83/100. Openverse (`api.openverse.org`) is blocked by this container's network policy. Not verified: a film made by another model; no new assets.

## 2026-10-16 — Openverse audio search, Openverse-first rule (DONE)
Owner request (from an X post by Elliot Padfield): give the studio Openverse's 5M+ free audio files. New `lib/openverse.mjs` (Node built-ins, global fetch, no key) and `studio.mjs sfx "words" [--effects|--music] [--any-license] [--download=<film> --pick=N]`: commercial-use licences by default, top results with title, duration, licence, creator and source URL; a download lands in `<film>/assets/sfx/` with `CREDITS.json` + `CREDITS.md` (attribution text, licence URL, source). `test/openverse.test.mjs` uses a mocked fetch. CLAUDE.md gains the mandatory Openverse-first rule. Live check: 'whoosh' → 240 commercial results, one CC0 file downloaded with its credit (scratch folder). Not verified: used in a film; downloaded audio files are not committed.

## 2026-10-15 — Film 24: academy landing-page 3D fly-over (DONE)
Owner brief: a 14.5 s, 1440×1152, 60 fps continuous-camera fly-over of "our landing page", every input answered by the agent. `film24/`: the academy home page captured with Playwright at DPR 2 (page tiles + 28 floating pieces, `capture/layout.json`), a WebGL2 set (page quad on a studio floor, pieces as their own quads, logo tiles), razor-thin DOF (40-tap gather, reach rule), 16 subframes summed in linear light then one DOF pass (≈ 3.5× faster than per-subframe DOF), Geist 500 vendored (OFL). New `flowcheck.py` (Farneback on textured pixels of a fixed band) caught a felt surge (window lift) before the final; `lib/cdp.mjs` screenshot wait now reads `STUDIO_SHOT_TIMEOUT`. take05 FINAL, all gates PASS. Fixes: RTL word order in the end title, window lift, shadows as soft SDF rounded rects that fade with the page. Lesson for long renders here: background tasks stop at 2 h and only whole slices resume — run long builds detached (`setsid nohup`). Not verified: listening, a fresh reviewer.

## 2026-10-14 — Film 23: «أكاديمية أساسيات الذكاء الاصطناعي» 30 s YouTube showreel-ad (DONE)
Owner request: a 30 s YouTube video explaining the AI Essentials academy, as a showreel ("go all out"). `film23/`: one hero (a page of the book) → its lines fly into the six unit badges → the page becomes the app window → one window morphs through counters, four levels, the book's p. 7 equation, the Excel lab, the prompt library (dark mode via feathered circle reveal from the window's moon toggle), the quiz → breaks into the 41 pages → implodes into the logo on the drop. Look and type follow the academy's 2026-10-14 redesign (Inter + IBM Plex Sans Arabic 400–700 + JetBrains Mono newly vendored, OFL). Original 120 BPM score, one hook across chapters, drops at 4 s and 24 s. take06 FINAL: all technical gates PASS, share 25.99 MB. Fixes on the way: chapter counter text, sidebar overflow, banded circle edge (now a feathered mask), window theme timed to the circle's radius, frozen holds (per-chapter push, a reading sweep on the hook page, pulses in the payoff, one logged reading hold), and the stats separator «·» that read as the Arabic zero «٠» (now «،»; one targeted fix beyond the two-round budget). Not verified: listening, real-speed phone viewing, a fresh reviewer.

## 2026-10-11 — TECH_RADAR: ManimGX tested (DONE)
Owner asked for a 5 s test of the ManimGX engine from an X post. Installed in an isolated venv, rendered one 5 s 1080×1920 scene on CPU in 13.6 s; recorded as LEARN in `TECH_RADAR.md`. The «90× faster» claim is unverified (no GPU, no ManimCE comparison). Nothing was added to the pipeline; the scratch scene and video stayed outside the repo.

## 2026-10-11 — Film 22: «Claude Code» 10 s Reels, the first film with the new motion methods (DONE)
Owner request: a new 10 s film about Claude Code using the new methods. `film22/`: one orange terminal cursor hero (problem → window → caret → step bullets → edit marker → test dot → circle wipe → tile), springs by damping ratio, beats from time, shared typing clock, original 120 BPM score. Engine: `lib/render.mjs` gains `subframes` (180° shutter blur averaged in ffmpeg), wired through `make.mjs` and `config.subframes`. take05 FINAL: all technical gates PASS (−14.2 LUFS, TP −3.2, no frozen span, 125 text lines clean, share 11.91 MB). One correction round (frozen typing beat, text boxes). Not verified: listening, phone playback, sound/picture offset, a fresh reviewer; the code/test names on screen are an invented illustration labelled «مثال توضيحي».

## 2026-10-11 — Motion-numbers recipes added from an external article (DONE)
Owner request: add the useful new points of a motion-design article (Opus prompting "lab notebook") to the docs. TECHNIQUES gains springs by damping ratio (closed form), subframe motion blur in linear light, a per-frame speed graph, GIF centisecond delays and drift-free beat grids; CRAFT gains six short lessons including naming and banning model defaults. Docs only, no code. Not verified: none of these recipes has been used in a film yet; the article's view counts and claims were not checked.

## 2026-10-09 — Branch consolidation: every unmerged branch brought into main (DONE)
Owner request: take the unmerged work from all branches into main and delete the branches no longer needed. Merged with history: films 12–14 (`claude/project-understanding-techniques-rkraf7`), film 15 «إتكلم كورة» voxel (`ccr-748ec32f-b07i93`, was film12), film 18 MIZAN (`claude/store-motion-graphics-video-amdinw`, was film12), films 16–17 Hessa (`ccr-8bd9ec92-8rr7z7`, were film12/13). Each renamed branch got one renumbering commit (folder + every film-number reference) before its merge; doc conflicts kept both sides, newest first; MIZAN's CRAFT lessons 54–60 became 69–75. Imported as files (their branches started 38 commits behind and carried font files clashing by letter case on Windows): film 19 PIXEL Plus 20 s mascot reel and film 20 «ريل الموشن» (`ccr-00c9e8df-uzjxun`, were film6/film7), film 21 living poster (`claude/animation-studio-gen2-uvxsm9`, was film6); `lib/gpu.js` gains the flat vec3-array uniform they use. Superseded branches (work already in main in a newer form) were deleted after an `archive/<branch>` tag was pushed for each, so nothing is lost. Not verified: no film was re-rendered; films 19–21 were built against the 2026-10-02 studio and may need small fixes before a new render.

## 2026-10-08 — Film 17: the 9:16 Reels cut of film 16 (DONE)
Owner request: the vertical version. `film17/` re-composes every chapter for 1080×1920 (not letterboxed): ball along the right margin, the student field turned 90° (7×17), the form closing before two receipts print side by side, one column of rows, 2×2 tiles into a stacked lock-up. Same clock (`film16/timing.js`), same score (film17/score.mjs builds film 16's and copies it), same copy. Safe band x 65–1015, y 269–1248. take02 all gates PASS (−14.1 LUFS, TP −3.2, share 27.25 MB). Not verified: listening, phone viewing.

## 2026-10-08 — Film 16: Hessa «٤ أسئلة», 25 s motion-graphics showreel-ad (DONE)
Owner request: a world-class 25 s motion-graphics showreel for the Teachers/Hessa program. One 16:9 delivery (`hessa25`, 1920×1080 @ 30), 120 BPM original score, shared clock `film16/timing.js` read by picture and sound. Idea: the owner's four evening questions (who attended, who paid, who owes, what is in the drawer) answered by real product behaviour, chained by one hero object, the amber dot (ball on a ruled page → card → button → student → flood → toggle → logo tile). New reusable pieces: `kit.js` (palette, text lines with a coloured «؟», the product's icon set, ball physics anchored at the floor), HUD chips that morph into KPI tiles, thermal-printer paper feed, FLIP list sort, circle reveal from a UI element. Owner posters mid-build replaced the invented payoff with his own lines; owner order: never mention offline use. Evidence: `film16/LEDGER.md` (take07 all gates PASS, −14.1 LUFS, TP −3.2, share 27.25 MB, phone-band loss −6.2 LU). Not verified: listening, real-speed phone viewing, an independent reviewer.

## 2026-10-08 — Film 18: MIZAN 25 s Reels ad for the Store program (DONE)
Hand-built composer film on a shared 120 BPM clock (`film18/timing.js`, read by picture and score). One copper container (a chain of spring anchors whose segments blend live states: `heroSeg`) carries the whole film; the logo is drawn from the client's 48-unit geometry and shown whole. Composer gains Readex Pro (OFL, the client's UI font). take04: 25.000 s, 1080×1920, 30 fps, −14.2 LUFS, TP −3.3, LRA 4.2, 11/11 gates PASS, share 15.39 MB. Two correction rounds: text-band fixes + still span (review), blurred payoff logo found on a 100 % share-copy crop (final). Not verified: listening, phone playback.

## 2026-10-08 — Film 15 v3: picture follows the untouched reference music (scope DONE)
Owner: keep the music exact, sync the picture to it. Removed the 2 % tempo fit; `film15/timing.js` maps real time to authored time (×1.0206) for picture, spectrum and effects. take09: all gates PASS, every cut within 24 ms of a drum hit. Licence not verified; not listened to.

## 2026-10-08 — Film 15 v2: the reference reel's music (scope DONE)
Owner: use the reference music exactly, change nothing else. `score.mjs` loads `source/reference-reel.mp4`, fits 117.57 → 115.2 BPM with rubberband (2 % slower, pitch kept) so every cut stays within 15 ms of a drum hit, plays source beats 0–23 twice (repeat on the 12.5 s flash cut, 30 ms crossfade), matches the old bed's RMS; effects and picture unchanged except the music-reactive equalizer/relief. take08: all gates PASS. Licence of the track not verified; not listened to.

## 2026-10-08 — Film 15: «إتكلم كورة» 25 s voxel motion-graphics showreel ad, 16:9 (scope DONE)
Owner sent a reference reel (cube/voxel subjects, flat colour worlds, equalizer, manga lines), a football channel's assets and its intro video. New reusable pieces inside `film15/`: `voxel.js` (images / rasterised Arabic text / procedural shapes → shaded cubes that assemble, pulse with the music and burst), `pitch3d.js` (cube pitch with an orbit camera, live Voronoi pitch-control, pass trails, offside wall), an equalizer driven by a spectrum measured from the real mix (`score.mjs` → `data/spectrum.js`), comic-ink version of a photo (halftone threshold), five transition families (iris, blinds, whip, cube-wipe, flash). Original 115.2 BPM score with a lookahead limiter and a lock hit 3.9 dB above the cut hits. Film folder named film15 because main already had a `film5`. One independent review: 4 majors fixed (host matte, trophy matte, equalizer bug — fractional band index gave NaN so only 2 bars drew —, manga text contrast) plus empty post-cut frames, clearances, bar-race layout. Not verified: listening, real-speed viewing. Standings in the bar race are the owner's 2026-10-08 screenshot (perishable).

## 2026-10-07 — Film 14 v5: half-time groove, slower feel on the same picture (DONE)
Owner: v4 still too fast. Kept the picture on its 150-BPM grid and changed the drum and chord pattern to half-time (78 kicks/min, 8th-note hats). take07: every export gate PASS. Not verified: listening. A true 120 BPM would need about 5 s of scenes cut.

## 2026-10-07 — Film 14 v4: the score becomes film12's sound at 150 BPM (DONE)
Owner: still bad; make it like the «مخطط المساحات» project's music, fast and distinctive. The score is now built from film12's own voices, mix, progression and hook, re-timed to 150 BPM and mapped onto film14's chapters, with film14's event sounds. take06: every export gate PASS. Not verified: listening.

## 2026-10-07 — Film 14 v3: balanced phone-ready score, title in front of the host (DONE)
Owner: music still very bad; the show title must appear whole in front of him at the bottom. Measured the real fault (70–85 % of the energy below 150 Hz) and rebalanced the buses, rebuilt the kick/bass for small speakers and added a bright synth hook. Title: one extruded line in front of the host, light sweep inside the letters. take05: every export gate PASS. Not verified: listening; offered to re-time the film to any track the owner sends.

## 2026-10-07 — Film 14 v2: official logos, recorded-orchestra anthem, new host ending (DONE)
Owner: put the official logos, the music is very bad, the ending is very bad, find energetic / World Cup music. Crests from his screenshots on shirts, result cards, a new two-league standings scene and an end parade; his Premier League photos as cards. Web music sites are blocked in this environment, so the score now uses recorded CC0 orchestra samples (VSCO 2 CE via GitHub) in the style of the 2026 World Cup anthem (orchestral + EDM), melody original. Ending rebuilt: 2× smooth slow motion, the host cut out per frame, «اتكلم كورة» flies onto the screen behind him. take04: every export gate PASS. Not verified: listening.

## 2026-10-07 — Film 14: «اتكلم كورة» 2D football motion showreel, 20 s Facebook Reels (DONE)
Owner rejected film13's 3D: new 2D-only film at 150 BPM. The ball as hero through kick-off, a chalk tactics board (4-4-2 → 4-3-3, passes), one shirt flipping through الأهلي / الزمالك / منتخب مصر, colour roundels for the Egyptian league and the Premier League, three real sourced results as slot-machine scores, unlabeled analysis graphics with a match clock, a one-word-per-beat blast, and the host's own footage until the show title has flown in behind him, frozen in a gold frame. Original crowd-chant score. take02: every export gate PASS. Not verified: listening, real-time phone viewing; official crests not supplied.

## 2026-10-07 — Film 13: «اتكلم كورة» 3D/2D football-show showreel, 20 s Reels (DONE)
Owner request: a 20 s showreel on the topic of his football-show intro, "3D and 2D, go all out"; mid-production: only «اتكلم كورة», no other words. One hero (the chalk line) from an SVG scribble to a 2D tactics board, lifted 3D pass arcs, the ball's flight and the replay trajectory, to the title underline. Real Three.js stadium (six floodlight banks, stands, crowd lights, pitch, goal, holographic players, ball, net bulge, sparks), bullet-time replay with projected SVG HUD, the owner's host footage on the big screen (text-free span), extruded gold title. Original 120 BPM E-minor score. take01: every export gate PASS. Not verified: listening, real-time phone viewing.

## 2026-10-07 — Film 12: «مخطط المساحات» 3D motion showreel, 20 s Reels (DONE)
Owner request: a 20 s motion-graphics showreel about the space-planning app from his two posters, five app screenshots and the Pixel Plus logo, "go all out". First film in real Three.js 3D end to end: a plan measured from the owner's screenshot is drawn by a pen, lifted into walls by one hero (the app's cut plane), sliced to 1.10 m, furnished room by room (25 procedural pieces with drop + squash), re-finished by clipped sweeps (three options), flattened into a flipping work floor with four zones, then the real app window and a light end card with the logo whole and the poster's CTA. Original 120 BPM D-minor score with one returning hook and a sound per event. take04: every export gate PASS (text 0 issues after take01's 87 and take03's 1). Not verified: listening, real-time phone viewing.

## 2026-10-04 — Production-path bug review and fixes (DONE)
Fixed delivery/gate propagation, missing video errors and stale/nonnumeric take selection; malformed spec/CLI validation; silent audio division; asset path confinement/fresh-library copies/content refresh; narration content cache/PYTHON/absolute tool path; scene-boundary coverage and inherited/retargeted shape colors; deep format overrides; supplied-media dependencies/rights/phase alignment; bounded workers and CDP startup deadlines/cleanup. Focused tests 37 pass/2 optional skips, docs 5 pass; check-only showreel passes. Existing video exports unchanged. Full evidence and limits: CODE_REVIEW_2026-10-04.md.
## 2026-10-04 — FORM / FUNCTION resume showreel and latest-branch integration (DONE)
Integrated fixed main/latest snapshots on `codex/innovation-showreel`, preserving unfinished original work. New 32-second landscape spec: one analytic ribbon across kinetic type, sculpture, generative systems, pointer-driven UI and creative-engineering identity. Reusable CPU ribbon and cursor modules, wipe transition and optional vignette, Windows path/listing fixes, correct literal-background contrast, creative/craft forwarding, and no stale delivery report after a failed build. Final take02: 32.000 s, 1920x1080, 30 fps; -14 LUFS, TP -7.4 dBTP, LRA 2.1 LU; 11 export gates PASS; dense text zero issues. Targeted tests 8 pass/1 optional skipped; full-size style frames, dense text and 8-second proof pass; exported-frame judging complete. Listening/real-time human viewing unverified. No external media or affiliations. No public push.

## 2026-10-04 — Film 11 v2: 44 s, readable (scope DONE)
Owner: client couldn't read; cards blank mid-turn; hosts too short; music catchier. 120 BPM clock (all ~20% slower), six areas 2.5 s each with text always on the turning card, hosts chapter 12–16 + names under the CTA, score rebuilt as western dance-pop (house bounce, 3-3-2 hook, 4/8/16/32 snare build). take07: −14.1 LUFS, TP −3, LRA 3.1, share 28.4 MB; text gate FAIL (kinetic overshoot boxes). Not verified: listening.

## 2026-10-04 — Film 11: AI × HR workshop showreel, 25 s 16:9 (scope DONE, delivered on demand)
Real CSS 3D (extruded type, flip cards, cylinder ring, floor grid), one `timing.js` clock for picture and 144 BPM score. 60 fps renders stalled three times in the 3D title: layers cut (≈200 → ≈70), glow moved off `filter`, render tool reopens a stalled page. Owner asked for it immediately → 30 fps take06. Text gate failed (kinetic overshoot boxes), all others PASS. Not verified: listening, 60 fps export.

## 2026-10-03 — Film 9 v3: the chair scene becomes a low wavering warning bell (scope DONE)
Owner: no patient sounds at all; a low, wavering alarm-like bell that says "I have a problem and I'm worried". Bell tolled on the start and each failure, lower each time, over a beating hum. take07 all gates PASS. Owner taste recorded in QUALITY_PLAYBOOK §0.

## 2026-10-03 — Film 9 v2: expressive chair-scene sound (superseded by v3)
Owner: the chair-scene sounds were bad and not expressive. Rebuilt 0–3.9 s only: heartbeat, breath in/out, stick-slip wooden creak, seat thump, leg knocks. take06 all gates PASS. Not verified: listening.

## 2026-10-03 — House method: films 6–9 branch merged into main as the authority (scope DONE)
Owner: this branch's experience, techniques and ideas must dominate the project so he can use it from main.
- New `QUALITY_PLAYBOOK.md` §0 "Owner taste" (music, logos, honesty, language, film shape, placement, references), referenced first from `CLAUDE.md`, `film-director`, `sound-designer`.
- Merged origin/main (platform v1, Windows port, render stability, voice department kept). Number clash: main's WIP `film7` (3-min Pixel Plus presentation) → `film10`; SANAD stays `film7`.
- Known: `platform.test.mjs` worker-planning test fails on this container on main too (machine-dependent).

## 2026-10-03 — Film 9: NeuroAnara «Decode the Case», 20 s Reels, no music (scope DONE)
Owner: a 20 s ad for an educational neuro-physiotherapy page, sound effects only, true to its posts, colours and calm scientific spirit.
- `film9/`: a seated patient fails to stand → dendrites to the eight causes → a pulse along an axon lights Finding / Meaning / Treatment Direction → فكّر. اربط. قرّر. →
  "Neuro is decoded." with literally decoding letters → lock-up. Cream/navy/teal/gold with the page's corner waves.
- New font: **Lora** (OFL) vendored for serif wordmarks; composer `@font-face`, ASSETS row.
- Sound without music: room tone + event effects; tanh soft limiting before normalisation fixed a true-peak overshoot that sparse effects caused at −16 LUFS.
- take04: all gates PASS. Not verified: listening.

## 2026-10-03 — Film 8: Pixel Plus formal factory pitch, 25 s 16:9 (scope DONE)
Owner: same content and order as a supplied promo, formal, for a factory's top management; Pixel Plus's only clients are a global electronics manufacturer's TV and mobile plants.
- Reference transcribed with `tools/live.py` (VAD + Whisper turbo) to get the exact order; mapped statement by statement, "and many more" replaced by «ومصنعكم.. المحطة القادمة».
- `film8/`: production-line rail with seven stations, the brand pixel as the work-piece, blueprint factory, template-scan → pixel-built screen, braided strands, client cards (name as text only), reticle on the floor, logo lock-up (white letters, blue dot/plus).
- take04: all gates PASS (−16 LUFS for room playback). Not verified: listening, viewing on the real screen.

## 2026-10-03 — Film 7 revision: logo build cut, 15 s (scope DONE)
Owner: the logo-building part was "very ugly"; keep the logo entering ready with the text under it, shorten. The 10 s build was removed; the finished logo pops in at 7.5;
the score is composed on the long timeline and spliced on the bar line. Delivery `reels15`; take09 all gates PASS. Not verified: listening.

## 2026-10-03 — Film 7: SANAD «معاك سند», 25 s Reels ad (scope DONE)
Owner request: a premium, calm, motivating 25 s ad for SANAD Business Advisory that plays on the client's emotional and psychological needs, shown as a motion-designer showreel ("go all out").
No placement named → studio default for social video: 1080×1920 @ 30 fps, one delivery.
- **Idea:** the name means *support*. A founder's growth line is dragged down by four weights (accounts · team · sales · decisions); the ground rises under the line like a dawn; the brand's
  icon is built from its three meanings (shield = trust, infinity ribbon = partnership, arrow = growth); the four weights return as four calm service rows; the lock-up lands with the brand's own tagline.
- **New:** `film7/` (BRIEF, production.json, config, film.js, score.mjs, `icon_trace.py`, LEDGER). `icon_trace.py` splits a raster logo into colour pieces (navy/gold/green components, potrace, the owner's pixels as colour plate).
  Original 96 BPM score (heartbeat + four thuds → breath → E7→C deceptive resolution → groove with a returning hook → lift on the arrow → arrival on the logo).
- **Techniques:** ground-rises-along-the-line wipe (clip polygon from the line), outline-to-fill with a blueprint underlay, stroked bridges where a logo's halo cuts a shape, path draw by clip polygon with a pen of light, white sticker halos under overlapping logo parts.
- take08: all gates PASS after 2 of 2 correction rounds. Not verified: listening, real-speed human viewing, a fresh reviewer, live Meta overlays.
- Brand conflicts reported to the owner: three different icons and two descriptors across the boards (see BRIEF).

## 2026-10-03 — Render stability: memory-sized workers, orphan reaping, CDP deadlines, resume, safe build command (scope DONE)
Owner: "fix the problem that keeps hanging and closing this session all the time". Two film10 (then film7) renders had crashed the host application.
- Cause found by measurement: Windows commit limit (15.7 GB RAM + a fixed 2 GB page file) with ~1.7–3 GB free; six 1080p SwiftShader Chrome workers exhausted it → native OOM in node, host app killed; each crash left 32 orphan Chrome processes (1.9 GB) and one hung node (no CDP deadline).
- `lib/platform.mjs`: `memoryBudget()` (free RAM + Windows commit free via one CIM call, page-file facts), `plannedWorkers()` (3 GB reserve, per-worker model, `STUDIO_WORKERS`).
- `lib/procs.mjs` (new): browser registry, `reap()`, `orphans()`, `killTree()`. `lib/cdp.mjs`: registers every launch, reaps at first launch, kills on process exit, per-request deadline (90 s, `STUDIO_CDP_TIMEOUT`), 45 s page load, abort on socket close/browser exit, safe abandoned-screenshot retries.
- `lib/render.mjs` `video()`: workers capped by the planner (logged), resume from complete slices of a crashed run with the same key, slices kept on failure, `workers/reusedFrames/headroomGB` in the stats.
- `make.mjs`: `takes/<film>/build.log` (all lines, crash-safe), memory line + page-file note at start, `resumeKey`. `studio.mjs build <film>` (reap → headroom → child make → `build-full.log` → exit code) and `studio.mjs cleanup`. Doctor rows: memory headroom with page-file advice, orphan browsers, workers for a 1080p 3D film now.
- film10 (then film7): the 3D chapter is `lazy: true` (built on first use). Proven byte-identical when rendered alone; 1 px × 1 level after another frame (known raster history).
- Verified: syntax of all modules; fast tests 11/12 (the 12th was the docs gate for the new module, fixed by this entry); `cleanup` ran; planner on this machine → 1 worker (headroom 2.96 GB); lazy-vs-eager pixel comparison. Not verified yet: a complete film10 (then film7) render through the new path (running next).

## 2026-10-03 — Browser attach mode, colour management, playback review, voice & sound department (scope DONE)
Owner request: decide the Chrome-launcher question without breaking anything; add colour management and a playback review screen; build
a first-class Arabic/English voice, transcript and sound studio.
- **Browser:** private headless Chrome stays the default.
  - New attach mode (`STUDIO_CDP_URL`) uses an isolated context in a launcher-started Chrome and never starts or kills it. Verified: renders work, owner tabs survive, the context is disposed.
  - Pixels differ between modes by 42 dB, so the picture cache keys on the mode. The doctor supports both modes.
- **Colour:** `lib/color.mjs`:
  - ΔE chart round-trip through the real encoder: mean 0.70, or 0.54 with dither.
  - Scopes for several moments in one launch.
  - Legal range, also folded into `measureAll`.
  - `config.lut` grade via `lut3d`.
  - `tools/ocio_bake.py` (OCIO 2.6 built-in config).
  - Every review gallery shows scopes; make prints a legal-range note.
- **Review:**
  - `lib/review-player.html` is written next to every review gallery. It offers frame stepping, a shot/copy/cue timeline, a waveform, A/B takes, timed notes and keyboard control.
  - `lib/review-server.mjs` + `node studio.mjs review <film>` add HTTP Range, notes storage and approval bound to the export's SHA-256 (voided on change).
- **Voice & sound** (`VOICE_STUDIO.md`, skill `voice-director`):
  - `tools/live.py`: `diarize` (sherpa-onnx pyannote + ERes2Net), `transcribe --lang=auto` decoding per VAD phrase (mixed Arabic/English), speaker labels per word, `tts --each`, safe model download with a PyPI fallback for the blocked Silero host.
  - `lib/transcript.mjs`: canonical transcript, translation/adaptation layers + coverage, logged corrections, fillers, repeats, cut points, search, keep-ranges, SRT/VTT/ASS/TXT/JSON/bilingual.
  - `lib/voice.mjs`:
    - provider-neutral `generate()` with windows/local/openai/elevenlabs/azure
    - performance map, pronunciation lexicon (`voice/lexicon.json`) and voice registry with rights and a consent gate (`voice/voices.json`)
    - film `voice.json` → stems + manifest, `fitToSlot` (±8 % or rewrite), `mixScript` (adelay + ducking)
  - `lib/mixcheck.mjs`: clipping, mono, phone speaker and phase in one pass. `sounds/library.json` + `lib/sounds.mjs`.
- **Verified here:**
  - Windows Hoda ar-EG, David en-US and Piper lines generated (real audio, measured).
  - The mixed AR/EN test clip transcribed with both languages; diarization separated 2 of 3 voices (two similar synthetic male voices merged).
  - Bilingual SRT written; voice script placed, mixed and checked; LUT path applied.
  - Fast tests 30/30 (+2 render-gated skips) in 6 s.
- **Not verified:** the cloud voice adapters (no keys), a listening judgement of naturalness, attach mode with the owner's real launcher, the player in the owner's own browser session.

## 2026-10-03 — Studio platform v1 + audit fixes (scope DONE)
Owner request: apply the "visual production operating system" vision (capability registry, router, universal scene, setup profiles,
maturity, visual lab, technology scout, knowledge layers), the deep artistic forensics brief and the audit report — simple for the agent.
- `studio.mjs` front door: `caps`, `new` (starter film per placement), `route` (engine per `craft.layers`), `setup <profile>`, `doctor`.
- `capabilities.json` + `lib/capabilities.mjs`:
  - 25 capabilities with checks, profiles, serves/limits, licences and maturity.
  - `loadRegistry` refuses EXPERIMENTAL and above without a study.
  - `detect` uses at most one python launch.
  - `route` picks the most mature ready engine within its limits and names the missing better one or the planned one.
- Universal scene kept simple: shots declare `craft.layers` (validated against `layerTypes`). The composer page is the single compositor; outside renders enter as footage or external-engine picture (PLATFORM.md).
- Three.js 0.186.1 + PixiJS 8.22.0 vendored (`setup gpu`, git-ignored) with a composer import map. Studies `examples/three-study` (metallic bottle, PMREM light, orbit) and `examples/pixi-study` (20,000 particles) are deterministic across runs and visually checked → EXPERIMENTAL.
- `setup color` installed OpenColorIO 2.6.0, OpenImageIO, OpenEXR (PLANNED; no adapter).
- `technology-scout` skill and `TECH_RADAR.md` (dated). PLATFORM.md defines departments → skills, the graduation rule, learn/adapt/integrate and the knowledge layers. CRAFT.md is now marked timeless.
- Audit fixes:
  - B01/B02: serve containment by path components and 400 on malformed escapes.
  - B03/B04: total validators.
  - B10: `unchecked` gates (UNCHK, listed in `measure.json` and the verdict).
  - B11: `poster: 0`.
  - B12: share budget validation, MiB documented.
  - R08: tar `filter='data'`.
  - app-capture version via CDP.
- Tests: new `test/audit-fixes.test.mjs`, `test/capabilities.test.mjs`; the targeted run passed 25/25 in 6 s. Not run: slow suites (policy). Pending owner decision: the audit's B09 browser-launcher policy.

## 2026-10-03 — Engineering audit and technology report (scope DONE)
Owner request: find bugs, problems, missing capabilities, useful GitHub projects, and current studio technologies; write a full root Markdown report.
- Added `../STUDIO_AUDIT_AND_TECHNOLOGY_REPORT_2026-10-03.md`: prioritized findings, reproduced evidence, missing tools, project/license/hardware comparisons, verified releases through October 3, and an ordered implementation roadmap.
- Reviewed a hashed 225-file snapshot and preserved concurrent changes. The report distinguishes snapshot defects from later fixes and records test failures/skips without claiming full certification.
- Verification: report links/formatting valid; corrected snapshot docs 5/5, current platform/docs 7/7, current audio analyzer 1/1. Isolated snapshot reference integration still cancelled at its 120-second timeout. Browser rendering and advanced model workflows unverified.
- No production implementation, film, creative recipe, asset or skill advice changed by the report scope. Local evidence remains ignored under `takes/`.

## 2026-10-03 — Windows port, speed-ups and testing policy (scope DONE)
Owner request: "fix and improve, search for needed tools", then "make tests shorter", then "never run slow tests unless producing a real video".
- New `lib/platform.mjs` (`isMain`, `PYTHON`, `devNull`, `slash`, `onPath`, `browserCandidates`) + `test/platform.test.mjs`, which also fails on POSIX-only idioms. The doctor finds Windows Chrome/Edge, reads the version from DevTools and measures disk with `statfsSync`.
- Bugs found by real Windows runs, fixed:
  - Slice edit lists in a 1000 timescale shifted frames at worker joins (`render.mjs` now uses exact timescales).
  - A last-frame seek returned no frame (`ss()` 1 ms early in `review.mjs`/`finish.mjs`).
  - Chromium kill left profiles and a stalled pipe (`shutdown()` in `cdp.mjs`).
  - Python cp1252 crashes (UTF-8 stdio and files).
  - `rm`/`mv` shells, `/dev/null`, FFmpeg glob and Fontconfig `drawtext` failures (fixes the 3 reference test failures).
- Duration gate is frame-accurate (1/fps + 30 ms) instead of ±10 % (+ test). FFmpeg errors now include the command.
- Speed (each process launch ~1 s here):
  - `grab()`: one decode for every review image.
  - `measureAll()`: loudness/freeze/black in one pass, identical numbers.
  - `buildCheck()`: reused required doctor.
  - One-process cached syntax check.
  - Result for a fresh 4 s review build: 61 launches / 78 s → 24 / 46 s.
- Tools: Python forensics + live-action packages installed locally (one OpenCV: `opencv-contrib-python`), logo tracer (`potracer`, `pillow`); requirements files note the single-OpenCV rule. ML models not downloaded.
- Testing policy in `../CLAUDE.md`, `WORKFLOW.md`, `README.md`: `npm test` = quick suite, `test:all` (CI) and `test:render` only during real video production. CI unit step now runs `test:all`.
- Verification: last full render run before the speed-ups 108/112 passed, 0 failed, 2 time-out cancellations; post-change checks targeted (see STATUS). Not verified: a full slow run after the speed-ups, listening, CI.

## 2026-10-03 — Deep app study on Windows (scope DONE)
Owner request: learn the app deeply after cloning the repository.
- Added `APP_MAP.md`: current architecture, film contracts, build profiles, source/delivery time, cache ownership, native/external rendering, technical/artistic checks, reference analysis, live-action packs and worked-project map.
- Verified local plans/delivery selection and ran the existing tests: 109 tests, 87 passed, 3 failed, 19 skipped. All three failures report FFmpeg Fontconfig configuration errors in reference analysis. Local transcript: `takes/app-study-tests.txt`.
- Recorded Windows browser discovery, CLI URL guards, POSIX commands, missing optional Python tools and intentionally excluded assets. Historical Linux results are distinct from local verification.
- Updated STATUS and linked the map from README. No application behavior, creative recipe, asset, film ledger or project skill advice changed; no new media/model downloads.
- Not verified: browser renders, playback/listening, model-backed analysis, complete Windows production or current remote CI. Learning is complete; portability repair was not requested.
## 2026-10-03 — film6 (Pixel Plus) music v2: energetic catchy dance-pop (scope DONE)
The owner's "music very bad and ugly" note was about the Pixel Plus ad. `film6/score.mjs` rewritten on the same 120 BPM grid: 909 kick, off-beat sub,
pumping supersaw Am–F | C–G, one hook returning in every chapter, builds into each drop, final chorus on the logo; every UI foley event kept.
take09 final: all gates PASS; measured 120.0 BPM, logo chorus the loudest section. Not verified: listening.

## 2026-10-03 — live1 music v2: energetic Western tech-pop bed locked to the cuts (scope DONE)
Owner: the soft bed was "very bad and ugly"; wanted Western music with energy, beats and a catchy rhythm that fits the video.
- `live1/score.mjs` rewritten: 133⅓ BPM (bar = 1.8 s, so every cut lands on a downbeat), 909 kick/clap/hats, supersaw Em–C–G–D with sidechain pump,
  sub, two-phrase hook; freeze-frame = musical stop (tape-stop + riser + snare roll), drop on unfreeze, stab on the title. Voice still ducked over it.
- take04 final: all gates PASS; measured tempo 132.86 BPM. Not verified: listening.

## 2026-10-03 — Live-action toolkit: real footage of real people, cut, captioned and animated around (scope DONE)
Owner request: comprehensive research (GitHub + trusted sources) and professional tools for ads with real people who talk and move:
cutting, animation before/after/around them and in empty space, expressive SFX, every 2026 editing capability.
- **Research:** `LIVE_ACTION.md` — landscape with sources (SAM 2/2.1, SAM2Long, Grounded SAM 2, MatAnyone 1/2, RVM, MediaPipe, CoTracker3,
  ProPainter, RIFE, Whisper/WhisperX, sherpa-onnx, Silero VAD, auto-editor, ClipsAI, DeepFilterNet, Demucs, Remotion/Revideo, OpenTimelineIO,
  2026 short-form trends), the editing techniques as recipes, a 10-item roadmap and the limits.
- **`tools/live.py`** (offline after `models`): ingest/conform (dup/blend/mci), Silero VAD, Whisper large-v3-turbo transcription (sherpa-onnx),
  script alignment anchored on micro-pauses (median word-edge error 0.03 s on known-edge speech), scenes, MediaPipe mattes with guided-filter
  edges, face+pose anchors with identity merge and 1€ smoothing, free-space finder, zero-lag subject-following 9:16 reframe, QA preview, scratch TTS.
- **`lib/edl.mjs`** (jump cuts, text-based cuts, timeline ↔ source, J/L cuts, punch-ins, caption pages, cut SFX, OTIO export),
  **`lib/dialogue.mjs`** (voice polish, sidechain ducking, click-free stitches), **`lib/footage.js`** (deterministic footage frames, matte sandwich,
  anchors, canvas sticker outline). Composer awaits a film's async `render()`.
- **Capture robustness:** `screenshot()` retry in `lib/cdp.mjs`; root cause of a > 90 s capture freeze found by bisection (12 chained CSS drop-shadows on a full-frame layer).
- **Study `live1/`** (12 s 9:16 on CC BY 4.0 Intel sample footage): text behind subject, freeze-frame intro, orbit through the matte, punch-in jump cut,
  head breaking out of a card, karaoke captions, ducked mix. All gates PASS on take03.
- **New skill** `live-action-editor`; skills updated: film-director, cdp-capture, sound-designer, subtitles-rtl, edit-rhythm. Doctor lists the live modules.
- Tests: `test/live.test.mjs` (7 unit incl. a real ffmpeg ducking measurement; browser footage-sandwich test; optional Python word-timing test).
- Not verified: listening; real-speed human viewing; heavy models (SAM 2, MatAnyone, CoTracker, ProPainter, RIFE, DeepFilterNet) — hosts blocked here, roadmap only.

 as reusable tools and a quality playbook (scope DONE)
Owner request: record all experience, ideas, techniques and methods so the project can reuse them and raise quality; then PR and merge.
- **`QUALITY_PLAYBOOK.md`** (new): the method that reached premium — hero object from the brand, measured reference grammar, brand truth,
  build order (stills → draft → review → transition strips → critique), motion craft, Arabic type sizes on 9:16, sound without ears, finish checks, ideas bank.
  Linked from WORKFLOW.md, SKILLS.md, CLAUDE.md and the film-director skill.
- **`lib/uimorph.js`** (new, pure in t, 6 tests in `test/uimorph.test.mjs`): `morphBox`, `morphBlur`, `swap`, `cursorAt`, `cursorClick`, `gridDots`,
  `ripple`, `twinkle`, `portal`, `circleWipe`, `coverRadius`, `assembly`, `flight`, `mixHex` — extracted from film 6. Film 6 keeps its own copy (unchanged, already delivered).
- **`tools/logo_trace.py`** (new): general raster-logo tracer (auto or explicit crop, vector parts with colours, colour plate, particle grid,
  `logo-check.png`). Validated on the Pixel Plus logo: same 1,699 particles with film 6's crop; auto-crop showed a stray sheet number in the check image.
- Skills updated: film-director, motion-composer, brand-kit.

 Pixel Plus «بكسل واحد», 30 s Facebook Reels showreel-ad (scope DONE)
Owner request: a 30 s Reels ad like two supplied UI-morph screen recordings, about Pixel Plus (ads, animation, software), refined Arabic,
ending "Made by: Mohamed Fawzy Labib", "go all out". One delivery 1080×1920, 30 fps, 30.00 s.
- **Reference study (measured):** both references have no hard cuts — one container springs between shapes in 0.2–0.27 s with motion blur and
  blur cross-faded content, a cursor drives each change; both at 120 BPM. Recorded in `TECHNIQUES.md` → "UI-morph showreel grammar".
- **Film:** `film6/` (BRIEF, LEDGER, production.json, film.js, score.mjs). The logo's blue i-dot is the only hero: portal dive, ad frame morphs,
  hearts stream, bouncing ball with onion skin and spacing dots, graph-editor curve, dark-mode toggle wipe, code → app, tri-band montage,
  1,699-pixel logo assembly. Original 120 BPM score with UI foley.
- **Logo pipeline:** `film6/logo_trace.py` traces the owner's raster logo into per-letter vector outlines (potrace on a 4× upsample, checked by
  difference overlay), keeps the owner's colours in a fringe-inpainted plate, and samples particle targets; letters render as `<img>` + `clip-path: path()`.
- **New font:** Alexandria (OFL, Arabic + Latin, variable 100–900) vendored as two woff2 subsets and registered in `lib/composer.html`.
- **Studio bug fixed:** review evidence crashed with `ENOBUFS` on large text crops of a 1080×1920 frame (`lib/review.mjs` `rawCrop` maxBuffer);
  regression test fails on the old code. The docs gate now also requires ASSETS rows for woff2 fonts.
- **New opt-in encode:** `config.dither: true` → `encodeFilter()` in `lib/render.mjs` converts RGB→YUV through rgb48/yuv420p10 with error
  diffusion. Proven: chroma rings in dark/blue radial glows appear even after a plain RGB→yuv420p conversion (no x264), and vanish with the
  dithered path in both the CRF 14 master and the 2-pass share copy. Default conversion unchanged (test guards the string), so other films keep their bytes.
- Correction rounds: 2 of 2 (transitions/sound; banding/legibility). `npm test`: see STATUS.md.
- Not verified: listening, real-speed human viewing, fresh-reviewer critique, live Facebook overlays and re-encode.

## 2026-10-02 — Precise forensics tools: exact motion timing, easing curves and measured music (scope DONE)
Owner request: tools to see motion timing and easing precisely and to understand audio; overcome capability gaps.
- **Installed** (optional, per `reference/requirements-optional.txt`): OpenCV 4.10 headless, PySceneDetect 0.7 (numpy/scipy/librosa already present). The doctor now lists the importable forensics modules.
- **`tools/motion_curves.py`** + `node reference.mjs track|timeline|strip`: every decoded frame with its real timestamp; drift-free multi-scale template tracking forwards and backwards from a reference time; moves segmented to one frame; easing fitted together with keyframe start/duration (linear, power, expo, sine, back-out, spring, free cubic-bezier); charts drawn with OpenCV for visual inspection.
- **`tools/audio_deep.py`** + `node reference.mjs audio`: tempo by line fit through the beats + grid phase locked to percussive transients, downbeats, 16-step kick/snare/hat patterns, key with a mode hint (Hijaz/Kurd/major/minor), chord per beat, melody (pYIN, only when a lead exists), sections/builds/drops, silences, SFX candidates, voice likelihood; one-axis spectrogram/chroma/drums/loudness chart.
- **Validated on known answers** (`test/forensics-tools.test.mjs`, 2 tests; CI's Python job installs the same modules): keyframes within one frame, ease-out quint and spring 0.6/0.3 recovered; tempo, key, chord order, kick pattern and drop recovered. Three tool bugs found during validation and fixed before shipping (move target = resting position, not the first zero-velocity point; centred step bins; tempo from a line fit instead of a quantised estimate).
- **Applied to the SaaS UI promo:** measured music/edit/easing facts replace the estimates (`TECHNIQUES.md`).
- **Still not possible here:** speech transcription (speech-model hosts blocked by the network policy); listening for taste.
- `npm test`: 92 tests, 78 passed, 14 skipped, 0 failed.

## 2026-10-02 — Reverse-engineered a SaaS UI promo and added the product-UI motion kit (scope DONE)
Owner request: reverse engineer the new screen recording, learn all its moves, add them to the studio.
- **Analysis:** `reference.mjs analyze` (machine pack, private, git-ignored) + dense 0.25 s grids of the content area; stills inspected (no playback/listening). Result written as the move table in `TECHNIQUES.md` → "Product-UI promo grammar".
- **Studio bug found and fixed:** recordings whose audio runs longer than the picture made the probe use the container duration, the sampler asked for a frame past the last video frame and the whole `analyze` crashed ("Error opening input … f007.png"). `mediaProbe` now uses the video-stream duration and `frame()` steps back 0.2 s once. Regression test `test/reference-media.test.mjs` fails on the old code.
- `npm test`: 90 tests, 76 passed, 14 skipped, 0 failed; `STUDIO_RENDER_TEST=1 examples.test.mjs` 4/4 (includes the new study).
- **New module `lib/uimotion.js`** (pure in t, seeded): `planeTransform`, `tiltSettle`, `planeDrift`, `typeOn`, `caretVisible`, `typeEnd`, `stackLines`, `orbitPoint`, `scatterOut`, `litCells`, `wallCells`, `pulseRing`. 8 unit tests (`test/uimotion.test.mjs`).
- **New study `examples/ui-motion-study`** (7 s, any aspect): exercises every primitive plus `zoomContinuation`; covered automatically by the real-browser determinism test (forward/reverse seek identical).
- Already in the studio and reused, not duplicated: `zoomContinuation`, `cameraPass`, springs, `stagger`, `clipInset`.
- Not claimed: no film was made; motion and audio of the reference were not played; `reference/lessons.json` stays empty (its `learn` command needs inspected playback).

## 2026-10-02 — Project optimisation and taste guard (scope DONE)
Owner request: review the whole project to optimise without lowering quality, and add the two taste rules.
- **Faster review evidence:** `lib/review.mjs` runs its independent ffmpeg extractions through a bounded pool (4): 103.6 s → 71.1 s on film 5's 141 MB master; all 96 evidence files and review.json byte-identical to the sequential version. Runs after every review and final export.
- **Fewer tokens every session:** STATUS.md (read first by every session) 12.6 KB → 3.5 KB; full evidence moved verbatim to `STATUS_HISTORY.md`.
- **One false alarm removed:** onsets are measured from analysis frame 0 (`lib/musicmap.mjs`); a cue at t = 0 no longer reports "1033 ms off". New test fails on the old code.
- **Taste guard** in `WORKFLOW.md`: two type families; no default decorations without a reason. Guidance only (no new step, check or loop).
- Considered and rejected (cost > benefit): a 1–10 scoring loop until 8+ (unbounded rebuilds), Playwright/Remotion installs (own CDP renderer already covers them), JPEG capture for finals (would lower quality), shorter keyframe interval for faster seeking (bigger masters).
- `npm test`: 81 tests, 67 passed, 14 skipped, 0 failed.

## 2026-10-02 — Film 5: BALACONBAR Beni Suef, 25 s Reels ad (one 9:16 delivery)
Owner request: a dynamic 25 s ad for the café in Beni Suef using the owner's four images (real photo, swing poster, AI storyboard, vintage board), everything the studio learned,
retro/80s nostalgia mixed with 2026 motion, exciting original music, ONE video in Reels shape. Source: `film5/` (BRIEF, production.json, film.js, score.mjs, plates.mjs, crops.sh, LEDGER).
- **Film:** 12 scenes on a 120 BPM grid (bars of 2 s): hook, zaman (old), naharda (new, swing), ingredients, menu (dotted-eighth cards), place, sensory, montage (1/8 cuts), arch portal, collide (old vs new split), brand, hold.
- **Score:** original jeel-synth in D hijaz with darbuka maqsum; radio low-pass for the old world; drop at 4.0; hits on the menu, montage and logo.
- **New recipes** (see `TECHNIQUES.md` → Film 5): tape-rewind exit, FLIP card fly, marquee bands, arch portal clip-path, diagonal split swap, blurred-cover portrait macros, `lpSweep` in the score.
- **Process:** builder stills loop (3 layout rounds before any render), draft 16 s, review build (1 gate fail: arch title 4 px outside the safe area; fixed), final build take03, one separate critique pass of the exported frames, one correction round → take04 (all gates PASS, −14 LUFS, share copy 11.45 MB).
- **Main merged in (PR #12: artistic forensics, autonomous delivery, Chromium startup retry):** film 5's render path is untouched — 12 stills rendered before and after the merge are byte-identical; `npm test` 80 tests, 66 passed, 14 skipped, 0 failed; `film5/config.mjs` now declares `ownerRequest` (one delivery, exact size/duration/fps) and `buildOptions` accepts it and refuses a mismatch. The shared-lib change invalidates the cache, so the next film 5 build re-renders (take04 stays valid).
- **Honesty:** the critique pass was done by the builder in a separate pass (no fresh reviewer was spawned); audio never listened to; the vintage-board menu items need the owner's confirmation; address/phone/hours are missing.

## 2026-10-02 — Deep artistic reference forensics
- Adds `reference/artistic.mjs`, 20-section ARTISTIC DNA in every report, contextual evidence-linked observations, full-duration attention/pacing maps with explicit unknowns and playback/listening gates.
- Owner goal enforced: AUTONOMOUS_FILM.md makes all production/inspection/paperwork agent-owned; ownerRequest selects and validates one exact delivery. Owner receives one finished video, no internal approval flow.
- Owner-requested simplification: analyze automatically prepares real timing/evidence drafts; prepare supports older packs, and autoSections reuses each decision across relevant headings without duplicate writing. No inspection attestation is prefilled.
- Reviewed artistic intent enters the recreation blueprint; old technical reviews remain compatible but artistically pending.
- New `reference.mjs direct --brief=file` and original-direction template map reviewed principles to original subject-specific execution, fit, differences and counter-cases.
- Guidance: ARTISTIC_FORENSICS.md, REFERENCE_LAB, workflow/index/cookbook/asset policy; skills updated: reference-reverse-engineer, recreation-director, motion-forensics, creative-director and film-director.
- Validation: schema/provenance/coverage/unknown/audio/playback/original-transfer tests plus existing unit/integration suite. Final CI is the publication acceptance record.
- Not claimed: automatic artistic understanding, psychological universality, measured audience retention, originality certification or a newly produced reference film. No film ledger changed because no film was rendered.

## 2026-10-02 — Showreel 2: reference recreation (scope DONE, 1 of 2 correction rounds)
Owner uploaded a screen recording and asked for a 15 s showreel "like this exactly".
- **Process proven:** `reference.mjs analyze` → visual review of frames, HUD crops and dense segment grids →
  `observations.json` (attested review) → timing map → native film → matched comparison boards → one independent critique → one fix round.
- **Film:** `showreel2/` — 1920×1080, 60 fps, 15 s, 128 BPM, 8 bars, HUD overlay, original score. See its `BRIEF.md` / `LEDGER.md`.
- **Studio improvements made on the way:**
  - gate option `darkSpans` (declared intentional dark passages; shifted per range; unit-tested) in `lib/measure.mjs`, `make.mjs`;
  - `lib/motion.js` `el()` now knows `text`, `textPath`, `polyline`, `polygon` (SVG text ring was silently not drawn);
  - fonts: Archivo (variable width + weight axes), Instrument Serif Italic, Space Mono (all OFL, `ASSETS.md`);
  - techniques catalogued in `TECHNIQUES.md` (directional blur filter, width-axis kinetics, burst glyph, Truchet waves, vertex mesh morph, card-per-beat type).
- **Measured:** gates PASS (15.00 s, 60 fps, −14.1 LUFS, TP −3.2 dBTP, LRA 3.5); critic fidelity ≈ 85 % structure/timing, ≈ 65 % type scale and point-cloud look → round 1 fixed both.
- **Not verified:** audio never listened to (reference or ours), no human real-speed viewing, loop seam, share copy by the critic.
- **Open owner decisions:** wordmark/burst look vs a real brand; the "AVAILABLE FOR NEW PROJECTS" claim; the uploaded recording is tracked at the repo root (owner's call to keep, move or remove).

## 2026-10-02 — Showreel 1 (16:9 + 9:16), merged via PR #10
Own-brand 15 s motion-design reel; one critique (5 majors, 0 blockers) → one round → DONE. Details: `showreel/LEDGER.md`.
Studio fixes: read-back ignores hidden and mask-clipped words; counters caption their final value; calibrated contrast estimate;
`cameraPass` blur profile (whip ends soft, never on a sharp sliver).

## 2026-10-02 — Reference Reverse Engineering Lab (PR #9)
`reference.mjs` ingest / analyze / review / reconstruct / compare / learn, five conditional skills, `REFERENCE_LAB.md`.
Two correction rounds: HTTP byte-range support in the test media server, bounded seek waits, deterministic transition visibility, exact hard-cut timing.
Rule kept: machine pack ≠ visual review; hypotheses carry confidence + alternatives; never claim the source code or software.

## 2026-10-02 — Generation 2 (PR #7)
Springs/inertia/noise/path/morph (`kinetics.js`), cinema splines with velocity-continuous hand-off and diagnostics, depth planes and haze,
transition vocabulary, Arabic-safe typography, aspect layout, analytic particles, optional WebGL (SwiftShader), music map
(librosa → Node → manual BPM), SFX + shared cue sheet, review evidence, real-app capture with verified read-back, layer plates,
external engine adapter. Inventory: `GEN2.md`.
Fixes with lasting value: `settleCapture` (first screenshot after load can be torn); no `will-change`/rest transform (raster history differs by seek order);
fractional viewport rounding; spring settle-time maths; PCHIP tangents for no-dead-stop camera paths.
Tests: 66 total (51 pass, 15 optional skipped, 0 fail) at the time of the last full unit run.

## 2026-10-01 — Fast production pipeline (`WORKFLOW.md`)
Draft / review / final profiles, content-hash caches, `--range`, `--shot`, production.json + preflight, two-correction-round budget,
one independent final critique, artistic acceptance table. Supersedes the original blanket full-build prompt (`PROMPT_STUDIO.md`).

## 2026-10-01 — Films 2–4 (BALACONBAR ads, 4:5 + 9:16)
Own `CRAFT.md` lessons 1–21: logo by frame 1, pixel-matched dissolves, safe bands, grain cost, audio without ears, variant leakage checks (PSNR ≥ 35 dB).

## Earlier
Studio foundation: own CDP renderer (`renderAt(t)` pure in t), zero npm packages, x264 + loudness mastering, gates. `../PLAN.md` is the superseded research.

## Skill map changes (what each skill learned)
| Skill | Change |
|---|---|
| film-director | documentation duty at scope close; showreel route |
| motion-composer | SVG tag list, directional blur, width-axis type, measure-while-visible rule |
| qa-judge | matched reference/ours boards, acceptance criteria checked on the exported mp4, "deliberate non-defects" list |
| sound-designer | score from the same beat grid as picture; linear-frequency sweep; headroom for mastering |
| recreation-director | full-film structural recreation of a screen recording, not only 3–8 s studies |
| reference-reverse-engineer | recording chrome exclusion, clock offset, HUD crops, density grids |
| platform-delivery | share-copy size targets and checks for 60 fps |
| cdp-capture | `settleCapture` |
| ffmpeg-master | verification frame/crop recipes used in showreels |
| post-mortem | append to CHANGELOG/TECHNIQUES, not only CRAFT |
| motion-composer / sound-designer / platform-delivery | Film 5 recipes: marquee, FLIP, arch portal, split swap, maqsum + lpSweep, Reels safe zones and file sizes |

## Note on `reference/lessons.json`
Still empty on purpose: `reference.mjs learn` requires an inspected-motion review, and no motion playback was available in the
showreel sessions (stills and numeric analysis only). Lessons were recorded in `CRAFT.md` (22–28) instead of faking that attestation.

## Test status at this entry
`npm test`: 72 tests, 58 passed, 14 optional/browser skipped, 0 failed (includes the new docs gate). Browser tests were not re-run in this scope.

### Integration correction (one round)
Final-head CI exposed a transient Chromium startup failure and a pre-existing capture server leak that held the render suite open until timeout. app-capture.mjs now closes its server on startup failure and even when client.close rejects; a focused failure test covers no completed-capture claim. cdp.mjs retries startup once only; navigation/render/verification failures are not retried. Publication still requires real browser/encoder success.

## 2026-10-29 — Mandatory 3D inspection and cinematic editing vision (DONE: documentation only)

Owner requested that every coding agent read these goals at entry. Added root `VISION_3D_AND_MOTION.md`, linked first in `AGENTS.md`, and coordinated the same brief with Digital Factory. Covers reversible exploded views, ghosted interiors, cutaways, working parts, credible assets, cinematic cameras, editing, compositing, shared asset delivery and one-machine acceptance evidence. Existing house method and execution boundaries remain. Validation: entry links and committed contents checked; no runtime changes, local installation, integration verification or render. No film/LEDGER created because no film was requested.


## 2026-10-29 — Industrial reference pack (documentation only)

Added the root industrial 3D / digital-twin reference pack and mandatory relevant-work links in AGENTS and the owner vision. Separates BMW/Siemens visual benchmarks, NVIDIA/OpenUSD technical references, OEM CAD, openly licensed examples and actual asset reuse. Documentation only; no installation, downloads, render or runtime verification.

Owner-requested FlexSim coverage includes manufacturing simulation, official demonstration videos, post-2023 updates and historical Omniverse/USD interoperability; commercial/trial status and version compatibility are explicit.


## 2026-10-29 — First industrial experiment brief (documentation only)

Documented the owner's first strong industrial scene experiment in ../EXPERIMENT_FIRST_INDUSTRIAL_SCENE.md and linked it from AGENTS, vision and references. Personal learning, one assembly, proposed 30-second storyboard; future browser/film outputs reuse part identities. The requested scope is documentation, not rendering or a separate rights-review task.


## Verified web and text rasterization fixes — 2026-11-03
Installed local Chromium 131.0.6778.0 (npm @sparticuz/chromium 131.0.1), SwiftShader, and the repository-pinned PixiJS 8.22.0 / Three.js 0.186.1. Retrieved original font files. Web unit tests: 5 pass, 0 fail. Targeted original example comparison loop: pixi-study, shader-study and three-study all pass across separate sessions and forward/reverse seeks, with unchanged pixel thresholds and without per-frame settle workaround. Before the fix, three-study at 4s differed in 2246 channel values by up to 29; differences were confined to the DOM title (bbox 75,272–195,303). Removing persistent will-change:transform from textLine word spans fixes history-dependent text rasterization here. Browser audit after typography/touch fixes: no red lights and no readability/tap-target warnings; remaining three taste advisories concern intentional multi-line display type, scanner-unrecognized IntersectionObserver motion, and a 37% desktop hero media area. Full repository suite, real devices, newer Chromium and original CI host were not run; this is targeted evidence, not a universal determinism claim. No new paid service or API used.


## Content-first web cleanup — 2026-11-03
Removed automatic decorative patterns and effect quotas in the first-party web pipeline. Explicit author choices remain available; no new third-party assets. See `studio/web/ANTI_SLOP_AUDIT.md` for findings, changed behavior, screenshots reviewed and passing unit/browser checks. No universal aesthetic guarantee or full-repository test claim.


## Reference-led composition upgrade — 2026-11-03
The owner's supplied visual references now guide composition, imagery, type and mobile art direction (`studio/web/ART_DIRECTION.md`). Presets remain fallbacks: per-site theme tokens/fonts and hero/features/width composition controls are validated, contrast checked, and browser-tested. Preserve intentional gradients, shadows and depth when justified; the earlier cleanup only removes automatic decorative defaults. Controls alone do not certify artistic quality. Uses existing font assets; no new third-party imagery.
