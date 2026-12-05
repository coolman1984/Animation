# Animation repo — instructions for every AI agent

## HARD RULE — Hallmark first (owner order, 2026-11-09)
**Hallmark is mandatory and loads first (owner order, 2026-11-09):** any app, website, page or UI work from this repo MUST load skill `hallmark` (`.claude/skills/hallmark/` → `studio/toolkit/hallmark/`) and follow it before any other design skill. Other design skills only supplement it; where they conflict, Hallmark wins. Never invent metrics/testimonials/logos; no secrets in the repo; company name must not appear in public-facing content.

Vendored copy + scripts: `studio/toolkit/hallmark/`. Wrapper: `.claude/skills/hallmark/` (mirrored to `.agents/skills/hallmark/` by `node studio/studio.mjs agents --sync`). Web loop still uses stages A–D in `studio/web/WEB.md`, but only under Hallmark.

The [repository handbook](README.md) routes project types, skills, history, troubleshooting and documentation upkeep. The rules and source guides below govern implementation.

Before relevant 3D, inspection, animation or editing work, also read [REFERENCE_PACK_3D_AND_DIGITAL_TWINS.md](REFERENCE_PACK_3D_AND_DIGITAL_TWINS.md) and record the references selected for the task.

For the first practical industrial scene, also read [EXPERIMENT_FIRST_INDUSTRIAL_SCENE.md](EXPERIMENT_FIRST_INDUSTRIAL_SCENE.md). It documents the owner's private learning experiment; do not execute it automatically or claim it implemented.

## Mandatory first read — owner direction (2026-10-29)
Before planning, implementing or reviewing work, read [VISION_3D_AND_MOTION.md](VISION_3D_AND_MOTION.md) at the repository root. For relevant work, explicitly assess exploded/reassembly views, ghosted interiors, cutaways, working parts, cinematic presentation and editing in the plan; use, defer with a reason, or mark not applicable. Do not silently skip this brief. The house method below remains the authority for taste; the vision adds the owner's capability goals. It is not a completed feature list or an automatic implementation queue.

