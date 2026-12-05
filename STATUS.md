# Studio status and session handoff

**Factory effects:** Added reusable shot FX and a Remotion catalogue, alongside offline beat, depth, matte, velocity and mix preparation. The Trance Plus revision uses the shared optical and timing utilities on its original supplied imagery. Optional depth-model inference and video matting are outside the completed verification.

Updated: 2026-12-05.

**Current scope: DONE — THE FACTORY (owner 2026-12-05: "one production line we agree on and keep improving" → "موافق, merge automatically").** `studio/FACTORY.md` is agreed and `AGENTS.md` sends every new film through it; `node studio.mjs factory check|voice|stills|draft|final|pack <episode>` (`lib/factory.mjs`) drives one Remotion composition (`engines/remotion/src/factory/`). Acceptance: "Sugar and your heart" rebuilt from `episodes/sugar-heart/script.json` alone. Lessons start in `studio/FACTORY_LESSONS.md`. Next (not active): live 3D shot kind, `style_bible.json`, Arabic episodes, forced alignment.

**Current scope: DONE — Guide gaps (owner 2026-12-05: "add them", 4K not now).** Kokoro local English voices (`setup kokoro`, Apache-2.0) with provider fallback and word times; Rhubarb lip-sync (`setup lipsync`, MIT) with `lib/mouth.js` for characters; episode contract `script.json` + retention checks + skill `retention-writer`; 3D 1280×720 thumbnail per episode. Verified on Linux: Kokoro lines, a full English episode build (voice, words, timeline, 187 mouth cues, thumbnail). Not verified: Windows downloads, Arabic example voice, listening review. Details: `studio/CHANGELOG.md` 2026-12-05, `studio/EPISODES.md`.

**Standing order (owner 2026-12-05): merge every branch automatically.** Agents open and merge their own pull requests (`AGENTS.md` "Pull requests and merging"); all open requests and branches ahead of main were merged on 2026-12-05.

**Documentation (2026-12-05):** added the Arabic [code-driven video studio guide](docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md) (owner text, formatting only). Linked from the handbook and `docs/studio/PROJECTS.md`. Docs only; no studio code changed.

**Current scope: DONE — Shorts kit (owner 2026-12-05: "keep going with Shorts and add what is missing").** Dead-air trim in every episode voice line (`lib/voice.mjs` tightenSilence), hand-drawn kit for Remotion (`engines/remotion/src/lib/Sketch.tsx`, Rough.js), local CC BY sound library (`setup sfxlib`, `sfx --local`); quick suite 215/0.

**Previous scope: DONE — The animated-shorts video learned (owner 2026-12-05).** The owner's summary of the author's video kept in `docs/studio/ANIMATED-SHORTS-VIDEO.md`; new rules in TECHNIQUES/CRAFT; our camera-motion measure had the video's slow-push blind spot and was fixed (per-second thresholds, checked on synthetic zooms). Not verified: the video itself (YouTube blocked here). Details: `studio/CHANGELOG.md` 2026-12-05.

**Previous scope: DONE — YouTube upload + study fetch (owner 2026-12-04: "do both").** `node studio.mjs youtube login | upload <video>` (private by default, limits checked, thumbnail + captions) and `node studio.mjs fetch <url>` (yt-dlp, study only, licence recorded). Verified with fakes and a dry run; not verified: a real upload (needs the owner's Google Cloud client, YOUTUBE.md §6) and a real fetch (YouTube is blocked in the cloud session). Details: `studio/CHANGELOG.md` 2026-12-04.

**Previous scope: DONE — Blender and Godot running (owner 2026-12-04).** Godot 4.5.1 (preview video made); Blender 5.3.0 as a Python module (`native/install.sh bpy`; the Blender download site is blocked here), demo .blend + Cycles render made; demo colour bug fixed. Details: `studio/CHANGELOG.md` 2026-12-04.

**Previous scope: DONE — three.js and Remotion installed (owner 2026-12-04: "install both").** three 0.186.1 via `setup gpu` (caps ready); Remotion 4.0.548 isolated in `studio/engines/remotion/` with a proof render (3D cube, 1080×1920, 3 s, 14 s). Remotion needs a company licence above 3 people. Details: `studio/CHANGELOG.md` 2026-12-04.

**Previous scope: DONE — claude-animated-shorts lessons + one copy (owner 2026-12-04).** The duplicate vendored copy was merged onto main's `studio/toolkit/claude-animated-shorts/`; lessons stay in TECHNIQUES/CRAFT/YOUTUBE; Video-Creation has a copy in `tools/animated-shorts/`. Reference frames/sheets not copied (another channel's videos).

**Previous scope: DONE — YouTube layer (owner 2026-12-04: "YouTube videos and Shorts made as code, at the big channels' level").** New Studio Engine format `shorts` (text kept clear of the Shorts buttons and caption; reel overrides inherited), `node studio.mjs youtube <video>` upload pack (format/loudness/Short/chapter checks, chapters + description skeleton, thumbnail candidates, `--fix` loudness copy) and `studio/YOUTUBE.md` (retention craft + sourced facts). Verified: `test/youtube.test.mjs` 5/5, CLI on a test clip, `aixhr` stills in `shorts` correctly refused (reel layout under the Shorts UI); `npm test` 189 / 170 pass / 0 fail / 19 skipped. Not verified: a final Short rendered and posted, the real app overlay. Details: `studio/CHANGELOG.md` 2026-12-04.
Updated: 2026-11-19.

