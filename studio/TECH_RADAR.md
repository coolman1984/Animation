# TECH RADAR — dated technology notes (refresh with the `technology-scout` skill)

See the [research kit](../docs/studio/RESEARCH.md) for ten pinned upstreams and their pilot criteria. The design inventory and frame index are local utilities, while frame OCR needs local Tesseract.

This file is **dated market/technology knowledge**, kept apart from timeless craft (`CRAFT.md`) on purpose.
An entry is not an instruction to install anything. Decisions: **ADOPTED** (in `capabilities.json` with a study),
**PILOT** (next candidate when a film needs it), **LEARN** (take ideas only), **WATCH** (re-check later), **DEFER** (blocked by licence/hardware).
Sources: the engineering audit `../STUDIO_AUDIT_AND_TECHNOLOGY_REPORT_2026-10-03.md` (verified links inside) and the owner's research notes
(2026-10-03, marked *owner*). Re-verify versions at the official site before relying on them.

## Snapshot 2026-10-03
| Technology | What changed / why it matters | Decision | Source |
|---|---|---|---|
| FFmpeg 9.0.x | Universal media engine; 9.0.1 runs here, 9.0.2 reported 2026-09-18 | ADOPTED (core) | owner; local `ffmpeg -version` |
| Three.js 0.186.1 | Browser 3D, WebGL + WebGPU renderers | ADOPTED as EXPERIMENTAL (`examples/three-study`) | npm registry 2026-10-03 |
| PixiJS 8.22.0 | GPU 2D: tens of thousands of sprites | ADOPTED as EXPERIMENTAL (`examples/pixi-study`) | npm registry 2026-10-03 |
| WebGPU | Faster parallel work (particles, image FX). Headless capture here uses software WebGL (SwiftShader); hardware GPU is not benchmarked | WATCH: benchmark before promising speed | owner; audit §2.2 |
| WebCodecs + Mediabunny | Frame-level decode/encode in the browser; VideoEncoder support still uneven; Mediabunny is MPL-2.0 | PILOT only as a measured speed experiment; FFmpeg stays the backbone | owner; audit §8 |
| OpenColorIO 2.6.0 / OpenImageIO / OpenEXR | Managed color, EXR passes | Installed (`setup color`), PLANNED adapter for a Blender/3D route; browser films stay SDR Rec.709 | owner; audit §9.1 |
| Blender 5.2 LTS (5.2.2, 2026-09-15) | Photoreal 3D, simulation, Geometry Nodes | PILOT when a film needs true 3D/simulation; render as footage layer | audit §8 |
| DaVinci Resolve 21.1 | Finishing, color, human review | PILOT bridge after OTIO is exact (audit B05) | audit §8 |
| HyperFrames (Apache-2.0) | Agent-native HTML → video, seekable adapters for GSAP/Lottie/Three | LEARN: adapter ideas; `lib/engines.mjs` can run it as an external renderer | owner; audit §9.1 |
| Remotion | React video for data-driven batches; custom licence (company licence above 3 employees) | LEARN; only for batch templates | owner; audit §9.1 |
| Motion Canvas (MIT) | Explainer/diagram timelines | LEARN | audit §9.1 |
| Lottie / Rive runtimes (MIT) | Designer-made vector loops / state machines | LEARN; pilot an import when an owner asset exists | audit §9.1 |
| GSAP | Motion vocabulary; standard licence, not MIT | LEARN (ours: `lib/kinetics.js`) | audit §9.1 |
| OpenTimelineIO | Edit handoff to NLEs | ADOPTED as EXPERIMENTAL; semantics incomplete (B05) | audit B05 |
| whisper.cpp / faster-whisper | Local Arabic transcription alternatives | PILOT with an Arabic test pack | audit §9.2 |
| RIFE ncnn Vulkan | Frame interpolation without CUDA | PILOT for slow motion | audit §9.3 |
| depth-anything.cpp | CPU depth maps | PILOT for parallax from footage | audit §9.3 |
| SAM 3.1, MatAnyone 2, CoTracker, ProPainter | Segmentation/matting/tracking/cleanup | DEFER: CUDA and/or non-commercial licences | audit §9.3 |
| LTX-2, Wan2.2, HunyuanVideo, Veo 3.1, Runway | Generative video | DEFER: optional service adapter; never as product evidence | audit §9.4 |
| Industry trend | Hybrid production: AI directs, procedural systems build, GPU renders, specialist models isolate, automated QA checks. Generated flat clips are not editable films | Principle applied in PLATFORM.md | owner; audit §8 |