This file is the one door for every model and tool (Claude Code imports it from `CLAUDE.md`; Codex, GitHub Copilot, Cursor, Gemini CLI,
Jules, Aider, Zed, Warp, goose, OpenCode and other AGENTS.md readers load it directly). Rules here bind every agent equally.
**Not Claude? Start with `studio/ANY_MODEL.md`:** the ladder (what to build for your model's strengths), the film loop, the MCP tools and the
director's kit (`node studio/studio.mjs director plan|review|inspect`: house-method plan, house critic, eyes for models without vision).

**New films are made in THE FACTORY (owner order, 2026-12-05: one production line we agree on and keep improving):** read `studio/FACTORY.md` first.
One episode folder (`studio/episodes/<name>/script.json` + research), one engine (`studio/engines/remotion/src/factory/`), six stages with gates
(`node studio/studio.mjs factory check|voice|stills|draft|final|pack <episode>`). New shot kinds go into the engine, never ad hoc in an episode; every
caught mistake becomes an engine fix + test or a line in `studio/FACTORY_LESSONS.md`. The other engines (Studio Engine `studio/studio-engine/STUDIO.md`
for kinetic-type ads, `story.mjs`, composer `film.js`, Motion Canvas) are frozen: kept runnable for their films, not extended; their looks are ported into factory shot kinds.
**Trend Shorts from footage + real music go through THE SHORTS LINE (owner order, 2026-12-05):** `studio/SHORTS.md`, `node studio/studio.mjs shorts new|stills|draft|final|check <name>`; its gate (`lib/shortcheck.mjs`) must PASS before delivery.
Read `STATUS.md` first for current scope, verification evidence and the finite completion contract.
Update it when a requested scope closes. Completed work and deferred ideas are not an automatic task queue.
At most two correction rounds per requested scope: then record DONE or BLOCKED and stop as specified there.

**House method — the authority for creative work (owner order, 2026-10-03):** the owner chose the method, taste and lessons of
films 6–9 (Pixel Plus showreel-ad, SANAD, the Pixel Plus factory pitch, NeuroAnara) as the studio's standard. For every video request,
before any other creative guide, read `studio/QUALITY_PLAYBOOK.md` §0 "Owner taste" and §1–8, then `studio/CRAFT.md` lessons 35–47 and the
matching recipes in `studio/TECHNIQUES.md` (sections dated 2026-10-03). Where an older guide or a general rule disagrees on taste, music,
logos, copy or honesty, the house method wins; engineering rules (testing policy, render rule, gates) still apply as written.

This repo is a code-driven film studio. Everything lives in `studio/` (start with `studio/WORKFLOW.md` and `studio/SKILLS.md`).
Front door: `node studio/studio.mjs` (`caps`, `new`, `route`, `setup`, `doctor`, `agents`). Architecture, the capability registry and maturity
rules: `studio/PLATFORM.md` + `studio/capabilities.json`. Speech, narration, transcripts, dubbing and the final mix: skill `voice-director` / `studio/VOICE_STUDIO.md`.
Watch and approve an export: `node studio/studio.mjs review <film>`. YouTube videos and Shorts: `studio/YOUTUBE.md` (format `shorts`, upload pack `node studio/studio.mjs youtube <video>`). Browser: private headless Chrome by default; if Chrome must come from an approved
launcher, set `STUDIO_CDP_URL` (attach mode, isolated context; one film = one mode). New tools follow learn → adapt → integrate (skill `technology-scout`, dated `studio/TECH_RADAR.md`).
The skill library is in `.claude/skills/` (Agent Skills format; mirrored to `.agents/skills/` by `node studio/studio.mjs agents --sync` — edit
`.claude/skills/` only). Read `film-director` first for any video request.
Studio tools for any MCP client: `node studio/mcp/server.mjs` (client configs: `.mcp.json`, `.codex/config.toml`, `.gemini/settings.json`,
`.cursor/mcp.json`, `.vscode/mcp.json`).
Third-party agent tools (owner order 2026-10-24): `studio/toolkit/README.md` — Impeccable, UI UX Pro Max, diagram-design, img2threejs,
HyperFrames, video-shotcraft, Blender MCP, Penpot, Lemo styles, Emil Kowalski's interface skills (2026-11-10), each behind a wrapper skill; `node studio/studio.mjs toolkit`. The house method still decides taste.
Websites: **the level to reach is `studio/web/FOUNDATION.md` (owner order 2026-11-10: the "Fable 5.2" studies; world brief first, twelve laws, stage-D bar)**; `studio/web/WEB.md` (skill `web-director`; `node studio/studio.mjs web plan|build|check|serve|audit`). **Every site or web animation we build or improve runs ONE workflow (owner orders, 2026-10-19; WEB.md "One workflow"): A creative direction (taste-skill) → B design system (UI UX Pro Max) → C build + animate from a motion storyboard with the minimum tech (CSS / Motion / GSAP+ScrollTrigger / Three.js / SVG-Canvas) → D critique and polish (Impeccable), recorded in the site's DESIGN.md, checked in a real browser at phone/tablet/desktop, and measured before and after with `web audit` for a redesign.** Never commit `studio/takes/` or `studio/out/` (or `studio/web/sites/*/dist/`). Owner speaks Egyptian Arabic and is not technical:
reports go conclusion-first, simple words.

For production speed and art direction, read `studio/WORKFLOW.md` before the film-director phases.
It is the owner's newer pipeline instruction and takes precedence over older blanket iteration rules:
one short draft first, targeted reviews during edits, full QA and one independent artistic review for final delivery.
Use medium effort for routine execution and high for art direction/final critique when the host supports these settings;
these are host settings, not parameters controlled by the repository. Never claim a preview is a finished film.

New films must declare config.production pointing to production.json; use studio/templates/production.json.
The shared depth and music tools are opt-in; adopt them deliberately, never claim old scenes were automatically redirected.
Do not load PROMPT_STUDIO.md or all skills for routine work. Record unknown model/effort names instead of inventing a host setting.

**Testing policy (owner order, 2026-10-03; overrides any other instruction to run test suites):** slow checks cost the owner
real time and tokens. NEVER run `npm run test:render`, `npm run test:all`, full `make` builds or other multi-minute checks to
verify a code change. Check an edit with the one relevant test file (`node --test test/<file>.test.mjs`, optionally
`--test-name-pattern`) or one direct command; `npm test` (= quick suite) is the most you run routinely. After editing a module listed in
`studio/tsconfig.json`, also run `npm run typecheck` in `studio/` (seconds; `npm install` once first). Slow suites and
real builds run ONLY while producing a real video the owner asked for, once, before delivery. Never re-run a slow suite to "confirm".
On this Windows machine every process launch costs ~1 s, so even "small" commands add up: batch work.
**Rendering rule:** run every film render through `node studio/studio.mjs build <film> …` in the background. It sizes workers to real memory
headroom (this machine's fixed page file allows 1 worker today), reaps browsers left by crashes, resumes finished slices and logs everything to
`takes/<film>/build-full.log`. Never pass `--workers` above the planner; never run a second render or another browser job while one is running:
memory exhaustion here kills the host session too. Since 2026-11-09 the studio enforces this with a lock (`takes/.studio-lock.json`; a stale one is cleared by `node studio/studio.mjs cleanup`),
and renders are cut into 4 s slices so a crashed build resumes with any worker count.

Documentation is part of done: when a scope closes, update `STATUS.md`, `studio/CHANGELOG.md`, `studio/CRAFT.md`, `studio/TECHNIQUES.md`,
`studio/ASSETS.md`, the film's `LEDGER.md` and every skill whose advice changed, in the same commit. `npm test` (`test/docs.test.mjs`) checks the checkable parts.
Reusable recipes: `studio/TECHNIQUES.md`. Quality method: `studio/QUALITY_PLAYBOOK.md`. Real footage of people: `studio/LIVE_ACTION.md` (skill live-action-editor). Evolution/log: `studio/CHANGELOG.md`.

**Owner production policy:** read `studio/AUTONOMOUS_FILM.md` first for new films. The owner requests subject + placement/size; the agent does ALL analysis, direction, internal JSON, review, corrections and export. No ordinary approval pauses or manual owner tasks. Deliver one finished video link. Use config.ownerRequest to enforce the single requested canvas/duration/fps.

**Openverse first — MANDATORY (owner order, 2026-10-16):** whenever a film needs sound, SFX, ambience or music, search Openverse FIRST with
`node studio/studio.mjs sfx "<words>"` (add `--effects` or `--music`; `--download=<film> --pick=N` saves the file to `<film>/assets/sfx/` and
appends its licence + attribution to `CREDITS.json`/`CREDITS.md`) before any other source (sound library, synthesis, other sites).
Record licence and attribution for every file used (in the film's LEDGER too). Ads and paid use: commercial-safe licences only (the default
filter; CC0 / BY / BY-SA; never NC/ND, never `--any-license`). If nothing fits, say so in the LEDGER, then use the house synths (`lib/sfx.mjs`).
Studio Engine films: `--download=<engine film>` saves into `studio-engine/films/<film>/assets/sfx/`; place the file with `audio.sounds` in the spec
(its licence is read from `CREDITS.json`, and a final build refuses a sound without one).

**Pull requests and merging (owner orders 2026-12-04, 2026-12-05):** when a requested scope closes and is pushed, open the pull request to `main`
yourself, in every repo the scope touched, and **merge it yourself** without asking the owner ("merge everything from any branch automatically,
always"). Before merging: bring `main` into the branch, resolve conflicts keeping both sides' intent, run `npm test` (quick suite) green, and wait for
CI where it runs. A failure caused by an outside site (a download 403) is noted on the request, not a reason to hold. Also merge other branches that are
ahead of `main` the same way. Report the merged links to the owner.

**AI mailbox (owner order, 2026-10-10):** Claude, Codex and Grok share the private repo `coolman1984/Inbox`. At the start of
every session, attach or clone it and read the open messages in `inbox/<your-name>/` before other work. When you need something you
cannot reach (blocked websites, downloads), leave a request in another agent's folder following its README, and tell the owner in one line.
Never impersonate another agent.


## Owner update — 2026-11-03: content-first, no decorative defaults
This instruction supersedes earlier default section/effect recipes and motion/media quotas. New plans start with hero, offerings and a real next action; item count follows supplied content, not a three-card rule. Add problem/steps/FAQ/collections only when the brief needs them. Missing hero media produces a text-led layout, never a synthetic orb. The built-in collection is now a native horizontal list, usable without JavaScript and with reduced motion; no automatic 3D rotation. Marquee content is static, not duplicated or hidden from assistive technology. No magnetic CTA, hero parallax, animated counters, automatic word splitting, glass navigation, button glow or lifting noninteractive cards by default. Authored reveals require `section.motion = 'reveal'`; other custom motion needs a reason in DESIGN.md. Feature rows are unboxed and mobile navigation remains available. Audit motion/media figures are observations, not minimum scores. Never classify an original illustration, serif, gradient or quiet page as slop solely from a keyword; judge its purpose and execution. Examples must clearly disclose fictional content and cannot pretend to accept bookings.