**Previous scope: DONE (draft for the owner's verdict) — Rave Studio (owner 2026-11-19: "beat these Trance Plus pages at world level; use Blender and Godot, transitions, layers, many more controls, recording, mixing, a full DJ, 3D and great effects").** Built `studio/web/rave-studio/rave-studio.html` (one offline file, ~1.5 MB; source in `src/`, `build.mjs`): four 3D worlds (canyon ring gate, neon warehouse, eclipse pyramid, cosmic temple), Blender-modelled stage assets (`blender/stage_assets.py` → `assets/stage.glb` + Cycles poster), two decks (live trance generator with four original tracks, or files with colour waveform, tempo, beat grid and drops found ahead), mixer with auto transition, master FX with tempo-locked trance gate, lighting desk that follows song sections, eight-shot director with ten transitions, layers (VJ, titles, mirror, trails, glitch, grade), video + WAV + PNG + 4K recording, MIDI learn, scene memories, line-in, safe mode; Godot 4.5 companion `godot/` loading the same GLB with offline Movie Maker renders. Verified here (Chromium headless + SwiftShader, no GPU): no page errors at 1440, 1280 and 390 px; no phone overflow; audio measured (generator offline; build → drop mix −15.8 dB mean); WAV, video and PNG files written; Godot rendered 600 frames synced to that mix. Not verified: a real phone GPU, Safari/iOS, a MIDI device, a real mixer on line-in, frame rate on the owner's hardware, the owner's verdict (correction round 0 of 2). Details: `studio/CHANGELOG.md` 2026-11-19.

**Previous scope: DONE — Improvement pass (owner 2026-11-11: "improve this app in all ways possible").** Probed the studio with wrong input and ran the web check on every page we show; fixed what failed, each with a test. Front door: full grouped help, nearest-command hint, one-line errors, refused bad numbers. Servers: ranges/HEAD/index/types, previews without the hour cache, review API same-origin only. MCP: schema-checked arguments, folder containment. Engine: no freeze on an impossible length, critic never crashes on a broken spec. Web: `wide` layout works, tab icon and sharing tags, stricter validation, two new check lights and `--all`. Gallery: 7 specimens + the gallery page went from "not ready" to "ready" (0 red). Verified: `npm test` 184 / 165 pass / 0 fail / 19 skipped; `web check example` 22 green; each specimen re-audited and exercised in Chromium. Not verified: real phones, Safari, Windows, a film render beyond stills, the owner's verdict on the gallery (its round-2 verdict is still open; this pass is not a third design round). Details: `studio/CHANGELOG.md` 2026-11-11.

**Previous scope: DONE — Emil Kowalski's interface skills (owner 2026-11-10).** emilkowalski/skills @ 715c180 (MIT, 18 skills) vendored in `studio/toolkit/emil-skills/` with the wrapper skill `emil-skills` (web stages C and D: interface motion numbers, choreography, gestures, phone-native fixes, strict motion review, worst-case data). Not verified: no site built or reviewed with them yet.

**Previous scope: DONE — Web foundation at the "Fable 5.2" level (owner 2026-11-10).** The owner chose the 76 studies at miaai-lab.github.io/Claude-Fable-5.2-HTML-Files as the level for all websites. Studied all 76 files and briefs; wrote `studio/web/FOUNDATION.md` (twelve laws, Arabic/real-client adaptation, stage-D bar), `studio/web/templates/WORLD_BRIEF.md` and DESIGN.md §0, and pointed WEB.md, web-director, LESSONS.md, ART_DIRECTION.md and AGENTS.md at it. Not verified: no site built to the new bar yet; the gallery's round-2 examples predate it.

**Latest scope (open PR): Hallmark primary + mandatory for every app/website (owner 2026-11-09).** Vendored `Nutlope/hallmark` @ `407fa689f4a276f2fd389208d271d0fef08f5058` into `studio/toolkit/hallmark/` with wrapper skill `hallmark`. Hard rule recorded in AGENTS.md and across repo docs: Hallmark loads first; other design skills only supplement it. Not merged until the owner says so.

Updated: 2026-11-10.

**Previous scope: DONE — Owner answers on the audit (2026-11-10: "4 yes, 3 delete, 2 note, 1 you choose").** One reel safe box everywhere (Meta band 65, 269, 1015, 1248; reel films pass the text gates, `films/demo` text moved inside); loudness range is a note; the root screen recording is removed from git; `npm run typecheck` (TypeScript over JSDoc, dev-only) is clean on 19 core modules and runs in CI. Quick suite 170 pass. Not verified: Windows; the demo's card still grows close to its headline mid-morph.

**Previous scope: DONE — Engine audit fixes (owner 2026-11-09: "solve").** Six batches on the [audit report](docs/studio/ENGINE_AUDIT_2026-11-09.md): one studio job at a time (lock), resume after a crash with any worker count, engine durations that never fail the range check, captions/thumbnails/contact sheet for every final, taste gate and mix notes in both build doors, Openverse sounds in engine specs with their licences, plain errors for bad specs, brands, configs and missing files, safer sites and review approvals. Quick suite: 169 pass, 19 skipped, 0 fail; end-to-end build test passed. Open: the items marked Partly/Open in the report, and five owner questions (reel safe box, LRA rule, search client name, tracked recording, type checker). Not verified: the owner's Windows machine; a full engine final with narration and a downloaded sound.

**Previous scope: DONE — Engine audit report (2026-11-09).** Review only; it is now the fix list above.

Removed the root Arabic sales page, its `series5/` folder, `.nojekyll`, and the Pages workflow that published only that page. The handbook no longer points at it.

Shelf demo: [Athar](studio/web/gallery/specimens/athar-shelf.html) is integrated in the web gallery as a standalone fictional archive.

Design reference scope: [catalog and intake workflow](docs/studio/DESIGN-SOURCES.md) for the owner-supplied sources. MotionSites Studio export was not verified.

Native engine scope: [portable Blender/Godot and remote previews](docs/studio/NATIVE-ENGINES.md). The workflow provides software-rendered previews for checked-out projects.

Research kit: [ten pinned upstreams and evidence workflow](docs/studio/RESEARCH.md). Source registration does not certify the optional tools on the owner’s PC.

Documentation scope: added the [repository handbook](README.md) for project intake, skill routing, history, troubleshooting and upkeep. Website gallery review status is recorded below.

**Previous scope: DRAFT round 2 delivered — Build-swarm coach site (owner 2026-11-07).** Owner sent a recording of a site built live by cursor agents and a coach-template screenshot. Built `web/motion/build-swarm.js` and the fictional coach site `web/gallery/specimens/masar-coach.html` (design record beside it); `web audit` has no red lights at phone/tablet/desktop + reduced motion; private artifact https://claude.ai/artifact/DksCJS9G6kHiKoTuMDJipM. Round 1 (owner: faster, bigger arrows, all English, professional design/colours/fonts) done: English/LTR, Manrope + Instrument Serif, cobalt/navy/warm-paper palette, element ≈ 0.45 s, agents 28 × 35 px; audit no red; artifact republished. Round 2 (owner: faster, more agents, human-hand random circular wavy smooth motion like the original) done: 14/8 agents, curved minimum-jerk paths with wave, overshoot, trails, idle loops, nearest-part picking, drag-drawn boxes; audit no red; artifact republished. Not verified: real phones; owner's verdict (correction round 2 of 2 used: next answer closes the scope).

**Previous scope: DONE — Gap tools integrated (2026-11-06).** Industrial kit (`industrial-3d`: mechparts, capped cutaway, X-ray, explode, outline; study identical across two runs), web `optimize` + `speed` (Lighthouse optional, verified 100 on a fixture), `upscale` and `stems` with classic fallbacks. Quick tests: web-optimize 5/5, media-tools 2/2. Not verified: AI routes of upscale/stems, build123d, the owner's Windows PC.

**Previous scope: DONE — Tool gap review (2026-11-06).** 13 GitHub tools judged against our gaps in `studio/TECH_RADAR.md`; research only, nothing installed or run.

**Previous scope: DONE — Skill Leap AI website report applied (owner 2026-11-06: "apply the report in full, as additions; no publishing, no merge, no version bump, no force-push").** First, every unmerged branch was merged into the working branch (`ccr-62b4b736-sfc6qc`; the two codex branches were already in main as #35/#36, main's side kept). Then, built on the existing web department: prompt library `studio/web/prompts/` (7 groups, 12 briefs, AR/EN template with `site.json` slots, 12 follow-ups; `web prompts`, `web prompt <id> --site=`), five new gallery examples with one meaningful hero motion each (plumbing pipe, 3D cold-brew bottle with a still twin, course pen, video edit timeline, RTL two-panel offer) + `gallery/devices.html`, site-engine `story` section, `photos/` credits and placeholder-contact warnings, portable `dist/` check, `web edit <site> --section=`, phone review note `takes/web/<site>/REVIEW.md`, `web reel <site>`, `studio/web/PUBLISH.md`, the one-day package in `COMPANY.md`, effort rule in `ANY_MODEL.md`. Verified: 14 web tests; Chromium 390/1440/reduced motion on the new pages; a throwaway story site through check, edit and a 3 s reel. Not verified: real devices, owner's verdict, a real client site, any publishing (not done, by order).

**Previous scope: DONE — Emil Kowalski's skills learned and applied (owner 2026-11-05).** `studio/toolkit/emil-skills` (MIT, pinned) + wrapper skill `emil-skills`; the gallery's six examples re-choreographed by its rules (one role-cast entrance, no scroll reveals, no repeated staggers or loops). Checked frame by frame in Chromium; real phones not tested.
**Previous scope: DRAFT round 2 delivered — Website design gallery (owner 2026-11-03).** Owner rejected round 1 ("fonts, design and copy very bad; study professional sites"). We opened 14 professional sites in Chromium (Tabby, Tamara, Careem, Foodics, NEOM, Equinox, Barry's, Linear, Stripe, Apple; Thmanyah, Salla, Zid, Aesop served bot checks and were left out), measured their type and wrote `studio/web/gallery/LESSONS.md`. The gallery and six new examples (gym, fintech, clinic, industrial exploded pump, SaaS dashboard, sports shop) follow it: one text family each, Modern Standard Arabic, product UI in code or CC0 photos, one real interaction each; the 12 round-1 sketches were deleted. Checked in Chromium at 1440 and 390: no sideways scroll, no script errors, booking/cart/calculator/selector/explode and gallery rating work. Not verified: real phones; owner's verdict on round 2 (correction round 1 of 2 used).

**Previous scope: DONE for targeted web/render fixes — PR #35.** Local browser tools installed; web tests (5/5), three GPU example seek comparisons and showcase browser audit passed. Full repository suite and original CI host remain untested. See verification entry below.

**Latest scope: DONE — Quick suite green on Windows (2026-10-30).** Motion Lab gaps (PR #28) and the baker short + frame triage were merged into main. Three quick tests failed only on the owner's Windows checkout (CRLF skill files; `I:\…` paths); `lib/agents.mjs` now reads skills as LF and the whisper and engine tests compare POSIX paths. `npm test`: 154 pass, 16 skipped, 0 fail. Not verified: a real whisper.cpp or Motion Canvas run on Windows.

**Previous scope: DONE — First industrial scene experiment brief (2026-10-29).** Root `EXPERIMENT_FIRST_INDUSTRIAL_SCENE.md` proposes one detailed assembly and a 30-second exploded/reassembly, ghosted-interior, cutaway and working-motion sequence for private learning. Linked from agent entry, vision and references. Documentation only; the owner explicitly assigned future execution to implementing agents. No scene built, asset downloaded, render run or runtime maturity upgraded.

**Previous scope: DONE — Industrial reference pack (2026-10-29).** Root `REFERENCE_PACK_3D_AND_DIGITAL_TWINS.md` links primary industrial benchmarks, public repositories, geometry/material sources, visual galleries and licence/credit requirements. Linked from agent entry and the owner vision. Research and documentation only; no assets downloaded, integrations installed, runtime maturity upgraded or film rendered. Verify actual reuse rights, revisions and local readiness before implementation.

**Previous scope: DONE — Documentation only: owner 3D inspection, motion and editing vision (2026-10-29).** Root `VISION_3D_AND_MOTION.md` records exploded/reassembly, ghosted interiors, cutaways, working parts, cinematic presentation, editing and shared Digital Factory assets; `AGENTS.md` makes it a mandatory first read for every agent. Scope is documentation, not implementation. No software installed, connector activated, film rendered or runtime test performed. Verify local Blender/adapter readiness before a future implementation task.

**Previous scope: DONE — Frame triage (owner 2026-10-27: build the SageCut idea).** `node studio/studio.mjs triage <video>` measures every sampled frame in code (blank, frozen, text size/edge/safe area via a 2.4 MB text detector, off-brand text colour, delivery) and writes only the flagged frames + `CRITIC.md` for the critic model; baker reel: 169 measured → 5 opened. Not verified: the critic step on a client film.

**Previous scope: DONE — «عم حسن والفرن» baker short (owner 2026-10-27).** `studio/studio-engine/films/baker/make.py`; QC all pass (42.2 s, −13.8 LUFS); narration is a draft Levantine voice until an Azure Egyptian voice key exists.

**Previous scope: DONE — Painted shorts rebuilt (owner 2026-10-27: "build everything").** Our own GPU brush pass (oil/watercolour/gouache/pastel/ink), a drawing kit with posable people, 2–3 shots per line cut on ≤ 5-word caption chunks with camera moves, own-recording alignment, custom drawings per film, 4:5 format and a quick renderer `studio-engine/fast.mjs`. Not verified: a narrated film, a real recording, graphics-card speed.

**Previous scope: DONE — claude-animated-shorts vendored (owner 2026-12-04, YouTube link).** Mr omi's MIT skill for 3D-cartoon story shorts in `studio/toolkit/claude-animated-shorts/` with wrapper skill; reference frames/sheets not copied (study only). Not verified: no film made with it; its Remotion route needs a company licence above 3 people.

**Previous scope: DONE — Text → hand-painted short (owner 2026-10-26: "build everything that is missing").** `node studio/studio-engine/story.mjs <film> --text=… --look=watercolour|oil|crayon|ink|storybook [--format=reel|youtube|square] [--voice=…]` writes a narrated, captioned, painted short; new elements `painted`/`caption`, square format. Proof film `fable-test` passed every gate (no voice). Not verified: narration from a real voice (Egyptian needs the owner's Azure key).

**Previous scope: DONE — Poster-grid music video recipe (owner 2026-10-25: "learn and add").** Three prompt variants (Poster Grid, Style Infection, Temporal Mosaic) written as a recipe in `studio/TECHNIQUES.md` with house limits; TECH_RADAR row LEARN. Not verified: no film rendered with it yet.

**Previous scope: DONE — Elaya's design skills + 15 design resources (owner 2026-10-25: "learn and take what is useful").** `design-to-motion` and `landing-page-design` (MIT) vendored in `studio/toolkit/` with wrapper skills (UI showcase loops; landing-page strategy, states and ship list); house method overrides their Latin fonts, gradient text, glass nav and invented numbers. The 15 sites are LEARN/WATCH rows in `studio/TECH_RADAR.md` (not reachable from the cloud session). Not verified: a film or site made with them.

**Previous scope: DONE — Open-source motion, physics, covers, captions and a teaching lab (2026-10-24).** Eight additions, then four review fixes.

Delivered:
- GSAP skills vendored (`toolkit/gsap-skills/`, greensock/gsap-skills @ aed9cfd, MIT). The GSAP library is not in the repo; it is the GreenSock standard no-charge licence.
- Disney's 12 principles vendored (`toolkit/animation-principles/`, dylantarre/animation-principles @ 8359713, MIT). The critic scores six (`principle-slow-in-out`, `principle-anticipation`, `principle-follow-through`, `principle-staging`, `principle-timing`, `principle-arc`). The arc rule no longer mentions arc/via/bend fields the engine does not have: a bend is two morph keys.
- Physics bake in `lib/physics.mjs`: `@dimforge/rapier3d-compat` 0.21.0 (Apache-2.0) via `setup physics`. Patterns only from pmndrs/react-three-rapier @ ae5c3fe (MIT). Study `examples/physics-study`.
- Anatomy explainer `web/explainers/anatomy`: original coffee grinder, Arabic `dir="rtl"`, tree-shaken Three.js 0.186.1 (MIT).
- Covers: satori 0.63.2 and @resvg/resvg-js 2.6.2 (both MPL-2.0, unmodified) via `setup covers`. `node studio.mjs cover` and MCP `cover_make`.
- Motion Canvas isolated at `studio/engines/motion-canvas`, npm packages 3.17.2 (each installed LICENSE is MIT). Keep that pin: upstream main @ 7b91435 sets `packages/ffmpeg` to GPLv3. No headless CLI. `config.engine` prints the editor steps and exits 2.
- Local captions: `node studio.mjs captions` tries whisper.cpp (MIT), faster-whisper (MIT), then sherpa-onnx (Apache-2.0 runtime, Whisper weights MIT). faster-whisper decodes the 16 kHz WAV in Python (no PyAV) and keeps Silero VAD on. A backend that is installed and then fails prints the error and one hint, not the install guide.
- Motion lab `web/lab/` (original; no third-party code). `node studio.mjs lab`. The playhead is clipped to the plot box. Export is two Copy blocks: Studio Engine film (spec.json) and hand-coded film (film.js).

Verified here, in this closing pass: `test/director.test.mjs`, `test/whisper.test.mjs`, `test/lab.test.mjs` (19 pass). `cd studio && npm test`: # tests 167 / # pass 154 / # fail 0 / # skipped 13. `node studio/studio.mjs toolkit check` all PASS. `agents --sync` after the voice-director skill line. faster-whisper 1.2.1 with av 19.0.2 and `/tmp/fw-tiny` on `Screen_Recording_20261002_143800_X.mp4` (14.7 s, mostly music): exit 0, 0 words, no "Thanks for watching!". `web audit lab --dir=studio/web/lab`: ready, no red. Two yellows, left on purpose: taste-motion (0 reveals; this is a tool) and taste-hero-media (21 %; the first screen is the curve). On the 1440×900 desktop shot the orange playhead stays on the plot.

Verified earlier, not re-run here: physics study draft (`examples/physics-study`, 15 frames, hash `627898d4c31116cd` on two bakes of the same drop) and anatomy `web audit` (ready, one yellow: the page stays still) as reported by that job. Cover tests including the Satori PNG. Motion Canvas landscape editor render (`output/landscape.mp4`, 1920×1080, 30 fps, 1.47 s) as reported by that job. Worked-example critic floors still hold (AI × HR, demo, form/function).

Not verified: Motion Canvas reel render was not run. There is no headless Motion Canvas CLI. whisper.cpp was not run here. sherpa-onnx was not run here. No click-through of the anatomy tour beyond that job's audit screenshots. No full 4 s physics delivery. No Chromium side-by-side of the Arabic cover. No film built through `config.engine`.

**Previous scope: DONE — Ten-repo toolkit (owner 2026-10-24: "add these repos with everything we can learn and every tool we can take").** Impeccable, UI UX Pro Max, diagram-design, img2threejs, HyperFrames skills, video-shotcraft and the Blender MCP add-on are vendored from pinned commits in `studio/toolkit/` (licences beside them; `node studio/studio.mjs toolkit`), Lemo's 59 style cards in `studio/library/lemo-styles/`; eight wrapper skills route every model to them. New: `web system` (stage B design system), `moves … --library=shotcraft` (124 shot cards), `styles --library=lemo`. Penpot and Remotion's skills are guides/lessons only (an app; no licence). Not verified: a site or film made with the new tools; HyperFrames CLI, Blender MCP and Penpot (owner's PC/accounts).

**Previous scope: DONE — One web workflow A–D (owner 2026-10-19: "world-class web design & motion engine").** Every site/web animation: A direction (taste-skill) → B design system (UI UX Pro Max) → C build + motion storyboard (minimum tech) → D critique/polish (Impeccable), recorded in the site's `DESIGN.md`, real-browser loop, before/after for redesigns (`studio/web/WEB.md`). The three repos are not installed here (cloud session refuses third-party code); WEB.md gives the owner's `/plugin` install commands. Not verified: a full site through A–D.

**Previous scope: DONE — The three design skills together for every site (owner 2026-10-19: "if I give you a site to improve, use them together").** Binding in AGENTS.md, `studio/web/WEB.md` "The three together" and skill `web-director`; new `node studio/studio.mjs web audit <label> --dir=<folder> --before=<label>` measures any existing site before and after (MCP `web_check` with `dir`). Not verified: a real client site improved end to end.

**Previous scope: DONE — Web taste pass (owner 2026-10-19: add taste-skill, UI UX Pro Max and Impeccable to the web factory).** Their measurable rules are now yellow "taste lights" in `web check`; the idea sentence, competitor test and look-and-fix pass are in `studio/web/WEB.md` and skill `web-director`; decisions per repo in `studio/TECH_RADAR.md` (nothing third-party installed). Example site still READY. Not verified: a real client site under the new pass.

**Previous scope: DONE — Move library (owner 2026-10-18: "use this repo with us" for Motion Prompt, then "and this too" for Cinetic).** `studio/library/` vendors both MIT libraries: 120 named moves with specs, prompts and Canvas code (Arabic names added) and 273 measured film techniques with a seeded plan draw. `node studio/studio.mjs moves search|show|prompt|code|draw`, MCP `moves_search`/`moves_show`/`moves_draw`, film helper `lib/mpcard.js`; guide `studio/library/README.md`. All 120 cells verified in Chromium; `test/moves.test.mjs`. Not verified: a film or site built with the library. Not installed: Cinetic's Remotion/HyperFrames starters and earshot.

**Previous scope: DONE — Quality bar from the owner's motion-director prompt (owner 2026-10-17: "use this to improve performance and quality").** Critic rules `facts-traced` (`films/<film>/facts.json`) and `edit-pace` (`spec.mode`), endState in the brief, text contrast 4.5:1 in the eyes, and a critic loop with a sound-off read in `studio/QUALITY_PLAYBOOK.md` §10. Quick suite green. Not verified: a full film made under the new rules (no render run).

**Previous scope: DONE — Web department (owner 2026-10-16: "help build complete, beautiful websites with detail and motion", steps 1–4).** `studio/web/`: plan with ambition questions, motion library (scroll reveals, sticky steps, 3D card ring, reduced motion), three web styles, zero-dependency static build, and a real-browser check at phone/tablet/desktop with screenshot strips; `node studio/studio.mjs web plan|build|check|serve|styles`, MCP `web_plan`/`web_save`/`web_check`, skill `web-director`. Example site `web/sites/example` passes the check. Not verified: real devices, real client content, publishing (needs the owner's hosting account). Not built: multi-page, forms/backends, brand kit from a URL, auto promo film of a site.

**Previous scope: DONE — House style cards + direction rules (owner 2026-10-16: steps 3–4).** `studio/styles/` holds six style cards taken from our delivered films (one-dot-hero, living-window, terminal-cursor, page-flyover, calm-decode, glass-room-3d); `node studio/studio.mjs styles`, `director plan --style=<slug>` (palette + fonts into the film's brand.json), MCP `style_list`/`style_read`. The critic gained direction rules after Lemo-Opuscar's DIRECTOR.md (three structures, benchmark, camera variety, breath before the peak, read hold, not the demo again); the plan now moves the camera and builds before the payoff. Not verified: a full film rendered in a style card. Remaining idea (not started): brand kit from a client's site URL.

**Previous scope: DONE — Taste gate + storyboard lint (owner 2026-10-16: steps 1–2 from the shared HyperFrames / Lemo-Opuscar / huashu posts).** `lib/tastegate.mjs` judges any finished MP4 (empty mid-film frames red; motion thresholds fitted on the owner's verdicts via `node studio/studio.mjs taste calibrate`, `taste/verdicts.json`), wired into every engine delivery and MCP `film_taste`; `lib/storyboard.mjs` checks shot lists before code (critic, preflight, `studio.mjs storyboard`, MCP `film_storyboard`). Tests: `test/taste.test.mjs`. Not verified: calibration — the exports live on the owner's PC; run `taste calibrate` there. Next candidates (not started): style cards and extra director rules from Lemo-Opuscar; brand kit from a site URL.

**Previous scope: DONE — Any model, one studio (owner 2026-10-16: "let any model make animation films as well as Claude"; then "no film now").** One door for every agent (`AGENTS.md`, `.agents/skills/`, `studio/mcp/server.mjs` with configs for Claude Code, Codex, Gemini CLI, Cursor, VS Code) and a director's kit that turns Claude's judgment into tools: house-method plan (`studio.mjs director plan`), house critic (`director review`, score /100 with named rules), eyes for models without vision (`director inspect`, scene graph + character map), and `studio/bench/` to compare models on fixed briefs. Guide: `studio/ANY_MODEL.md`. Tests: `test/agents.test.mjs`, `test/director.test.mjs`. Not verified: a film made end to end by a non-Claude model (none available here); Openverse is blocked by this container's network policy.

**Previous scope: DONE — Openverse audio search (owner 2026-10-16).** `node studio/studio.mjs sfx "words"` searches Openverse (free API, no key; commercial-use licences by default), prints title, duration, licence, creator, URL; `--download=<film> --pick=N` saves to `<film>/assets/sfx/` with a CREDITS.json/CREDITS.md licence record. `studio/lib/openverse.mjs`, `studio/test/openverse.test.mjs` (mocked fetch). CLAUDE.md: Openverse-first is now a mandatory rule. Live search 'whoosh' verified (240 commercial results). Not verified: used in a real film.

**Previous scope: DONE — Film 24, academy landing-page 3D fly-over, 1440×1152 @ 60 fps, 14.5 s (owner 2026-10-15: the "page on a studio floor" brief, every question answered by the agent).** `studio/film24/` (BRIEF, LEDGER, capture.mjs + capture/, config, production.json, timing.js, film.js, score.mjs, flowcheck.py). One continuous camera over the academy home page captured with Playwright (DPR 2): backwards glide, rise to overhead, dive into the hero, end card «The AI handbook, / now a living academy.» (Geist 500 + Instrument Serif). WebGL2 on CPU (SwiftShader): DOF gather, 16 subframes summed before one DOF pass. take05 FINAL: every technical gate PASS (−13.6 LUFS, TP −2.7, 2 text lines clean, share 37.5 MB). Rounds: two (window lift calmed after the flow check; shadows that squared off or outlived the page). Deviations: cruise ≈ 582 px/s (page shorter than the brief assumed); the units list stands in for a testimonial (the page has none). Known: the raised app window reads up to ≈ 1.5× faster than the page at 1.7–2.7 s (parallax; camera constant). Not verified: listening, a fresh reviewer, GPU capture flags.

**Previous scope: DONE — Film 23 «أكاديمية أساسيات الذكاء الاصطناعي» 30 s showreel-ad, YouTube 16:9 (owner 2026-10-14: "go all out").** `studio/film23/` (BRIEF, LEDGER, config, production.json, timing.js, motion.js, film.js, score.mjs). One hero: a book page that wakes, whose lines become the six units and which becomes the app window that morphs through every chapter, then breaks into 41 pages that implode into the logo. take06 FINAL: every technical gate PASS (−13.8 LUFS, TP −2.5, 72 text lines clean, two logged holds, share 25.99 MB). Rounds: two correction rounds plus one targeted text fix over budget (stats separator «·» read as the Arabic zero «٠» — a factual blocker). Not verified: listening, real-speed phone viewing, a fresh reviewer.

**Previous scope: DONE — ManimGX test (owner 2026-10-11):** 5 s scene rendered on CPU in 13.6 s; recorded as LEARN in `studio/TECH_RADAR.md`; «90× faster» unverified. Not added to the pipeline.

**Previous scope: DONE — Film 22 «Claude Code» 10 s Reels (owner 2026-10-11).** `studio/film22/` (BRIEF, LEDGER, config, production.json, timing.js, motion.js, film.js, score.mjs, speedgraph.mjs). take05 final: all technical gates PASS, share 11.91 MB. New engine option `config.subframes` (motion blur). One correction round used. Not verified: listening, phone viewing, a fresh reviewer.

**Previous scope: DONE — Motion-numbers recipes (owner 2026-10-11):** six points from an external motion-design article added to `studio/TECHNIQUES.md` and `studio/CRAFT.md` (springs by damping ratio, subframe motion blur, speed graph, GIF delays, beat grid, banning model defaults by name). Docs only; not yet used in a film.

**Previous scope: DONE — Branch consolidation (owner 2026-10-09): all unmerged branch work is in main.**
- Films 12–18 merged with history (renumbered where several branches used film12/film13); old 2026-10-02 drafts imported as films 19–21. Superseded branches deleted; each kept as an `archive/<branch>` tag. Details: `studio/CHANGELOG.md` 2026-10-09.
- Not verified: no re-render; films 19–21 predate later studio changes.

**Previous scope: DONE — Film 17, the 9:16 Reels cut of film 16 (owner 2026-10-08).** `studio/film17/` (own composition for 1080×1920, shared clock and score). take02 all gates PASS, share 27.25 MB. Not verified: listening, phone viewing.

**Previous scope: DONE — Film 16, Hessa (حِصّة) «٤ أسئلة», 25 s motion-graphics showreel-ad (owner 2026-10-08: world-class, "go all out", for the Teachers program).**
- Source `studio/film16/` (BRIEF, config, production.json, timing.js shared clock, kit.js, film.js, score.mjs, LEDGER). One delivery 1920×1080 @ 30 fps, 25.00 s, 120 BPM original score; fonts Alexandria + IBM Plex Sans Arabic (already vendored). UI rebuilt from the product's own screens; all names/numbers fictional, footnote «عرض توضيحي · بيانات تجريبية».
- Payoff uses the owner's own poster lines («سنترك كله قدام عينك», «برنامج لإدارة السنتر», «راسلني واحجز عرض البرنامج»); owner order: **never say «يشتغل من غير إنترنت»**. No phone/URL on screen (public repo, as on his posters).
- Final take07 (local, not in git): all technical gates PASS (−14.1 LUFS, TP −3.2 dBTP, LRA 3.5, 12 text lines in the safe band, share 27.25 MB); mixcheck clean (phone band −6.2 LU under stereo). Two correction rounds used.
- Not verified: listening, real-speed viewing on a phone, an independent reviewer; Meta overlays.

**Previous scope: DONE — Film 18, MIZAN (ميزان) «بيع بسهولة.. وحاسب بثقة», 25 s Reels ad for the Store program (owner request 2026-10-08: world-class, fast, lively, a showreel, go all out).**
- Source `studio/film18/` (BRIEF, production.json, config, timing.js shared clock, film.js, score.mjs, LEDGER). Hand-built composer film: one copper hero (the logo's bar) does every job — levels the shop's tipping beam (= the logo), scanner laser, total, paid button, shelf, instalment progress, tallest sales bar — and returns into the logo. Brand, icons and fonts are the client's own (Store main: docs/DESIGN.md, brand.js, icons.svg, Readex Pro vendored).
- Final take08 (local, `out/film18/take08/`): 25.000 s, 1080×1920, 30 fps; −13.7 LUFS, TP −3.2 dBTP, LRA 1.8; 11/11 gates PASS incl. text (139 lines) and no freeze; share 15.4 MB. 2 of 2 correction rounds used (take03 rejected on a 100 % crop: blurred logo); then three owner revisions: offline line removed, «MIZAN» re-spaced under «ميزان», ending music calmer and softer (was +5 dB and bright).
- Not verified: listening (mix judged by measured band balance and loudness curve only), real-speed phone viewing, a fresh reviewer, Meta's overlays. Owner to know: poster 3 spells «مبزان»; the name is provisional, not trademark-cleared (Store DESIGN.md).

**Previous scope: DONE — Film 15, «إتكلم كورة» 25 s voxel motion-graphics showreel ad, 1920×1080 (owner 2026-10-08).**
- `studio/film15/` (BRIEF, LEDGER, production.json, config with ownerRequest, voxel.js, pitch3d.js, film.js, score.mjs, plates.py). One independent review, majors fixed in one round. See the film LEDGER and CHANGELOG 2026-10-08.
- v3 (take09): soundtrack = the reference reel's music, untouched; picture retimed to its tempo (timing.js). Licence NOT verified, owner must clear it.
- Truth notes: bar-race numbers are the owner's standings screenshot (perishable); tactical graphics are illustrative; PL logo/trophy/players are third-party topic imagery — owner must confirm clearance for paid use. Not verified: listening, real-speed viewing.

**Previous scope: DONE — Film 14 v5 (owner 2026-10-07): half-time groove, slower feel. take07 every gate PASS. Open question for the owner: a real 120 BPM needs about 5 s of scenes cut.**

**Previous scope: DONE — Film 14 v4 (owner 2026-10-07): score rebuilt from film12's sound at 150 BPM. take06 every gate PASS. Not verified: listening.**

**Previous scope: DONE — Film 14 v3 (owner 2026-10-07): rebalanced score (spectrum measured), title in front of the host. take05 every gate PASS. Not verified: listening.**

**Previous scope: DONE — Film 14 v2 (owner 2026-10-07): official logos from his screenshots, recorded CC0 orchestra anthem (VSCO 2 CE), new host ending with the title behind him. take04 every gate PASS. Not verified: listening.**

**Previous scope: DONE — Film 14, «اتكلم كورة» 2D football motion showreel, 20 s Facebook Reels 1080×1920 (owner request 2026-10-07, replaces film13's rejected 3D).**
- `studio/film14/` (BRIEF with result sources, production.json, config, timing.js, film.js DOM/SVG, score.mjs, LEDGER). Final take02 (local): every export gate PASS, share 13.95 MB.
- Owner decision open: official club/league crests (none supplied; names + colours + original roundels used). Not verified: listening, real-time phone viewing.

**Previous scope: DONE (rejected by the owner: "the 3D is very bad") — Film 13, «اتكلم كورة» 3D/2D football-show showreel, 20 s Reels 1080×1920 (owner request 2026-10-07).**
- `studio/film13/` (BRIEF, production.json, config, timing.js, film.js Three.js + SVG/DOM, score.mjs, LEDGER). Final take01 (local, not in git): every export gate PASS, share 13.67 MB.
- Owner note applied: the only words are «اتكلم كورة»; host footage re-cut to a text-free span. Not verified: listening, real-time phone viewing.

**Previous scope: DONE — Film 12, «مخطط المساحات» 3D motion showreel, 20 s Reels 1080×1920 (owner request 2026-10-07).**
- `studio/film12/` (BRIEF, production.json, config, timing.js shared clock, film.js real Three.js + DOM copy, score.mjs, LEDGER). Final take04 (local, not in git): every export gate PASS, share 13.59 MB.
- One hero (the app's cut plane); plan and room areas measured from the owner's screenshot; logo shown whole; poster CTA. Two correction rounds used (take01 text gate, take03 freeze + hidden-chip label).
- Not verified: listening and real-time phone viewing.

**Previous scope: DONE — deep production-path code review and fixes (owner 2026-10-04).**
- Fixed gate propagation/stale delivery, malformed clocks/specs, silent NaN audio, asset traversal/cache handling, narration caching/Windows launcher, scene cuts/morph continuity, format overrides, music phase/media metadata, bounded workers and browser startup deadlines.
- Evidence: focused checks 37 passed/2 optional fixtures skipped; docs 5 passed; showreel check-only pipeline passes. Seven regression failures reproduced before fixes. Details: `studio/CODE_REVIEW_2026-10-04.md`.
- Existing take02 exports predate these source fixes; no new full render. Real Whisper, listening and browser failure injection remain unverified. Work stays on the isolated integrated branch; original user edits/media preserved.


**Previous scope: DONE — FORM / FUNCTION creative engineering showreel (owner 2026-10-04: understand expertly, sync main/latest branch, GO ALL OUT).**
- Isolated branch `codex/innovation-showreel` contains `origin/main` 28099b7 and latest studio branch 431dbc2. Original dirty checkout preserved; no push/publication.
- Film source: `studio/studio-engine/films/form-function/` (spec, brand, BRIEF, CASE_STUDY, LEDGER). Eight movements, one procedural ribbon, original interface concept and score; 32 seconds landscape.
- New reusable ribbon and cursor modules; optional geometric wipe and vignette suppression. Windows asset/output discovery fixes; literal-background contrast; creative metadata forwarding; failed builds cannot reuse an earlier take as the delivery.
- Mandatory Chrome helper extended with an isolated studio profile/CDP mode, source backup retained locally. Production attached through STUDIO_CDP_URL, one memory-planned worker.
- Verification: 8 targeted tests passed, 1 optional fixture skipped; 24 stills and dense text zero issues; 8-second proof every gate PASS. Final take02: 32.000 s, 1920x1080, 30 fps; -14 LUFS, TP -7.4 dBTP, LRA 2.1 LU; 11 export gates PASS; dense text zero issues.
- Separate judging pass: exported contact sheet, boundary strips and full-resolution type/material inspected. No unresolved blocker/major. Listening and real-time human playback remain unverified. Numerical synchronization summary was 0 eligible hard-hit events; no audible-onset validation claimed.

**Previous scope: DONE — Studio Engine (owner order 2026-10-04): `studio/studio-engine/` — brand kit, 18-module motion library, spec player, score engine (synth or supplied music + voice with auto tempo/word timing), gates (lint, stills, dense text, sync, motion), one command `node studio-engine/run.mjs <film>`. Proof: AI × HR rebuilt from a spec, youtube + reel, every gate PASS, motion 106 % of the hand-coded original. Not verified: Higgsfield assets (MCP not connected), listening. Guide: `studio/studio-engine/STUDIO.md`.** This is the current handoff; historical plans are not a task queue.

**Previous scope: DONE — Film 11 v2 (owner 2026-10-04: slower, readable, hosts longer, catchier music): 44 s, 120 BPM, 1080p30, take07 delivered. Gates PASS except the text gate (367 kinetic-overshoot/overlap boxes, same cause as v1). Not verified: listening.**

**Previous scope: DONE (delivered on owner's "now") — Film 11, AI × HR workshop showreel, 25 s, 1920×1080 (owner request 2026-10-04).**
- `studio/film11/` (BRIEF, production.json, config, timing.js shared clock, film.js real CSS 3D, score.mjs 144 BPM, LEDGER). Final take06 (local): 30 fps (owner asked 60, then asked for it immediately; 60 fps renders kept stalling in the heavy 3D title).
- Gates: size, fps, duration, −14.1 LUFS, TP −4.8, LRA 3.7, no frozen span, no black frames, share 38.8 MB PASS; **text gate FAIL (185 boxes, mostly slammed words measured at their entry overshoot)** — delivered anyway on the owner's order. Visible flaw: "aTraining" spacing. Delivered copy re-encoded to 24 MB for the chat upload limit.
- Render tool: a stalled capture now reopens the page and continues the slice (`lib/render.mjs`). Not verified: listening, real-speed viewing, a 60 fps export.

**Previous scope: DONE — Film 9 v3: chair scene = a low wavering warning bell (owner 2026-10-03; v2 foley rejected).** Rest unchanged. take07 all gates PASS. Not verified: listening.

**Previous scope: DONE — The SANAD/films-6–9 branch merged into main as the house method (owner order 2026-10-03).**
- `CLAUDE.md`, `QUALITY_PLAYBOOK.md` §0 "Owner taste", `film-director` and `sound-designer` now make this branch's taste, lessons and recipes authoritative for creative work.
- Merge kept main's platform work (studio.mjs, Windows port, render stability, voice department). Main's unfinished 3-min Pixel Plus presentation was renumbered `film7` → `film10` (SANAD keeps `film7`).
- `npm test` after the merge: 114 tests, 100 pass, 13 skipped, 1 fail — `platform.test.mjs` worker-planning expectation; it fails identically on main alone (machine-dependent memory/CPU), not caused by the merge.

**Previous scope: DONE — Film 9, NeuroAnara «Decode the Case», 20 s Reels, no music (owner request 2026-10-03).**
- `studio/film9/` (BRIEF, production.json, config, film.js, score.mjs = effects only, LEDGER). Final take04 (local): all gates PASS, share 9.8 MB. Lora (OFL) vendored.
- Not verified: listening, real-speed phone viewing.

**Previous scope: DONE — Film 8, Pixel Plus formal factory pitch, 25 s 16:9 (owner request 2026-10-03).**
- `studio/film8/` (BRIEF with the reference-order table, production.json, config, film.js, score.mjs, LEDGER). Final take04 (local): all gates PASS, share 13.5 MB.
- Only the owner's real client (a global electronics manufacturer, TV + mobile plants) named, as text; no third-party logos. Not verified: listening, real-screen viewing.

**Previous scope: DONE — Film 7 revision: logo-building section removed, 15 s (owner 2026-10-03: "the logo build is very ugly").**
- Finished logo now pops in whole at 7.5 over the service rows; lock-up 10–15. Score spliced on the bar line. Final take09 (local): all gates PASS, share 9.64 MB. Not verified: listening.

**Previous scope: DONE — Film 7, SANAD «معاك سند», 25 s Reels ad (owner request 2026-10-03).**
- Source: `studio/film7/` (BRIEF, production.json, config, film.js, score.mjs, icon_trace.py, LEDGER). ONE delivery: 9:16, 1080×1920, 30 fps, 25.00 s (no placement named → studio default).
- Final take: `studio/out/film7/take08/` (local, not in git): share copy 11.61 MB + master + poster. All technical gates PASS (−13.9 LUFS, TP −3.4, LRA 3.3, 24 text lines in the safe band); 2 of 2 correction rounds used.
- Not verified: listening to the score (measured: 95.94 BPM, C major), real-speed viewing on a phone, a fresh reviewer, live Meta overlays/re-encode. Brand conflicts (3 icons, 2 descriptors) are listed in the BRIEF for the owner.
**Parallel scope (other branch): IN PROGRESS — Film 10 (was film 7 on that branch), Pixel Plus company presentation, 3:00 YouTube 1920×1080 (owner request 2026-10-03: light theme, classy Arabic, elegant low Western music, a global electronics manufacturer year of work, projects focus, "GO ALL OUT").**
- Source `studio/film10/` (BRIEF, production.json, timing.js shared clock, film.js nine chapters incl. a real-3D factory chapter, score.mjs original 80 BPM piano/harp/strings at −18 LUFS, LEDGER). Logo traced from the owner's file (13 parts, 1,699 particles).
- Stills reviewed in five batches; builder fixes and an art-direction pass are in LEDGER.md. Full-length draft render: in progress through `node studio.mjs build film10 --range=0:180` (1 worker: see below). Next: watch the draft, correction round, review build with sound, final.

**Latest scope: DONE — Render stability after two renders crashed the host session (owner order 2026-10-03: "fix the problem that keeps hanging and closing this session").**
- Cause: Windows commit exhaustion (fixed 2 GB page file; ~2–3 GB commit free) with six 1080p SwiftShader Chrome workers, plus 32 orphan Chrome processes and a hung node left by each crash.
- Fixes: memory-sized workers (`plannedWorkers`), browser registry + orphan reaping (`lib/procs.mjs`, `studio.mjs cleanup`), CDP deadlines and abort-on-exit, resume from complete slices, crash-safe build logs, `studio.mjs build` as the only way to render long films, lazy 3D chapter in film7. Details: `studio/TECHNIQUES.md` → "Memory, crashes and hangs".
- On this machine today: 1 render worker. The owner can raise it to 3–4 by setting the Windows page file to system-managed (doctor row "Memory headroom").
- Verified: syntax, fast tests, cleanup, planner decision, lazy-vs-eager pixels. Not verified: a complete render through the new path (the film10 (ex-film7) draft is the first).

**Previous scope: DONE — Browser attach mode, colour management, playback review, voice & sound department (owner request 2026-10-03).**
- **Browser:** the default stays private headless Chrome. `STUDIO_CDP_URL` attaches to a launcher-started Chrome through an isolated context; verified it never closes the owner's browser or tabs. One film = one mode.
- **Colour:** `node studio.mjs color check|scopes|range`, `config.lut`, `tools/ocio_bake.py`; scopes appear in every review gallery. Export accuracy: ΔE mean 0.70 (0.54 with dither).
- **Review:** `node studio.mjs review <film>` opens the playback player: frame steps, timeline, waveform, A/B, timed notes, approval bound to the file hash.
- **Voice & sound:**
  - Department guide `studio/VOICE_STUDIO.md`, skill `voice-director`.
  - Offline speech models downloaded (Whisper turbo, Piper, Silero via PyPI, diarization models).
  - Commands: `studio.mjs voice|transcript|mixcheck|sounds`.
- **Verification:** fast tests 30/30 in 6 s, plus the targeted real runs listed in CHANGELOG.
- **Not verified:** cloud voices (need API keys), listening judgement, attach mode with the owner's actual launcher.
- **To enable a production voice:** set `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` (native Egyptian), or `OPENAI_API_KEY` / `ELEVENLABS_API_KEY`, then run `node studio.mjs voice status`.

**Previous scope: DONE — Studio platform v1 + audit fixes (owner request 2026-10-03: apply the platform vision, artistic forensics and the audit report, keep it simple).**
- Front door `studio/studio.mjs` (`caps`, `new`, `route`, `setup`, `doctor`). Capability registry `studio/capabilities.json` (25 entries, maturity CORE → LEARN, setup profiles, graduation rule) via `lib/capabilities.mjs`. Architecture `studio/PLATFORM.md`. Per-shot `craft.layers` drive the engine router.
- New engines: Three.js 0.186.1 and PixiJS 8.22.0, vendored by `setup gpu` and imported by name through the composer import map. Both are EXPERIMENTAL after studies (`examples/three-study`, `examples/pixi-study`) rendered identical PNG hashes in separate runs and were inspected. OpenColorIO/OpenImageIO/OpenEXR are installed (PLANNED, no adapter yet).
- Research department: skill `technology-scout` + dated `studio/TECH_RADAR.md`. Craft and trends are kept apart.
- Artistic forensics (5 layers, 20-section Artistic DNA) was already implemented (`ARTISTIC_FORENSICS.md`); it is now linked from PLATFORM.md.
- Audit fixes (each with a test in `test/audit-fixes.test.mjs`):
  - B01/B02: preview-server traversal and malformed URLs.
  - B03/B04: validator crashes.
  - B10: an unchecked text gate now shows UNCHK and is listed in the verdict.
  - B11: `poster: 0`.
  - B12: impossible share budgets.
  - R08: safe tar extraction.
  - app-capture no longer launches `chrome --version` (it opened a window on Windows).
- Verification: fast targeted tests only (testing policy) — 25/25 in 6 s, plus study renders and `new`/`route` smoke checks. Not verified: a full slow suite or a real film with the new engines (deferred to the next real video).
- Open question for the owner: the audit (B09) mentions a Chrome-launcher policy that forbids direct Chrome/Edge launches. The studio launches a private headless Chrome per render; it was not changed, pending the owner's answer.

**Previous scope: DONE — Windows port, speed-ups and testing policy (owner request 2026-10-03: "fix and improve", "make tests shorter", "never run slow tests unless producing a real video").**
- The studio now runs on the owner's Windows machine. A real showreel draft rendered with the installed Chrome (frame checked, Arabic shaped correctly). All OS differences are in `studio/lib/platform.mjs`, guarded by `test/platform.test.mjs`. Details: `studio/TECHNIQUES.md` "Cross-platform".
- Cross-platform bugs fixed:
  - Worker joins drifted up to 1 ms each (B-frame edit lists in a 1000 timescale).
  - The last-frame still returned nothing (silent PNG failure).
  - Chromium shutdown orphaned profiles (69 folders / 746 MB removed) and stalled node ~17 s.
  - Python tools crashed on non-ASCII output.
  - `rm`/`mv`/`/dev/null`/FFmpeg glob/Fontconfig failures.
- Duration gate tightened from ±10 % to one frame + 30 ms.
- Speed: the cause was ~1 s per process launch on this machine. A fresh 4 s review build went from 61 launches / 78 s to 24 / 46 s (one-decode review evidence, one-pass measurements, reused tool check, one-process syntax check).
- Optional tools installed on this PC: forensics + live-action Python packages (one OpenCV) and the logo tracer. Live-action ML models (~1.4 GB) were NOT downloaded.
- Testing policy: written in `CLAUDE.md`, `studio/WORKFLOW.md` and `studio/README.md`. `npm test` = quick suite, `test:all` = CI unit suite, `test:render` only while producing a real video.
- Verification:
  - Last complete `test:render` run, before the speed-ups and policy: 112 tests, 108 passed, 0 failed, 2 cancelled by time-outs (evidence/pipeline builds on this slow-launch machine).
  - After the speed-ups: targeted checks only — combined measurements identical to the separate ones on a clip with black + frozen spans; review images inspected; 60/60 frames on the grid with 4 workers.
  - A further full run was stopped at the owner's order (40 passed; 2 time-outs under 3-file concurrency, which was dropped).
- Not verified: a complete slow suite after the speed-ups (deferred to the next real video production by policy); listening; GitHub CI.

**Previous scope: DONE — Deep app study on the owner's Windows checkout (owner request 2026-10-03).** Map: `studio/APP_MAP.md`; its portability findings were fixed in the scope above.

**Previous scope: DONE — film6 (Pixel Plus ad) music v2 (owner 2026-10-03: the ugly-music note meant this film).**
- `film6/score.mjs`: energetic 120 BPM dance-pop with one recurring hook, pumping chords, builds into each drop; foley unchanged.
- take09 final: all gates PASS; measured 120.0 BPM. Not verified: listening.

**Previous scope: DONE — live1 music v2 (owner 2026-10-03: "music very bad and ugly", wants energetic catchy Western beats).**
- `live1/score.mjs`: 133⅓ BPM tech-pop bed locked to the cuts (bar = 1.8 s), hook, tape-stop on the freeze, drop on unfreeze; voice still ducked.
- take04 final: all gates PASS; measured tempo 132.86 BPM. Not verified: listening.

**Earlier scope: DONE — Live-action toolkit: research + offline tools for real footage of real people (owner request 2026-10-03).**
- `studio/LIVE_ACTION.md` (research with sources, techniques, roadmap, limits); `tools/live.py` (VAD, Whisper turbo, script word alignment, MediaPipe mattes, face/pose anchors, free space, 9:16 reframe, preview, scratch TTS); `lib/edl.mjs`, `lib/dialogue.mjs`, `lib/footage.js`; skill `live-action-editor`.
- Proof `studio/live1/` (12 s 9:16, CC BY 4.0 footage): all gates PASS on take03 (local); measured word timing median 0.03 s; ducking > 4 dB under speech.
- Capture robustness: async film render awaited, `screenshot()` retry, canvas outline (CSS drop-shadow stack froze capture).
- Not verified: listening, real-speed human viewing; heavy models (SAM 2, MatAnyone, CoTracker, ProPainter, RIFE, DeepFilterNet) are roadmap (hosts blocked).
- `npm test`: 109 tests, 93 passed, 16 skipped, 0 failed; `STUDIO_RENDER_TEST=1` render+examples+live: 15 passed, 1 optional skipped; `LIVE_PYTHON_TEST=1` word timing passed.

**Previous scope: DONE — Film 6 knowledge captured: QUALITY_PLAYBOOK.md, lib/uimorph.js, tools/logo_trace.py (owner request 2026-10-03).**
- Playbook linked from WORKFLOW/SKILLS/CLAUDE.md/film-director; kit extracted from film 6 with 6 unit tests; tracer validated on the owner logo (1,699 particles, check image).
- Then PR + merge to main as requested.
- `npm test`: 100 tests, 86 passed, 14 skipped, 0 failed.

**Previous scope: DONE — Film 6, Pixel Plus «بكسل واحد», 30 s Facebook Reels showreel-ad (owner request 2026-10-03).**
- Source: `studio/film6/` (BRIEF, production.json, film.js, score.mjs, logo_trace.py, LEDGER). ONE delivery: 9:16, 1080×1920, 30 fps, 30.00 s.
- Final take: `studio/out/film6/take08/` (local, not in git): delivered share copy 13.66 MiB + 29 MB master + poster.
- Technical gates: all PASS (−13.8 LUFS, TP −2.0, LRA 4.1, 16 text lines inside the safe area, end hold declared). Separate critique pass (builder; no subagent without an owner request) → 2 of 2 correction rounds → fixes checked on the exported mp4s.
- Studio changes: `lib/review.mjs` ENOBUFS fix (+ regression test), opt-in `config.dither` / `encodeFilter()` in `lib/render.mjs` (+ test), Alexandria font in `lib/composer.html`, docs gate covers woff2.
- Not verified: listening; human real-speed viewing; fresh reviewer; live Facebook overlays and re-encode. Spelling follows the logo (Pixel Plus).
- `npm test`: 94 tests, 80 passed, 14 skipped, 0 failed.

**Previous scope: DONE — Precise forensics tools: motion timing, easing curves, measured music (owner request 2026-10-02).**
- New `studio/tools/motion_curves.py`, `studio/tools/audio_deep.py`, `studio/reference/forensics.mjs`; commands `node reference.mjs timeline|strip|track|audio`.
- Validated against clips with known answers (`studio/test/forensics-tools.test.mjs`): keyframes within one frame, easing family and spring params, tempo/key/chords/drums recovered.
- Optional modules installed here (OpenCV, PySceneDetect); the doctor lists them; CI's Python job installs them. Container installs are not persistent.
- Not possible here: speech transcripts (model hosts blocked by the network policy); listening for taste.
- `npm test`: 92 tests, 78 passed, 14 skipped, 0 failed.

**Previous scope: DONE — Reverse-engineered a SaaS UI promo; product-UI motion kit added (owner request 2026-10-02).**
- New `studio/lib/uimotion.js` (12 pure functions, 8 unit tests) + `studio/examples/ui-motion-study` (passes the real-browser forward/reverse determinism test). Observed move table in `studio/TECHNIQUES.md`.
- Studio bug fixed: audio longer than picture crashed `reference.mjs analyze`; regression test added.
- Not verified: the reference's motion and audio were not played (stills + numbers only); no film produced.
- `npm test`: 90 tests, 76 passed, 14 optional skipped, 0 failed; real-browser examples test 4/4.

## Closed scopes (newest first; evidence in `studio/STATUS_HISTORY.md` and `studio/CHANGELOG.md`)

**Scope DONE — Reel: a 30 s Apex Short from many clips (owner 2026-12-05: Grok's clips and the media kits arrived; "very hype Apex action, ~30 s").** New Shorts format `reel` (`studio/lib/reel.mjs`, SHORTS.md §3a): clips cut on the beat grid, the drop clip's hit solved onto the music drop, real 60 fps slow motion, kit sound effects, sidechain ducking, CC BY credits in the description, and Grok's firing-range v2 review rules built in. Delivered: `shorts/apex-30` (29.9 s), gate PASS 92/100 (−13.9 LUFS, −2.1 dBTP; warning: loop seam 0.148). Verified: `node --test test/fx.test.mjs` reel test; final watched as a contact sheet and drop/end frames. Not verified: Grok's review (requested), Content ID on the CC BY clips.

**Scope DONE — THE SHORTS LINE (owner 2026-12-05: "a real production line for trend Shorts with the pro CapCut / After Effects / Resolve tools; research how trends are made and build the tools").** `studio/SHORTS.md`, `node studio.mjs shorts …`, gate `lib/shortcheck.mjs`, motion map, optical-flow ramps, loop bridge; first Short `shorts/firing-range` delivered. Next (not active): subject-tracking reframe, split-screen / countdown / reaction formats, sugar-heart v4 and Trance v2 from Grok's reviews.

**Scope DONE — Hype montage + Blender test shot (owner 2026-12-05).** `node studio.mjs fx montage` (`lib/montage.mjs`, Remotion `Montage`, FX.md §3b); the owner's gameplay clip cut to `takes/fx/hype/hype-montage.mp4` on Grok's CC0 trap track. Blender: `episodes/sugar-heart/blender/vessel_s04.py`, one test still approved-pending; the full 4K render waits for the owner's OK and a GPU. The outside cinema method was studied only; none of its text is in this repo.

**Scope DONE — Resolve + After Effects tools and sugar-heart v3 (owner 2026-12-05).** `studio/FX.md` §2b–c; `fx/resolve.tsx`, `fx/aftereffects.tsx`, `fx/keys.ts`, `fx/picture.tsx`; sugar-heart re-cut on Grok's HQ pack (`takes/sugar-heart/factory/sugar-heart-final.mp4`, delivered to Inbox `shared/2026-12-05-sugar-heart/final/`).

**Scope DONE — FX library (owner 2026-12-05: "CapCut-level transitions, type, light, smoke, filters, beat animation in code, in the production line").** `studio/FX.md`; engine `factory/fx/`, `lib/fxmap.mjs`, `lib/fxedit.mjs`, `lib/luts.mjs`, `node studio.mjs fx …`; applied to the owner's Trance Plus promo (`takes/fx/trance/trance-fx.mp4`); tests `test/fx.test.mjs` 5/5.

**Scope DONE — "Sugar and your heart" V2 (owner 2026-12-05): recut on billy's visual kit after Grok's review.** `engines/remotion/src/videos/sugar-heart/` (LEDGER there); 25.6 s, YouTube pack PASS; our Blender pipeline kept in `sugar-heart/blender/` as a tool.

**Scope DONE — First Arabic cartoon Short "the bridge" (owner 2026-12-05).** `engines/remotion/src/videos/bridge-ar/` (LEDGER there): upstream MIT picture, our Arabic script, offline male voice (Edge blocked here), Arabic captions, remapped march/SFX; render via `node studio.mjs remotion BridgeAr`, pack via `youtube --fix`.

**Audit report scope: DONE (2026-10-03).** Root report: `STUDIO_AUDIT_AND_TECHNOLOGY_REPORT_2026-10-03.md`.
Reviewed a 225-file code snapshot, reproduced server/validator/OTIO defects, researched studio technologies through October 3, and documented priorities, licenses and hardware limits. Snapshot tests: 112 total, 91 passed, 4 failed, 1 cancelled, 16 skipped; one failure was snapshot font setup, corrected by a 5/5 documentation check. Later current platform/documentation checks passed 7/7 and the corrected audio analyzer passed 1/1. The isolated snapshot reference test still timed out at 120 seconds. Browser rendering and advanced model workflows remain unverified. Report local links and formatting were checked. Concurrent implementation edits are outside this completed report scope.

| Scope | Result |
|---|---|
| Film 9 — NeuroAnara 20 s Reels (no music) | DONE, branch; take04 local |
| Film 8 — Pixel Plus factory pitch 25 s 16:9 | DONE, branch; take04 local |
| Film 7 — SANAD Reels ad (25 s, then cut to 15 s on owner feedback) | DONE, branch; take09 local |
| Engineering audit and October 2026 technology report | DONE; root Markdown report |
| Browser attach mode, colour, review player, voice & sound department | DONE, local commit |
| Studio platform v1 (registry, router, Three/Pixi, scout) + audit fixes | DONE, local commit |
| Windows port, speed-ups, testing policy | DONE, local commit |
| Deep app study (APP_MAP.md) | DONE, local commit |
| Live-action toolkit + `live1` study | DONE, PR to main |
| Film 6 knowledge: playbook, `lib/uimorph.js`, `tools/logo_trace.py` | DONE, PR #15 merged |
| Film 6 — Pixel Plus 30 s Facebook Reels showreel-ad | DONE, branch; take08 local, 2 of 2 correction rounds |
| Precise forensics tools (motion timing, easing, measured music) | DONE, branch |
| SaaS UI promo reverse-engineered, `lib/uimotion.js` | DONE, branch |
| Project optimisation and taste guard | DONE, branch commit 68bf150 |
| Film 5 — BALACONBAR Beni Suef 25 s Reels ad | DONE, PR #13; take04 local, 1 of 2 correction rounds |
| Deep artistic reference forensics + autonomous single-video policy | DONE, PR #12 (`AUTONOMOUS_FILM.md`, `ownerRequest`) |
| Documentation and skills consolidation (docs gate) | DONE, PR #11 |
| Showreel 2 — reference recreation 15 s 16:9 60 fps | DONE, PR #11 |
| Showreel 1 — 15 s, 16:9 + 9:16 | DONE, PR #10 |
| Reference Reverse Engineering Lab | DONE, PR #9 |
| Generation 2 consolidation | DONE, PR #7 |

## Finite completion contract

1. Read this file and the owner's current request. Choose one concrete scope and acceptance checks.
   Completed or deferred work is not automatically reopened by a new session.
2. Implement the scope, run the relevant checks once, and inspect the result.
3. Fix only reproducible failures or recorded blocker/major findings. Allow at most **two
   correction rounds in total per requested scope**, with targeted verification after each.
4. If the checks pass and no blocker/major remains, mark the scope **DONE**, record the evidence
   and stop. Optional polish, new features and historical ideas belong to a deferred list.
5. If the two-round budget is exhausted, or a dependency/asset is unavailable, mark the scope
   **BLOCKED**, record the exact failure and next action, and stop dependent work. Never claim
   completion, weaken a gate, relaunch an identical failing command or start a new review loop.
   An explicit owner request can authorize a new bounded scope.
6. When the source branch is receiving concurrent pushes, take one explicit integration snapshot
   and validate that fixed branch; do not chase a moving branch or overwrite concurrent work.
7. Check a remote workflow only while its run is queued/in progress and within its configured
   time limit. A completed failed/cancelled run is a result to diagnose, not a reason to poll forever.

For film work, `studio/WORKFLOW.md` still requires final technical checks and one separate artistic
critique. A new request for a film does not require regenerating the studio or rechecking every example.

## Deferred, not active work

- Optional Python/librosa verification when those packages are available.
- New film production, client asset restoration, new external engines and additional features
  only when the owner requests them.

## Required handoff update

When a requested scope changes or closes, update this file with DONE / BLOCKED / IN PROGRESS,
the exact verification result and a concrete next action only if one is still required.
Do not keep stale “run first next session” instructions after the check has completed.


## Verified web and text rasterization fixes — 2026-11-03
Installed local Chromium 131.0.6778.0 (npm @sparticuz/chromium 131.0.1), SwiftShader, and the repository-pinned PixiJS 8.22.0 / Three.js 0.186.1. Retrieved original font files. Web unit tests: 5 pass, 0 fail. Targeted original example comparison loop: pixi-study, shader-study and three-study all pass across separate sessions and forward/reverse seeks, with unchanged pixel thresholds and without per-frame settle workaround. Before the fix, three-study at 4s differed in 2246 channel values by up to 29; differences were confined to the DOM title (bbox 75,272–195,303). Removing persistent will-change:transform from textLine word spans fixes history-dependent text rasterization here. Browser audit after typography/touch fixes: no red lights and no readability/tap-target warnings; remaining three taste advisories concern intentional multi-line display type, scanner-unrecognized IntersectionObserver motion, and a 37% desktop hero media area. Full repository suite, real devices, newer Chromium and original CI host were not run; this is targeted evidence, not a universal determinism claim. No new paid service or API used.


## Content-first web cleanup — 2026-11-03
Removed automatic decorative patterns and effect quotas in the first-party web pipeline. Explicit author choices remain available; no new third-party assets. See `studio/web/ANTI_SLOP_AUDIT.md` for findings, changed behavior, screenshots reviewed and passing unit/browser checks. No universal aesthetic guarantee or full-repository test claim.


## Reference-led composition upgrade — 2026-11-03
The owner's supplied visual references now guide composition, imagery, type and mobile art direction (`studio/web/ART_DIRECTION.md`). Presets remain fallbacks: per-site theme tokens/fonts and hero/features/width composition controls are validated, contrast checked, and browser-tested. Preserve intentional gradients, shadows and depth when justified; the earlier cleanup only removes automatic decorative defaults. Controls alone do not certify artistic quality. Uses existing font assets; no new third-party imagery.