## Voice and speech (researched 2026-10-03)
| Technology | What it offers | Decision | Source |
|---|---|---|---|
| OpenAI gpt-4o-mini-tts | Current OpenAI TTS model; 11 built-in voices; `instructions` control accent, emotion, intonation, speed, whispering | Adapter written, unverified (needs key) | [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech) |
| ElevenLabs (multilingual v2 / Flash v2.5) | MSA + several Arabic regional variants incl. Egyptian; fast | Adapter written, unverified | [SILMA benchmark Aug 2026](https://silma.ai/blog/best-arabic-tts-models---aug-2026), [Munsit overview](https://munsit.com/blog/best-arabic-tts) |
| Azure AI Speech ar-EG neural (Salma, Shakir) | Native Egyptian neural voices with SSML prosody | Adapter written, unverified; first choice for Egyptian narration | Azure voice list (verify in the portal) |
| SILMA TTS v2, Munsit Faseeh, Lahajati | Arabic-specialist TTS with dialect depth (Egyptian among many) | PILOT: compare by listening against Azure/ElevenLabs before writing an adapter | [SILMA latency benchmark](https://silma.ai/blog/best-low-latency-arabic-text-to-speech-apis-for-developers-2026-benchmark), [Lahajati alternatives](https://munsit.com/blog/lahajati-alternatives-2026-arabic-tts-platforms) |
| Google Cloud TTS, Amazon Polly | Arabic = MSA only (no Egyptian per these reviews) | LEARN | [Munsit overview](https://munsit.com/blog/best-arabic-tts) |
| sherpa-onnx speaker diarization (pyannote seg 3.0 + 3D-Speaker/WeSpeaker embeddings) | Torch-free, CPU, Apache-2 runtime | ADOPTED (EXPERIMENTAL): `tools/live.py diarize` | [diarization research note](https://raw.githubusercontent.com/haberwooki/dia_live_captions/main/docs/diarization-research.md) |
| Whisper turbo via sherpa-onnx | Offline multilingual ASR | ADOPTED; mixed language handled per VAD phrase | existing studio tool |
| Windows OneCore voices (Microsoft Hoda ar-EG) | Free offline Egyptian Arabic draft voice | ADOPTED for drafts (needs PowerShell 7) | local machine |
| Demucs-class source separation | Speech/music/effects stems | PLANNED: needs PyTorch | audit §9.2 |
| Network note | This office network blocks raw.githubusercontent.com (HTTP 403 "URLBlocked"); GitHub releases, PyPI, Google storage work | `live.py models` falls back to the PyPI wheel for Silero VAD | observed 2026-10-03 |

## Next refresh
Check the official sites for the rows marked PILOT/WATCH. Add only what changed, with its date and source.
Promote to `capabilities.json` only after a passing study.

## ManimGX 0.1.1 — tested 2026-10-11
| Technology | What was measured | Decision | Source |
|---|---|---|---|
| ManimGX (`pip install manimgx`, Python ≥ 3.13; repo `academa-labs/manimgx`, docs manimgx.academa.ai): Rust + wgpu core with Manim CE's Python API, for agents | Installed in an isolated venv; a 5 s, 1080×1920, 30 fps scene (Axes + sine plot + moving dot) rendered in 13.6 s (≈ 11 fps) on CPU only (no GPU here, so wgpu ran in software); output 5.033 s / 151 frames (one frame over), 46 KB; clean anti-aliasing; `inspect` reports layout problems itself; default text font is a serif maths face. The claim «90× faster than ManimCE» (author's own post) was **not** checked: no ManimCE run, no GPU, no like-for-like scene in our pipeline. Sound and 3D not tried. | LEARN: a separate route for maths/chart/equation explainers only; adds nothing to the ad-film pipeline (HTML + Chromium + ffmpeg). Pilot only when a film needs it, with a GPU benchmark first. | tweet by @sinaatalay (owner screenshot); PyPI metadata; local test (scratch scene, not committed) |

## Openverse audio API — adopted 2026-10-16
| Technology | What was measured | Decision | Source |
|---|---|---|---|
| Openverse `api.openverse.org/v1/audio/` (WordPress/Openverse; Freesound, Jamendo, Wikimedia… indexed; anonymous, no key, rate-limited) | Live query 'whoosh' with `license_type=commercial`: 240 results, each with licence, licence URL, creator, attribution text, duration, mp3 URL; one CC0 file (69 KB) downloaded fine | ADOPTED: `studio.mjs sfx` (`lib/openverse.mjs`), mandatory first source for sound (CLAUDE.md). Licence filter is the API's own metadata: still check the source page for paid ads | [API docs](https://api.openverse.org/v1/); post by @ElliotPadfield (2026-10-15) |

## Any-model agent standards and LLM animation research — 2026-10-16
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| AGENTS.md (Linux Foundation / Agentic AI Foundation) | Read natively by Codex, Copilot, Cursor, Gemini CLI/Jules, Windsurf, Aider, Zed, Warp, goose, OpenCode, Junie, Devin…; Claude Code reads it only when no CLAUDE.md exists (fallback, Sept 2026) | INTEGRATED: `AGENTS.md` holds the shared rules; CLAUDE.md imports it | codex.danielvaughan.com 2026-04-07; infoworld / simonwillison 2026-09-18 (secondary sources) |
| Agent Skills (`SKILL.md`, name + description, progressive disclosure) | Open standard (Dec 2025), adopted by ~30 tools; Codex reads repo skills from `.agents/skills/` | INTEGRATED: `.agents/skills/` mirror of `.claude/skills/` (`studio.mjs agents --sync`) | agentskills.io (via secondary sources), developers.openai.com/codex/skills |
| Model Context Protocol (stdio, newline-delimited JSON-RPC; image content in tool results) | One tool surface for every MCP client | INTEGRATED: `mcp/server.mjs` (12 tools, zero dependencies) + client configs | modelcontextprotocol.io spec 2025-06-18 / 2025-11-25 (secondary summaries; the site was not reachable here) |
| HeyGen HyperFrames (Apache-2.0, HTML → MP4 for agents) | Agent-friendly traits: declarative timing, seekable deterministic renderer, lint/snapshot/keyframes commands, block catalogue, a router skill | LEARN: we had determinism and timing; added the catalogue, fix hints and stills-as-image | github.com/heygen-com/hyperframes |
| Remotion agent skills | Rule files teach agents frame-driven React video | LEARN only (React stack; our route is the composer) | remotion-dev/skills (secondary sources) |
| OmniManim (arXiv 2605.15585), PhysicsSolutionAgent (2601.13453), SGA (2607.18116), TheoremExplainAgent | LLM-made animation fails mostly on layout, visible only after rendering; structured render diagnostics, a symbolic scene graph and local repair fix it; VLM frame review helps | ADAPTED: `lib/scenegraph.mjs` (scene graph + character map), named-scene fixes, critic | arXiv abstracts (papers.cool, alphaxiv) |

## Owner-shared agent film skills — 2026-10-16
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| huashu-art-motion (MIT, alchaincyf; 36 art styles, 9 explainer grammars) | `film_gate.py` judges the export itself and calibrates thresholds on its author's verdicts (13 films): fast-motion frame ratio inside shots (red < 0.035), mid-film empty frames by edge density (fact, red), blue-purple share (that author's taste); `storyboard_lint.py` checks the shot table before code (a thing, an action, ≤ 8 characters of copy, 2–6 s shots, no text-card first/last shot, no three pushes in a row) | ADAPTED: `lib/tastegate.mjs` (ffmpeg only, calibrated on OUR owner via `taste/verdicts.json`; the blue-purple rule is not ours) and `lib/storyboard.mjs` | github.com/alchaincyf/huashu-art-motion (cloned and read locally) |
| Lemo-Opuscar (MIT, LemoLab; 51 film styles, narration + sample-library music) | `DIRECTOR.md`: three candidate structures, a benchmark (learn / don't learn), cue map and sound-design table before animating, two real silences, ≥ 4 camera moves, "not the demo again" (4 of 6 differ), readcheck (letters ÷ 15 + 1.5 s), ASR check of every voiced line; `STYLE.md` cards (essence/not, materials, colour logic, type, motion, camera grammar table, native moves, pitfalls); author says styles are tuned for one model | ADAPTED (2026-10-16): `styles/` cards in the same format, from our own films; DIRECTOR rules in the critic (three structures, benchmark, camera variety, breath before the peak, read hold, not the demo) | github.com/lemomo-ai/lemo-opuscar (cloned and read locally) |
| HyperFrames Studio: "Reference Any Video", brand kits from a site URL | Brand tokens (colours, fonts, logo) scanned from the client's live site once | LEARN: our reference lab covers reference films; site-to-brand needs network access to client sites | @HyperFrames_ post (owner screenshot); hyperframes.heygen.com (not reachable here) |

## Web building for agents — 2026-10-16
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| CSS scroll-driven animations (`animation-timeline: view()`/`scroll()`) | Chrome/Edge since 115, Safari 26; Firefox support is reported inconsistently | INTEGRATED with `@supports` + IntersectionObserver fallback (`web/motion`) | buildmvpfast.com, blog.codercops.com (2026, secondary) |
| Scroll/3D site prompt libraries (scrolltide.co, owner post) | Value = not starting from a blank page: a catalogue of animated sections | ADAPTED as our own section vocabulary + styles (site not reachable here) | owner screenshot |
| "Be ambitious" agent prompt (Felix Rieseberg, via Dan McAteer) | Ask what a top professional would do, from which raw material, with which methods, before acting | INTEGRATED as the `ambition` block of every site plan | owner screenshot (original not found online) |

## Named-move libraries from owner posts — 2026-10-18
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| Motion Prompt (MIT, showheyohtaki/motion-prompt @ 770eefb) | 120 numbered moves (motion graphics, camera & cuts, UI parts, web effects, photo looks), each a pure Canvas function of time with a measured spec and a prompt; same render-at-t contract as our films | INTEGRATED: vendored `library/motion-prompt/` + Arabic names, `studio.mjs moves`, MCP `moves_*`, `lib/mpcard.js`; all 120 cells drawn in Chromium | owner X post; repo README/FORMAT.md |
| Cinetic v1.1 (MIT, Leonxlnx/cinetic @ ecfa660) | Agent skill for launch films: 273 techniques with 60 fps timing, weighted random draw (`pick.py`), craft/timing/sound chapters; engines Remotion/HyperFrames; sound rendered in code with earshot | ADAPTED: techniques + draw ported to `lib/movelib.mjs` (Node, no Python), 7 chapters vendored as reading; its Remotion/HyperFrames starters and earshot NOT installed (our engine and `lib/sfx.mjs` cover them); its taste bans stay its own (house method wins) | owner X post; repo SKILL.md, scripts/pick.py |

## Owner-recommended web design skills — 2026-10-19
Read as web pages only (README + skill text); nothing was cloned, installed or run (the session blocks third-party code, and the house rule is learn → adapt → integrate).
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| taste-skill v2 (Leonxlnx, MIT, ~99k★) | Rules from 247 award sites: a subject-derived "idea" sentence with a competitor test; banned patterns (eyebrows/pill badges, mono outside code, gradients, resting shadows/glows, glass, icon-topped card rows, tiny tracked caps, >2 typefaces, headlines > 2 lines); widths 1440/768/390; ≥ 8 moving elements; hero media ≥ 40 % of the first screen; blank stretch ≤ ½ screen; look-and-fix the top three problems | ADAPTED: measured taste lights in `web/lib/check.mjs` (yellow only) + the idea/competitor test in skill `web-director` | github.com/Leonxlnx/taste-skill (README, skills/taste-skill/SKILL.md) |
| Impeccable (Paul Bakaus, Apache-2.0, ~83k★) | 24 design commands (audit, polish, typeset, colorize…) and 61 detector rules for AI-looking UI: overused fonts, grey text on colour, pure black/grey (always tint), cards in cards, bounce/elastic easing, purple gradients, glows, line length, cramped padding | ADAPTED: tinted neutrals, grey-on-colour, bounce easing and line length are measured in the web check; the polish pass is a step in `web-director`. Not installed: its engine is a downloaded binary and new designs call a roll API at impeccable.style (telemetry) | github.com/pbakaus/impeccable (README) |
| UI UX Pro Max (nextlevelbuilder, MIT, ~137k★) | Searchable data: 79 styles, 192 palettes by product type, 74 font pairings, 119 UX rules, 192 industry rules with anti-patterns; Python standard library, no network | LEARN: use as a reference when choosing a direction for an unfamiliar industry; our styles stay vendored and Arabic-ready. Not vendored (large dataset, Latin-font catalogue, a premium tier upstream) | github.com/nextlevelbuilder/ui-ux-pro-max-skill (README) |
**Owner orders, same day:** every site or web animation runs one workflow (`web/WEB.md` "One workflow"): taste-skill owns stage A (direction), UI UX Pro Max stage B (design system), Impeccable stage D (critique/polish); run directly when installed in the host (`/plugin marketplace add <owner>/<repo>`), otherwise through the studio adaptation; the report says which.

| Animation tech (owner brief 2026-10-19) | What it is for | Decision | Source |
|---|---|---|---|
| Motion (motion.dev) | React/Vue component motion, gestures, layout transitions | LEARN: use only inside an existing component app | owner brief 2026-10-19 |
| GSAP + ScrollTrigger | Cinematic timelines, pinned scroll scenes; free under GSAP's standard licence | PILOT: add per site when the storyboard needs pinned/synchronised scroll scenes; our CSS scroll timelines cover simple reveals | owner brief 2026-10-19 |

## Ten repos from the owner's post — 2026-10-24
Owner order: "add these repos with everything we can learn and every tool we can take". All ten were cloned read-only at the commits below
and read before anything was copied; what fits is vendored whole with its licence (`toolkit/README.md`, `toolkit/toolkit.json`).
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| Impeccable 4.7.1 (Apache-2.0, ~85k★) @ 9368675 | Mode-first design (persuade / operate / read / experience), 24 command playbooks, a craft floor (contrast, depth, spacing, type measure, one authored motion moment, themed browser surfaces) and refusals (eyebrows are a ban; card grids, hero-metric template, gradient text, glass, coloured side borders, emoji icons); engine is a Rust binary that downloads itself | INTEGRATED: skill `impeccable` over `toolkit/impeccable/` (launcher removed; no-launcher path); web stage D | github.com/pbakaus/impeccable |
| UI UX Pro Max 2.15 (MIT, ~139k★) @ d14efff | Offline design-system generator (Python stdlib): pattern, style, 16 colour roles with checked on-colours, type pair, effects, anti-patterns, checklist; domain search over 79 styles / 192 palettes / 74 pairings / 119 UX rules / GSAP presets | INTEGRATED: skill `ui-ux-pro-max`, `studio.mjs web system`; web stage B (was LEARN 2026-10-19) | github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| MCP for Blender (MIT, ~32k★) @ febcd90; server mcp-for-blender 2.2.4 | Blender add-on as a socket server + MCP tools (scene, objects, materials, Python, viewport shots, Poly Haven/Sketchfab); anonymous telemetry unless `DISABLE_TELEMETRY=true` | PILOT on the owner's PC: add-on vendored, pinned server, skill `blender-mcp`; not in `.mcp.json` | github.com/ahujasid/blender-mcp |
| img2threejs 2.0 (Apache-2.0, ~19k★) @ 954cd58 | Photo → procedural Three.js by a staged sculpt contract (validate, quality contract, spec, 7 build passes, review, rig) with resumable state and a vision correction loop; Python stdlib | INTEGRATED: skill `img2threejs` over `toolkit/img2threejs/`; entry points answer here; no model built yet | github.com/img2threejs/img2threejs |
| video-shotcraft (Apache-2.0, ~13k★) @ 43bd349 | 124 shot cards (150 shots) with tuned parameters and pitfalls; aesthetic rules as rejection case law (slower first cuts, acceleration not speed, ≤ 3 whole-frame beat hits, ≤ 2 light sweeps, fly-ins land in slots, readable text ≥ 5 % frame height, 3D text via CSS zoom) | INTEGRATED: cards in `moves search --library=shotcraft` with our English one-liners; skill `video-shotcraft`; rules in CRAFT/TECHNIQUES. Remotion template and demos not copied | github.com/Vincentwei1021/video-shotcraft |
| HyperFrames (Apache-2.0, ~70k★) @ 8a84bed; CLI 0.8.191 | Render contract (seek a paused timeline), `check`/`snapshot`/`timeline` loop, ~450 registry blocks, Figma → video, Remotion porting; telemetry off with `DO_NOT_TRACK` | ADAPTED: five skills vendored, skill `hyperframes`; external-engine route already in `lib/engines.mjs`. CLI install was refused in this cloud session — first run on the owner's PC | github.com/heygen-com/hyperframes |
| Penpot (MPL-2.0, ~62k★) @ 74add05 | Official MCP server talks to a Penpot plugin over WebSocket; the model runs Plugin-API code in the open file; remote server for hosted designs | PILOT: skill `penpot-mcp` + setup (needs the owner's account); nothing copied | github.com/penpot/penpot (mcp/README.md) |
| Remotion agent skills @ 6c67adc | Rule files per job; the Arabic text rule (bidi base direction, joinable per-letter units with ZWJ) | LEARN only: no licence file, so no copy; Arabic rule rewritten in TECHNIQUES.md. Remotion stays LEARN (company licence) | github.com/remotion-dev/skills |
| Lemo-Opuscar (MIT) @ 3961ddb | Now 59 style cards (was 51 on 2026-10-16) | INTEGRATED: cards vendored to `library/lemo-styles/`, `styles --library=lemo`, MCP `style_list {library:"lemo"}` | github.com/lemomo-ai/lemo-opuscar |
| diagram-design 2.6 (MIT, ~60k★) @ 0b9b10c | 45 diagram types as one HTML+SVG file, editorial tokens, light/dark/full/animated, import from Mermaid/draw.io/Excalidraw, `self_check.py` | INTEGRATED: skill `diagram-design` over `toolkit/diagram-design/`; self-check passes on its examples here | github.com/cathrynlavery/diagram-design |

## Open-source motion, physics, covers, captions — 2026-10-24
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| greensock/gsap-skills @ aed9cfd | Eight official GSAP skills (core, timeline, ScrollTrigger, plugins, utils, React, frameworks, performance) | INTEGRATE: `toolkit/gsap-skills/`, skill `gsap-skills`, web stage C. The GSAP library is not copied. | github.com/greensock/gsap-skills; LICENSE in the clone |
| GSAP library | Standard no-charge licence, not MIT. Commercial sites are included; a visual builder that competes with Webflow is not. | LEARN: add per site, pin the version, credit GreenSock, check gsap.com/standard-license for that client | gsap.com/standard-license |
| dylantarre/animation-principles @ 8359713 | Disney's 12 principles, one skill each | INTEGRATE: `toolkit/animation-principles/`. Six become critic rules with evidence and a fix; six stay a checklist. | github.com/dylantarre/animation-principles |
| pmndrs/react-three-rapier @ ae5c3fe | Fixed timestep, previous-state interpolation, auto colliders, sleeping | ADAPT: those patterns in `lib/physics.mjs`. The React wrapper is not copied. | github.com/pmndrs/react-three-rapier |
| @dimforge/rapier3d-compat 0.21.0 | WASM rigid-body engine; the compat build inlines the WASM | INTEGRATE: `setup physics` into git-ignored `vendor/`. Films bake once and sample any frame time. | npm package.json, licence Apache-2.0 |
| three.js 0.186.1 | Already the gpu pin. A tree-shaken file (renderer, standard material, two lights, three geometries) is small enough for a static explainer. | INTEGRATE: `web/explainers/anatomy` (original coffee grinder; Three.js is the only runtime dependency) | npm `three@0.186.1`, MIT; `engine/three/LICENSE` |
| vercel/satori @ 074f0b3, npm satori 0.63.2, and @resvg/resvg-js 2.6.2 | SVG from an element tree, then PNG. Arabic shaping held on the looked-at card. | INTEGRATE: `setup covers`, unmodified. MPL-2.0 file-level copyleft is not triggered. | npm package.json (both MPL-2.0); clone read only |
| motion-canvas/motion-canvas @ 7b91435; npm packages 3.17.2 | Editor renderer. No package has a `bin`. Plugins are CommonJS. | INTEGRATE as an isolated optional engine (`engines/motion-canvas`). Keep the npm pin. Upstream `packages/ffmpeg` at that commit is GPLv3 (version string still 3.17.2); the installed npm LICENSE files are MIT. GPLv3 would make the encoder unusable for client work without review. | installed package.json and LICENSE; clone `packages/ffmpeg/package.json` |
| whisper.cpp, faster-whisper, sherpa-onnx | Local speech. Music-only audio with VAD off was transcribed as "Thanks for watching!". | ADAPT: `lib/whisper.mjs` calls them in that order and does not download models. faster-whisper decodes the WAV itself and leaves Silero VAD on. whisper.cpp and sherpa-onnx were not run in this pass. Licences: whisper.cpp MIT, faster-whisper MIT, sherpa-onnx Apache-2.0, OpenAI Whisper weights MIT. | ggml-org/whisper.cpp; SYSTRAN/faster-whisper 1.2.1 in a local venv; existing `tools/live.py` |
| Motion lab | A curve, a frame ruler, and the export commands this repo actually runs | original work, no third-party code (`web/lab`) | this studio |

## Owner posts: Elaya's design skills and 15 design resources — 2026-10-25
Owner order: "learn and take what is useful for us". The skills repo was cloned read-only and read whole before copying; the 15 sites
could not be opened from this cloud session (DNS blocked), so their rows rest on the post and secondary sources — re-check on the owner's PC.
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| design-to-motion (elayadesign/ai-design-skills @ 38bbe57, MIT) | Static design → pixel-exact HTML → empty-state load → one "story" per visual on a seamless loop; choreography and easing tables; seam / empty-beat / rest / overflow checks; deterministic fake-clock capture; MP4 + GIF exports | INTEGRATED: vendored `toolkit/design-to-motion/`, skill `design-to-motion`, capability EXPERIMENTAL; built in our engine at 30 fps unless the owner asks for 60 | github.com/elayadesign/ai-design-skills; owner X post (@elayadesigns, 2026-10-24) |
| landing-page-design (same repo, MIT) | One offer / one audience / one action; intake batch; above-the-fold order; layout types A–D; conversion copy; states; ship list; tagline word reveal. Visual half is Latin-only and clashes with our bans (gradient text, glass nav) and honesty (invented "organic" numbers) | INTEGRATED for strategy + ship list (skill `landing-page-design`, web stages A/C/D); its visual system LEARN only, house + Impeccable win | same |
| redesign-existing-projects (elayadesign/redesign-skill) | Companion for improving an existing site | WATCH: not read yet; our `web audit` before/after flow covers the job | upstream README link |
| 60fps.design | 550+ app/web UI animation videos by interaction tag, glossary; a paid MCP that returns motion breakdowns | LEARN: reference for UI micro-motion; content is inspiration-only, never copied; MCP WATCH (paid, $29/month per a listing) | abduzeedo.com/60fps-curated-library-ui-animation-design; mcpservers.org/servers/60fps-design-mcp |
| motionin.design | Interactive web sections (per the post) | LEARN: stage C reference | owner post only |
| reelfolio.io | Tool for animated project showreels (per the post) | WATCH: compare with our showreel route before use | owner post only |
| land-book.com, landdding.com, inspora.design, wonderlist.design, footer.design, cta.gallery, on.design | Landing-page, section, footer, CTA and design-community galleries | LEARN: stage A reference studies (DESIGN.md §A "references studied"); never copy layouts or artwork | owner post |
| v0.app/templates | Vercel's ready-made app templates (React/Next) | LEARN: only for a client already on React/Next; licence per template | owner post |
| iconly.design, fontinlogo.com | App-icon inspiration; fonts behind famous logos | LEARN: icon/typeface research; Arabic faces still come from §B | owner post |
| backgrounds.supply, grainient.supply | Background and grain/gradient packs | WATCH: read each licence before any asset enters a film (ASSETS.md); gradients are banned by default on our sites | owner post |

## Poster-grid music videos — 2026-10-25
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| Poster-grid prompts (Kōda, three variants made with Claude Opus) | 1:1 music video at the track's length; footage kept as one picture across near-square cells; centre ~6 cells in sync with distinct treatments; outer cells vary (dense layers / spreading "infection" waves / time echoes, repeats, reversals, freezes) | LEARN: recipe in TECHNIQUES.md "Poster-grid music video"; no dependency (cells = clip-paths over one footage layer in our engine) | owner X post screenshot (2026-10-25; original prompts, not reachable here) |

## Text-to-short skills — 2026-10-25
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| Shorts Animator (Tobi, @tobiadonadon_, free skill for Claude Code & Codex, sent by DM on request) | Verse/quote/story + a look in words → every scene written as code and painted like hand animation, local or own voice, word-timed captions, music composed per short, vertical/square/wide, "40 s in under a minute" (claim) | ADAPTED as our own: `studio-engine/story.mjs` + elements `painted`/`caption` (no copy; the skill itself was not obtained) | owner X screenshots (2026-10-25) |
| Azure AI Speech neural TTS (ar-EG Salma / Shakir) | Native Egyptian neural voices; official pricing page lists 0.5 M characters free per month (F0); paid rate not readable here (third parties say $15–24 per 1 M) | RECOMMENDED to the owner for Egyptian narration; adapter in `lib/voice.mjs` stays unverified until his key is set | azure.microsoft.com pricing/speech-services; json2video.com voice list |
| ElevenLabs (Arabic, incl. Egyptian-labelled voices) | More expressive, 10 k characters free per month, paid plans | PILOT after a listening test against Azure | elevenlabs.io/blog/best-arabic-text-to-speech |

## Shorts Animator studied (owner's private copy, no licence) — 2026-10-27
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| Shorts Animator (read only; no licence, so no code copied and nothing run; its CLAUDE.md/AGENTS.md tell agents to run its installer on "hi") | Flat Canvas drawing → one WebGL paint pass (stroke cells / watercolour wash), drawings on twos at 24 fps, Kokoro TTS (no Arabic), synth music moods with sidechain ducking, ≤ 5-word caption chunks timed by characters, shots cut on chunks, camera moves; speed from 12 drawings/s, GPU, canvas capture, one encode | LEARN → our own: `lib/storykit.js`, `lib/brush.js` (published Kuwahara method), shots/moves/chunks/recording/plan in `story.mjs`, `fast.mjs` | coolman1984/shorts-animator @ 6afaf25 (private) |


## Claude Fable 5.2 HTML studies (miaai-lab) — 2026-11-10
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| 76 single-file HTML studies generated from long written briefs (no licence) | The site level the owner wants: one concept the interface proves, one material + geometry, a signature interaction on a real model, drawn SVG/Canvas worlds, exact palettes, type by role, specific copy, motion in numbers, full a11y/reduced-motion floor, zero dependencies | ADOPTED as the web taste baseline (`web/FOUNDATION.md`, world brief template); study only, nothing copied | miaai-lab.github.io/Claude-Fable-5.2-HTML-Files (studied 2026-11-10) |

## Emil Kowalski's skills — 2026-11-10
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| yt-dlp 2026.11.23 (Unlicense) | Downloads public videos from YouTube and ~1,800 sites with metadata (licence, channel, duration) | INTEGRATED for study fetch: `setup youtube`, `node studio.mjs fetch` (lib/ytfetch.mjs); the cloud network blocks YouTube | pypi.org/project/yt-dlp |
| YouTube Data API v3 | videos.insert (resumable), thumbnails.set, captions.insert; OAuth installed-app + PKCE; ~1,600 quota units per upload of 10,000/day default | INTEGRATED: lib/ytupload.mjs, private by default | developers.google.com/youtube/v3 |
| emilkowalski/skills (MIT, 18 skills, ~55k stars per the owner) | Animation decision order (frequency → purpose → easing → duration), strong custom curves, UI ≤ 300 ms, origin-aware popovers, press feedback, interruptible transitions, choreography, 1:1 gestures with momentum, composite-only performance, phone-native web fixes, worst-case data testing | INTEGRATED: vendored @ 715c180 in `toolkit/emil-skills/`, wrapper skill `emil-skills` for web stages C/D | github.com/emilkowalski/skills |

## claude-animated-shorts (mromidev) — 2026-12-04
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| mromidev/claude-animated-shorts (MIT, ~6.2k stars) | 3D-cartoon story shorts: 67 s script formula (one-sentence hook, escalation, snap, deadpan double line, physics-by-analogy, callback), measured style numbers (ink lines, lens blur, camera glides, shadow colours), full three.js + Remotion source and synthesized audio | INTEGRATED: vendored @ e3b817b in `toolkit/claude-animated-shorts/` with wrapper skill. The 38 reference frames and 20 sheets are NOT copied (another channel's frames, study only). Remotion needs a company licence above 3 people, so use the numbers and code in our engine first. Not used in a film yet | owner's YouTube link (video OtbLL6OBNE4, description) |

## Owner's code-driven studio guide: voices, lip-sync, thumbnails — 2026-12-05
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| Kokoro-82M (hexgrad) via sherpa-onnx | 82M-parameter TTS, Apache-2.0 weights; 53 voices in the v1.0 model, English US/UK strongest, no Arabic; int8 ONNX ~130 MB runs on CPU | ADOPTED (EXPERIMENTAL): provider `kokoro`, `setup kokoro`, 4 voices registered. Verified on Linux (two lines in one batch) | huggingface.co/hexgrad/Kokoro-82M (licence apache-2.0), k2-fsa sherpa-onnx Kokoro model page |
| Rhubarb Lip Sync 1.14.0 | Mouth cues (Preston Blair A–H + X) from audio; PocketSphinx for English, phonetic recognizer for any language; MIT with BSD/MIT/Boost deps; output belongs to the user | ADOPTED (EXPERIMENTAL): `setup lipsync`, `lipsync`, `voice script --lipsync`, `lib/mouth.js` | github.com/DanielSWolf/rhubarb-lip-sync (LICENSE.md read 2026-12-05) |
| Qwen3-TTS, Chatterbox, NVIDIA Magpie, Orpheus 3B | Commercially usable per the guide; voice cloning, Arabic (Chatterbox, Magpie), emotion tags | WATCH: heavier (PyTorch/GPU). Add an adapter only after a listening comparison on Egyptian Arabic; Orpheus inherits Llama 3.2 terms | owner's guide §3 |
| XTTS-v2, F5-TTS, VibeVoice, Fish Audio S2 Pro | Non-commercial / research licences | NEVER for monetised work | owner's guide §3 |
| Real-ESRGAN 4K upscale of finished videos | 1080p render → 4K on the GPU | DEFERRED for video by the owner (2026-12-05); stills already have `lib/upscale.mjs` (see below) | owner's guide §6 |

## SageCut (levantolabs) — 2026-10-27
| Technology | What was learned | Decision | Source |
|---|---|---|---|
| SageCut (Claude Code plugin; a "Sage" decision model answers yes/no per frame, Opus critics open only selected frames) | Cheap code checks on every frame + a selector cut critic frame views ~4× in their example ($1.21 → $0.30 for 12 frames) | ADAPT: rebuilt as `lib/triage.mjs` with code measurements + a 2.4 MB text detector instead of their hosted decision model; plugin not installed | owner's screenshot of the @shannholmberg post; github.com/levantolabs/sagecut-release (not opened) |

## Gap review against the whole repo — 2026-11-06
Owner request: "review the project and find well-known GitHub tools that close our gaps". Method: `studio.mjs caps`, this radar,
`docs/studio/RESEARCH.md` and the vision brief were read first; tools the studio already has or already lists (rembg, PySceneDetect,
PaddleOCR, Tesseract, MediaPipe, yt-dlp, axe-core, Pixelmatch, glTF Transform, Lottie, RIFE, Depth Anything, Blender MCP, Godot) are not repeated.
Stars, licence and last push come from the GitHub search API on 2026-11-06; nothing was cloned, installed or run.
| Gap today | Technology | What it adds | Decision | Source |
|---|---|---|---|---|
| Industrial vision: true cutaways with closed cut faces (clipping planes leave hollow shells) | three-bvh-csg (gkjohnson, MIT, ~1k★, pushed 2026-09-27) | Fast boolean cuts on Three.js meshes, so a cutaway shows solid capped walls | PILOT: first industrial scene, inside the `gpu` profile next to the Three.js pin | github.com/gkjohnson/three-bvh-csg |
| Industrial vision: ghosted / X-ray interiors, outlines, ambient occlusion, cinematic finish of 3D shots | pmndrs/postprocessing (Zlib, ~3k★, pushed 2026-11-01) | Merged effect passes (outline, SSAO, depth of field, bloom, tone mapping) for Three.js | PILOT with the CSG study; check every pass is deterministic under seeked capture | github.com/pmndrs/postprocessing |
| Exact mechanical parts (gears, pump housings, bolts) instead of hand-sculpted meshes | build123d (gumyr, Apache-2.0, ~3.6k★, pushed 2026-11-05); CadQuery (Apache-2.0, ~6.1k★) as the older alternative | Parametric CAD in Python on OpenCascade; exports STEP, STL and glTF that Three.js/Blender read | PILOT build123d for the first industrial scene; wheel size and Windows install are measured before adoption | github.com/gumyr/build123d |
| Real places / objects from a phone scan | Spark (sparkjsdev, MIT, ~3.9k★, pushed 2026-10-20); GaussianSplats3D (MIT, ~2.9k★, last push 2025-10) | Gaussian-splat rendering inside Three.js | WATCH: needs a real capture from the owner; the capture app's licence decides use | github.com/sparkjsdev/spark |
| Web: no industry-standard score (we measure load ms and bytes only) | Lighthouse (GoogleChrome, Apache-2.0, ~31k★) | Performance, accessibility, SEO and best-practice scores clients already know | PILOT as an optional `web audit` step that reuses our Chromium; never part of `npm test` | github.com/GoogleChrome/lighthouse |
| Web: no responsive images (no srcset/AVIF/WebP in `web/lib`) | sharp (lovell, Apache-2.0, ~33k★) | Resize and encode AVIF/WebP sets at build time | PILOT in `web build` behind a profile; prebuilt binaries, no compiler | github.com/lovell/sharp |
| Web: whole Arabic font files shipped | fontTools (MIT, ~5.3k★) `pyftsubset` | Subset to the glyphs a page uses, WOFF2 output | ADAPT: one build step; keep the font licence file with every subset | github.com/fonttools/fonttools |
| Low-resolution client photos (LESSONS.md: photos ~960 px wide) | Real-ESRGAN (xinntao, BSD-3-Clause, ~37k★, last push 2024-08) via its ncnn-Vulkan build | 2–4× upscaling without CUDA | PILOT for stills only; never for faces of real people or evidence images, always labelled as upscaled in the LEDGER | github.com/xinntao/Real-ESRGAN |
| Speech/music/effects stems (capability `source-separation` PLANNED; Demucs repo archived) | python-audio-separator (nomadkaraoke, MIT, ~1.5k★, pushed 2026-10-29) | One CLI over Demucs/MDX/Roformer models | PILOT when a live-action film needs stems; each model's weight licence is checked separately | github.com/nomadkaraoke/python-audio-separator |
| No offline Arabic narration better than draft voices | Chatterbox multilingual (resemble-ai, MIT, ~27.6k★) | 23 languages including Arabic, zero-shot voice cloning, built-in Perth watermark | WATCH: README now says archive, no support; Egyptian dialect not shown; cloning only under the consent registry. Azure ar-EG stays first choice | github.com/resemble-ai/chatterbox |
| Original music beyond synths and Openverse | ACE-Step 1.5 (MIT, ~14k★, pushed 2026-10-11) | Open music generation | DEFER: needs a GPU the owner PC lacks; training-data provenance unclear for ads | github.com/ace-step/ACE-Step-1.5 |
| Visual keyframe editing for a non-technical owner | Theatre.js (Apache-2.0 core, ~12.9k★, last push 2024-08) | Timeline editor for web animation | LEARN only: no activity since 2024 | github.com/theatre-js/theatre |
| Generative images/video pipelines | ComfyUI (GPL-3.0) | Node graphs for diffusion models | DEFER: GPU, and generated pixels are never product evidence (unchanged from 2026-10-03) | github.com/comfyanonymous/ComfyUI |
Gaps that no tool closes: real-phone testing (needs the owner's devices), the owner's taste verdict, and a GPU on the owner's PC.

## Gap tools integrated, and ideas from the rest — 2026-11-06
Owner order (same day): "bring the tools for the top three gaps, take the ideas of the rest, and write our own code where a tool is too
heavy or awkward here". Pinned and run in the cloud session unless marked.
| Technology | What we did | Decision | Source |
|---|---|---|---|
| three-bvh-csg 0.0.18 + three-mesh-bvh 0.9.18 (MIT) | Capped cutaways in `lib/xray.js`; `examples/industrial-study` identical across two runs | INTEGRATED (gpu profile, EXPERIMENTAL `industrial-3d`) | npm registry 2026-11-06 |
| postprocessing 6.39.6 (Zlib) | Outline + ACES + vignette in one EffectComposer, `composer.render(0)` | INTEGRATED (gpu profile) | npm registry 2026-11-06 |
| build123d (Apache-2.0) | Too heavy for every PC (OpenCascade wheel). Its idea — parts as pure functions of engineering parameters — rebuilt as `lib/mechparts.js` (involute gears, mesh phase, bolt circle, pump body, flange, tube, explodeAt) | ADAPTED; build123d kept as PLANNED profile `cad` for client STEP files | github.com/gumyr/build123d |
| Lighthouse 13.6.0 (Apache-2.0) | Our own estimate `web/lib/vitals.mjs` (Lighthouse throttling, curves, weights; no Speed Index) + optional real run (`web speed --lighthouse`). Fixture: estimate 100, Lighthouse 100 | ADAPTED + optional INTEGRATE (profile `webperf`) | npm registry; lighthouse cli |
| sharp (Apache-2.0) | Native addon not needed: FFmpeg already encodes WebP/AVIF. `web/lib/optimize.mjs` builds the srcset/picture markup | ADAPTED (idea only) | github.com/lovell/sharp |
| fontTools (MIT) | `tools/font_subset.py` (all layout features, WOFF2, OFL rename); Plex Arabic 230 → 19 KB, shaping checked | INTEGRATED (profile `webperf`) | github.com/fonttools/fonttools |
| Real-ESRGAN ncnn-Vulkan (BSD-3) | `lib/upscale.mjs` uses it when present; classic Lanczos route otherwise. AI route not run here (release download blocked) | INTEGRATED as optional, manual profile `upscale` | github.com/xinntao/Real-ESRGAN |
| python-audio-separator 0.48.0 (MIT) | `lib/stems.mjs` uses it when present; classic mid/side route otherwise. AI route not run here (PyTorch not installed) | INTEGRATED as optional profile `stems` | PyPI 2026-11-06 |
| Spark / Gaussian splats (MIT) | Idea: a splat cloud is one Object3D re-sorted by depth each frame. Spark sorts in a worker, so a seeked capture must wait for the sort of *that* camera before the screenshot, or frames depend on timing | LEARN: adopt only with a synchronous sort gate and a real capture | github.com/sparkjsdev/spark |
| Chatterbox multilingual (MIT) | Ideas: two direction knobs (emotion intensity "exaggeration", pacing "cfg weight") map well onto our performance map; every generated file carries a watermark — our equivalent is the AI-voice disclosure line in CREDITS and the LEDGER | LEARN (archive, no Egyptian proof) | github.com/resemble-ai/chatterbox |
| ACE-Step 1.5 (MIT) | Ideas: songs authored as section tags ([intro] [verse] [chorus]) plus style tags and an exact duration; "repaint" regenerates one section and keeps the rest. Our cue sheets can name sections the same way and re-score one section without touching the others | LEARN; generation DEFER (GPU) | github.com/ace-step/ACE-Step-1.5 |
| Theatre.js (Apache-2.0 core) | Idea: keyframes live in a JSON state per object/property and the editor only scrubs it; our `track(keys, t)` already takes such keys, so a future Motion Lab export can write them | LEARN | github.com/theatre-js/theatre |
| ComfyUI (GPL-3.0) | Idea: each graph node is cached by the hash of its inputs and only changed nodes re-run; our build already resumes finished slices — per-scene hashing would be the next step | LEARN | github.com/comfyanonymous/ComfyUI |
## Emil Kowalski's skills (emilkowalski/skills, MIT) — adopted 2026-11-05
Owner sent the /choreograph post: "learn this well". Cloned @ c8a7962, read, checked (text and links only: no installers, network calls
or telemetry). **ADOPTED** as toolkit package `emil-skills` (13 web/motion skills + two cheatsheets; wrapper skill `emil-skills`).
Left upstream: write-swift, animate-expo, ask-sonner, pick-ui-library (native apps and his React libraries). First use: the six gallery
examples were re-choreographed by it (scroll reveals removed, one role-based hero entrance each; `web/gallery/LESSONS.md` §Motion).

## Skill Leap AI — "You won't believe the websites Claude can build now" (YouTube 6m9Wihe9sJ8) — studied 2026-11-06
Transcript + description only (owner's report). Method: 75 sites from one detailed prompt each, 11 business collections, live preview at
three sizes, a form that fills the prompt, follow-up prompts, a `photos` folder, Claude Code over chat (it reviews its own work), effort set
high, artifact link for a quick share, Netlify drag-and-drop + own domain. **Decision: LEARN** — the method is rebuilt on our stages
(`web/prompts/`, `web edit`, `web reel`, `PUBLISH.md`). Its prompt library sits behind a sponsor form (HubSpot link) and was not opened;
its "six steps" are not described, so nothing of its text is copied. Netlify/Unsplash: owner/client accounts only.
