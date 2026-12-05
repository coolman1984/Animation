# Web department — beautiful, complete sites, made by any model

Added 2026-10-16 (owner: "the repo should help build complete websites on the internet, beautiful in look, detail and motion").
A site is ONE `web/sites/<name>/site.json`; the studio turns it into a fast static site (no build tools, no dependencies) and checks it
in a real browser the way a top studio checks before launch. Same philosophy as the films: plan → write → check → deliver.

**Foundation — the level every site must reach (owner order, 2026-11-10): [FOUNDATION.md](FOUNDATION.md).** The owner chose the 76 "Claude Fable 5.2" HTML studies (miaai-lab.github.io/Claude-Fable-5.2-HTML-Files) as exactly the level they want. Every site starts with a world brief (`templates/WORLD_BRIEF.md` → DESIGN.md §0) and is judged against FOUNDATION.md's twelve laws and its bar in stage D: one concept the interface itself proves, one material and geometry, one signature moment on a real model, drawn or real material (never stock), exact palette, type by role, specific copy, motion written as numbers, a full craft floor, self-contained. Where an older taste rule below disagrees, FOUNDATION.md wins; workflow, gates and honesty rules stay.

## The loop (new site; the stages and the redesign path are in "One workflow" below)
1. **Be ambitious first** (after Felix Rieseberg's "be ambitious" prompt): before any line, answer in `ambition`:
   what would the best studio in this field build for this client · the rawest real material to start from (the client's photos, words,
   product, menu, numbers) · the specific methods and tools they would use. Then pick a style: `node studio/studio.mjs web styles`.
2. **Plan:** `node studio/studio.mjs web plan <site> --brand=… --style=paper-editorial|ink-studio|clay-3d --lang=ar|en --cta=… --problem=… --promise=…`
   (MCP `web_plan`) → the house structure: hero (promise + one action) → problem → features → sticky steps → collection → FAQ → closing action.
   Remove, reorder or add sections (`hero, problem, features, steps, story, collection` (alias `ring`)`, stats, quote, marquee, faq, cta`) to fit the client.
   Links must be https/http/mailto/tel, `#section-id` (the id must exist) or relative; each section type has its required text (`web build` names what is missing).
   A ready brief per business type: `node studio/studio.mjs web prompts` → `web prompt <id> --site=<site>` ("Prompt library" below).
3. **Write** every ‹…› in the client's words (Egyptian Arabic for ads, as the brand writes Latin names). The build refuses placeholders,
   numbers without a source, quotes without a real name and source, images without alt text.
4. **Build:** `node studio/studio.mjs web build <site>` → `web/sites/<site>/dist/` (index.html, assets/site.css, assets/motion.js, fonts).
5. **Check:** `node studio/studio.mjs web check <site>` (MCP `web_check`, returns the screenshot strips as images): phone 390, tablet 820,
   desktop 1440 — sideways scroll, image alt / broken images, WCAG AA contrast, type ≥ 14 px, tap targets ≥ 44 px, motion never hides
   content (after scrolling AND on the first screen), reduced motion = a still complete page, title/description/lang/dir/viewport,
   script errors, total weight, **missing files** (a stylesheet, script, font or photo the page asks for and does not get is red; a page
   with no tab icon is a yellow note) and **names** (a link, button or field a screen reader cannot name is red; a repeated id is yellow).
   Red lights block; look at the strips too (a gate cannot judge taste). Each line shows the first few findings: `--all`
   (MCP `web_check` with `all: true`) lists every one, which is what you need while fixing. A carousel that scrolls sideways inside
   its own box is not page overflow.
   **What the build writes for you (2026-11-11):** a tab icon in the site's colours, `og:type`/`og:site_name`/`twitter:card`, and, only
   when site.json gives them, `"url"` (public https address → canonical link + `og:url`) and `"shareImage"` (the picture WhatsApp and
   Facebook show). `layout.width` narrow/standard/wide = 960/1180/1440 px. Buttons answer hover (an inner line) and press (2 %) and stay
   in place; in-page links land below the sticky header; the page prints complete.
   **What the build refuses (2026-11-11):** a missing title or brand name, a section without its heading or an item without its text
   (an empty `<h2>` or the word "undefined" never reaches a page), a link that is not `#anchor`, http(s), `mailto:`, `tel:`, `sms:`,
   `whatsapp:` or a relative page, and an in-page link that points at no section.
   **Taste lights** (yellow, 2026-10-19; adapted from taste-skill, MIT, and Impeccable, Apache-2.0): headlines ≤ 2 lines, ≤ 2 typefaces,
   no decorative gradients / resting shadows / glows, neutrals tinted toward the brand, no grey text on colour, no tiny tracked caps,
   body lines ≤ ~75 characters, no bounce easing, no blank stretch over half a screen (scroll scenes excepted), ≥ 8 moving elements,
   hero media ≥ 40 % of the first desktop screen. Fix each yellow or defend it to a designer in one sentence in the report.
6. **Preview:** `node studio/studio.mjs web serve <site>`. **Publish:** `dist/` is a plain folder: GitHub Pages, Netlify or any static host
   (publishing needs the owner's account; say so, never claim a site is live without the URL). Both ways and the «انشر» rule: `PUBLISH.md`.

Use the [design reference catalog](../../docs/studio/DESIGN-SOURCES.md) to select references and record transferable design decisions in DESIGN.md §A.

## HARD RULE — Hallmark first (owner order, 2026-11-09)
**Hallmark is mandatory and loads first (owner order, 2026-11-09):** any app, website, page or UI work from this repo MUST load skill `hallmark` (`.claude/skills/hallmark/` → `studio/toolkit/hallmark/`) and follow it before any other design skill. Other design skills only supplement it; where they conflict, Hallmark wins. Never invent metrics/testimonials/logos; no secrets in the repo; company name must not appear in public-facing content.

Hallmark sits above the A→B→C→D loop: load `hallmark` and follow its Floor/gates/theme deal before taste-skill, UI UX Pro Max, build/motion, or Impeccable. Those stages still run and record in DESIGN.md, but only as supplements. Run `node studio/toolkit/hallmark/scripts/sloplint.mjs <output> --render` before handoff.

## One workflow — mandatory for every site and web animation (owner orders, 2026-10-19)
Every website or web animation we build or **improve** runs four stages, each owned by one tool, recorded in `web/sites/<site>/DESIGN.md`
(written by `web plan`; template `web/templates/DESIGN.md`). `web build|check|serve` and MCP `web_check` refuse a site whose DESIGN.md
is missing, lacks a stage or still holds a ‹…›; `--draft` (MCP `draft: true`) gives a preview labelled DRAFT, never a delivery. Conflicts are settled by the client's brief and brand → DESIGN.md → the
owner's taste (`QUALITY_PLAYBOOK.md` §0) → any tool's suggestion. Existing projects keep all business logic, data, functions and brand
rules unless the owner asks otherwise. Free tools only; never a paid API without the owner's approval.

| Stage | Owner tool (licence) | Output |
|---|---|---|
| 0. **Hallmark (mandatory)** | **hallmark** (Nutlope, MIT, vendored) | Load first for every app/site/UI: Floor, theme deal, layout, gates; run sloplint; other stages only supplement — DESIGN.md stamp + log |
| A. Creative direction | **taste-skill** (Leonxlnx, MIT) | business/audience/purpose, 8–12 things only this client has, references studied, **three genuinely different directions**, the chosen one + why, the idea sentence (competitor test), storytelling, composition, imagery, type and motion personality — DESIGN.md §A |
| B. Design architecture | **UI UX Pro Max** (nextlevelbuilder, MIT) | the industry rule followed; colour tokens (≤ 6, tinted neutrals, ≥ 4.5:1), dark mode if it fits, 2 Arabic-capable families, ≤ 5 sizes, spacing/grid, components and states, phone/tablet/desktop rules — DESIGN.md §B, then `site.json` / CSS variables |
| C. Build and animate | the animation layer (below); **GSAP** via skill `gsap-skills` only when the table's GSAP row is the one that fits | pages in the project's existing technology, built from §B, moving by the **motion storyboard** (DESIGN.md §C: what moves, when, why, how it answers the user, which tech, the reduced-motion state) |
| D. Design director | **Impeccable** (Paul Bakaus, Apache-2.0) | independent critique during and after the build — hierarchy, type, spacing, contrast, animation quality and consistency, responsive, accessibility, generic or dated patterns; then polish and remove what is unnecessary — DESIGN.md §D log |

**Choosing animation technology — the minimum that does the job (never install every library):**
| Need | Use | Here |
|---|---|---|
| hover, transitions, simple reveals | CSS (transitions, keyframes, scroll timelines) | `web/motion` (built in) |
| component interactions, gestures, layout changes in a React/Vue app | Motion (motion.dev) | only when the project is already a component app |
| cinematic sequences, scroll storytelling, pinned scenes, synchronized timelines | GSAP + ScrollTrigger (GreenSock standard no-charge licence, not MIT) | skill `gsap-skills`; add per site, pinned version, credited; check the licence for that client |
| immersive 3D objects and scenes | Three.js | vendored by `node studio/studio.mjs setup gpu` (`capabilities.json`) |
| custom 2D graphics, drawn lines, morphs, particles | SVG / Canvas (PixiJS for heavy 2D) | inline SVG; PixiJS in `setup gpu` |
**Groups of moving parts follow skill `emil-skills` → `choreograph` (2026-11-05):** cast lead / support / decoration / static, one entrance per container, no scroll reveal on every section, no stagger on repeated surfaces, timeline written in DESIGN.md §C first; RTL flips his directions.
Every moving thing: transform/opacity first, ease-out settles (no bounce/elastic), one lead movement with overlapping secondary ones,
a still complete page under `prefers-reduced-motion`, no layout shift.

**Where the tools run (updated 2026-10-24).** UI UX Pro Max and Impeccable are now vendored in the repo (`studio/toolkit/`, skills
`ui-ux-pro-max` and `impeccable`), so every model runs stages B and D with the real tools, offline:
- **B:** `node studio/studio.mjs web system "<product, industry, audience, mood>" --site=<site>` → `web/sites/<site>/design-system.md`
  (pattern, style, 16 colour roles with checked "on" colours, type pair, effects, anti-patterns, checklist); write §B from it with Arabic-capable fonts.
  Deeper searches: `python studio/toolkit/ui-ux-pro-max/scripts/search.py "<words>" --domain ux|color|typography|landing|gsap`.
- **D:** skill `impeccable` (its `critique`, `audit`, `polish`, `typeset`, `colorize`, `layout`, `animate`, `quieter`/`bolder`, `harden` playbooks and
  the craft floor), run after `web check` / `web audit`, findings in DESIGN.md §D. Its engine binary is not vendored (it downloads itself); the
  owner may add the full plugin on his PC (`/plugin marketplace add pbakaus/impeccable`, `DO_NOT_TRACK=1`).
- **A:** taste-skill stays an install on the owner's PC (`/plugin marketplace add Leonxlnx/taste-skill`) or the studio's taste pass below.
- **C, when the GSAP row is the minimum that does the job:** skill `gsap-skills` (`studio/toolkit/gsap-skills/`, official GreenSock skills, MIT — core, timeline, scrolltrigger, plugins, utils, react, frameworks, performance). The GSAP library is not vendored and is not MIT: GreenSock's standard no-charge licence (gsap.com/standard-license). Check it per client, pin the version, credit GreenSock in DESIGN.md §C. Reduced motion stays a still complete page (`gsap.matchMedia()`).
- **Interface layer (added 2026-11-10):** skill `emil-skills` (Emil Kowalski, MIT, vendored) — stage C: should it animate, easing and duration numbers, choreography, gestures, `mobile-native` phone fixes; stage D: `review-animations` (strict), `break-ui` (worst-case data, Arabic names), `animation-performance`. Its React/library advice becomes CSS/WAAPI on our static sites.
- **Also for sites:** skill `diagram-design` (a diagram as inline SVG), skill `img2threejs` (a real product as live Three.js, stage C 3D row),
  skill `penpot-mcp` (the client's Penpot file → §B), skill `video-shotcraft` (the site's promo film from its real pages).
- **Landing pages (added 2026-10-25):** skill `landing-page-design` feeds §A (one action, intake, above-the-fold order, layout type A–D,
  conversion copy) and §D (states and ship checklist), and offers the tagline word-reveal row for §C; skill `design-to-motion` animates
  bento/feature cards that pair text with a visual (intro once on scroll, one story per visual, paused off screen). Their Latin fonts,
  gradient text and glass nav lose to §B, Impeccable and the house method.
Install each tool once (no duplicate skills). Never send private client content to an online service. The report says which way each stage ran.

**Mandatory visual quality loop (every project, never "done" because it compiled):**
1. Build the complete working experience. 2. Open it in a real browser: `web check <site>` (or `web audit <label> --dir=<folder>`) at phone
390, tablet 820, desktop 1440 + reduced motion. 3. Open every strip and compare it with DESIGN.md §A/§B. 4. Play the motion: scroll the page,
use every interaction and the navigation; check each storyboard row happens when and how it says (`web serve <site>`). 5. Responsive,
performance (weight), reduced motion, accessibility (contrast, alt, tap targets, headings). 6. Log the top problems in DESIGN.md §D, fix,
check again — at most two correction rounds per scope (AGENTS.md), then DONE or BLOCKED with what remains.

**Improving an existing site (redesign):**
1. **Before:** keep the original untouched; list what must survive (pages, links, forms, data, analytics, SEO titles, brand rules);
   `node studio/studio.mjs web audit <site>-before --dir=<built site folder>` (MCP `web_check` with `dir`) → lights + strips.
2. **Stages A → B → C:** keep the stack and the content; change design, structure and motion.
3. **Stage D + after:** `web audit <site>-after --dir=<new build> --before=<site>-before` → what got better, what got worse (worse = not done). Inside the same colour the measure decides: more findings, or weight up > 10 %, is worse.
4. A live URL is audited from a local copy or its built output; publishing still needs the owner's hosting account.

**Final delivery:** the working site; implemented and tested animations; DESIGN.md (the reusable design system); before/after screenshots
for a redesign; a short quality report (responsive, accessibility, animation, performance) in Egyptian Arabic, conclusion first; the
unresolved limitations (not tested on real devices, not published, a stage that ran without its tool, …).

## Taste pass (2026-10-19, lens 1 + the measurable parts of lens 3)
- **The idea sentence:** "On this site, [something only this client has] becomes [the device the style calls for]." Competitor test: if a
  rival next door could use the sentence, it is not specific enough. List 8–12 things only this client has before writing.
- **One claim per section;** a section with no claim is deleted. Headlines ≤ ~32 characters; proof never invented.
- **Look and fix:** open the strips, fix the top three problems, check again — inside the studio's two-round budget.
- Impeccable's 24 commands and UI UX Pro Max's database are vendored (see "One workflow"); taste-skill's 20 dealt directions and image search,
  and Impeccable's live mode, need the install on the owner's PC — see `TECH_RADAR.md` 2026-10-19 and 2026-10-24.

## Motion vocabulary (web/motion/motion.js + site.css, opt-in by data attributes)
Names and exact timings for more web effects and UI parts: Motion Prompt #049–#096 (`node studio/studio.mjs moves search <words> --library=motion-prompt`; `../library/README.md`).
`data-reveal` rise from blur on entry (native CSS scroll timeline where supported, IntersectionObserver otherwise) · `data-split` headline
words one by one (split on spaces: Arabic letters stay joined) · `data-parallax` · `data-steps` sticky scrollytelling · `data-ring` a native
horizontal list (no rotation) · `data-count` count-up for SOURCED numbers · reading progress bar · a static marquee. `site.mjs` emits only
`data-reveal` (when `motion: "reveal"`), `data-steps` and `data-ring`; split, parallax and count are opt-in for hand-written pages with a
reason in DESIGN.md (owner update 2026-11-03). Everything respects `prefers-reduced-motion` and stays readable without JavaScript.

## Styles (web/styles/index.json)
`paper-editorial` (calm, premium, very readable) · `ink-studio` (dark, sharp, lime signal) · `clay-3d` (warm, tactile, 3D ring).
Tokens become CSS variables; fonts are the studio's vendored OFL faces (Readex Pro, Alexandria, Space Mono; `ASSETS.md`).

## Lessons from building it (2026-10-16)
- A 3D ring whose cards poke past the screen makes a phone browser widen the page and zoom everything out; the check compares with the
  device width (`visualViewport`), not `innerWidth`, and ring sections clip their overflow.
- A scroll-driven reveal that finishes at "cover 28 %" leaves the hero's buttons half-faded on a phone's first screen; reveals end at
  `entry 100%`, and the check looks at the first screen without scrolling.
- Muted text on a coloured ground fails contrast first (clay muted had 3.97:1); the check measures every text node against its real background.

## Motion lab (web/lab)

A teaching page for an easing curve, a frame ruler, and the export commands this repo really accepts. Original work. Open it with `node studio/studio.mjs lab` (see web/lab/README.md).

## Design gallery (web/gallery)

The owner's wall of website directions and the rating of existing work: `node studio/studio.mjs gallery` (see web/gallery/README.md). Its six examples are the reference level, and **`gallery/LESSONS.md` is the professional bar every site follows** (measured from 14 real sites, 2026-11-03): one text family per site (IBM Plex Sans Arabic is what Tamara and Foodics ship; Vazirmatn, Rubik, Almarai also hold up), never decorative display faces (Reem Kufi, Lalezar, Aref Ruqaa, Alexandria 900 read as amateur); clear Modern Standard Arabic copy (promise → one-line explanation → one button), no slang or puns; product UI built in code or real photos shown big; one idea per section, 120–160 px apart; one real interaction. Outlined Arabic text (`-webkit-text-stroke`) shows seams where letters join; use solid fills.

## Anatomy explainer (web/explainers/anatomy)

A static page for one object's parts: procedural geometry (no downloaded model), an explode slider, hotspot labels with leader lines, a note on click, pointer and keyboard orbit, and a tour. Parts live in `parts.json` (`id`, `label`, `note`, `offset`, `colour`) so another object can reuse the page. Arabic labels stay whole strings (`lang="ar"` `dir="rtl"`). `?t=seconds` and `window.anatomyRender(t)` are a pure function of time, so a film can sample the same scene out of order. Three.js only (MIT): a tree-shaken subset of 0.186.1 lives in the folder so the audit can load it. A flat SVG diagram belongs to `diagram-design`; a mesh rebuilt from a photograph belongs to `img2threejs`. See the folder README.

## Delivery weight and speed (2026-11-06)
After `web build`: `node studio/studio.mjs web optimize <site>` (or `images` / `fonts` alone).
- **Images** (`web/lib/optimize.mjs`, FFmpeg only — sharp's idea without its native addon): each local JPG/PNG/WebP `<img>` becomes a
  `<picture>` with WebP (and AVIF with `--avif`) at 480/800/1200/1600/2000 px up to the source width, `sizes` from the `width`
  attribute, `width`/`height` filled in, `loading="lazy"` below the first image. Remote images are left alone.
- **Fonts** (fontTools via `tools/font_subset.py`, `setup webperf`): every font in the CSS is cut to the characters the pages show,
  all OpenType features kept (Arabic joining forms survive), saved as WOFF2, and **renamed** — a subset is an OFL Modified Version
  and IBM Plex reserves the name "Plex". The full files are removed from `dist/`.
- **Speed** `node studio/studio.mjs web speed <site>` (or `<label> --dir=<folder>` for any static site): our phone estimate
  (Lighthouse's throttling, curves and weights; Speed Index left out) plus image, font and render-blocking findings.
  `--lighthouse` runs real Lighthouse 13.6.0 from `studio/vendor` with our Chromium. Fixture (2026-11-06): 85 → 100, 910 → 95 KB;
  real Lighthouse 100 on the same page.

## Build swarm — a page that builds itself (2026-11-07)
`web/motion/build-swarm.js` + `build-swarm.css` (owner reference: a recording of a site built by a swarm of cursors). Mark sections
`data-build-section` and parts `data-build="text|num|media|box"` (`data-to` for numbers), add `<div data-build-bar></div>` and call
`BuildSwarm.start({ agents: 6 })`. Agents select each part with a live W × H box and guides, then reveal it (words in reading order,
rolling digits, placeholder → photo). Parts already scrolled past finish instantly; reduced motion and no-JS get the finished page.
First use: `gallery/specimens/masar-coach.html` (record: `masar-coach.DESIGN.md`).

## Not built yet (honest list)
Multi-page sites with View Transitions, forms with a backend, CMS, payments, analytics, a brand kit scanned from an existing site
(needs network access). The site's promo reel exists as a plain scroll capture (`web reel`, below); a designed page-flyover film with
titles and music is still a film job for the Studio Engine.


## Owner update — 2026-11-03: content-first, no decorative defaults
This instruction supersedes earlier default section/effect recipes and motion/media quotas. New plans start with hero, offerings and a real next action; item count follows supplied content, not a three-card rule. Add problem/steps/FAQ/collections only when the brief needs them. Missing hero media produces a text-led layout, never a synthetic orb. The built-in collection is now a native horizontal list, usable without JavaScript and with reduced motion; no automatic 3D rotation. Marquee content is static, not duplicated or hidden from assistive technology. No magnetic CTA, hero parallax, animated counters, automatic word splitting, glass navigation, button glow or lifting noninteractive cards by default. Authored reveals require `section.motion = 'reveal'`; other custom motion needs a reason in DESIGN.md. Feature rows are unboxed and mobile navigation remains available. Audit motion/media figures are observations, not minimum scores. Never classify an original illustration, serif, gradient or quiet page as slop solely from a keyword; judge its purpose and execution. Examples must clearly disclose fictional content and cannot pretend to accept bookings.


## Reference-led composition upgrade — 2026-11-03
The owner's supplied visual references now guide composition, imagery, type and mobile art direction (`studio/web/ART_DIRECTION.md`). Presets remain fallbacks: per-site theme tokens/fonts and hero/features/width composition controls are validated, contrast checked, and browser-tested. Preserve intentional gradients, shadows and depth when justified; the earlier cleanup only removes automatic decorative defaults. Controls alone do not certify artistic quality. Uses existing font assets; no new third-party imagery.

## Prompt library, hero motion and the one-day site — 2026-11-06
Learned from the Skill Leap AI video "You won't believe the websites Claude can build now" (YouTube 6m9Wihe9sJ8; transcript and
description only): a library of detailed prompts grouped by business, each tied to a live example on three screen sizes, a form that
fills the business details, follow-up prompts, a `photos` folder, a quick share link and a real host with the client's domain. Its
external prompt library sits behind a sponsor form and was not opened; its "six steps" are never explained, so none are copied.
Built on top of what was here (this file's loop and stages A–D), not from scratch:

- **Prompt library** (`prompts/README.md`): 7 groups, 12 briefs, each tied to a gallery example. `node studio/studio.mjs web prompts [group]`;
  `web prompt <id> [--site=<site>] [--lang=ar|en]` prints `prompts/PROMPT_TEMPLATE.md` (business → design → photo conditions → steps →
  check on three sizes) with every `{{slot}}` filled from that `site.json`, or left as a visible `‹slot›` the build refuses.
- **Follow-ups:** `prompts/FOLLOW_UPS.md` — twelve one-change prompts (brand colours, font, fix the phone, calm the motion, swap photos, real contacts…).
- **Three sizes for the client:** `gallery/devices.html` shows any example at 390 / 820 / 1440 side by side, live (`?site=<id>`).
- **Hero motion** (one per site, only when it means something for the business): section `type: "story"` with `shape`
  `pipe | trajectory | timeline | pen`, `why` (required: what it says about the business; repeat it in DESIGN.md §C) and `items` (stations).
  The line is drawn by the scroll through its section and a tip follows it; without JavaScript or with reduced motion it is fully drawn and every
  station readable. The build refuses a second one. This honours the 2026-11-03 rule: no decorative default, an authored choice with a reason.
  Five gallery examples show richer versions (pipe, 3D bottle, pen, edit timeline, two panels).
- **3D without images:** the gallery's `bunn-coldbrew` builds a product from Three.js primitives (the vendored subset in
  `explainers/anatomy/engine`) that turns with the scroll, and swaps to a still SVG on reduced motion, data saver, ≤ 2 CPU cores or
  ≤ 2 GB memory, or no WebGL. A real product from a photo: skill `img2threejs`.
- **Two panels:** `sahm-offer` — reading panel at inline-start, sticky picture panel at inline-end; logical properties only, so Arabic and
  English flip by `dir`. Phones get a sticky picture strip and a bottom tab bar.
- **Photos folder:** `web/sites/<site>/photos/` + `photos/CREDITS.json` (`[{ file, source, author, licence }]`). `web build` copies every
  photo into `dist/photos/` and warns for any photo without source and licence (`ASSETS.md`). No photos → product in code or a text-led page.
- **Placeholder contacts:** `web build` warns on 555 numbers, repeated or sequential digits, `example.com`/`test@` emails (skill `data-honesty`).
- **Edit one section:** `node studio/studio.mjs web edit <site> --section=<id>` prints that section's JSON; `--file=<json>` swaps only it,
  validates, rebuilds and re-checks: the lights still cover the page (one section can break the page), the screenshots show only that
  section at 390 / 820 / 1440 (fixed and sticky bars hidden for the shot).
- **One folder:** `web build` checks `dist/` is portable (relative paths that exist, no `http:`); a problem prints as `not portable: …`.
- **Publishing:** `PUBLISH.md` — a private preview link (Claude artifact; only the owner changes sharing) or Netlify drag-and-drop +
  the client's own domain. Never without the owner's «انشر»; no agent buys a domain or creates an account.
- **Owner review from the phone:** `web check` and `web edit` write `takes/web/<site>/REVIEW.md` (the strips + «تمام ولا تعديل؟» + the
  non-green lights in Egyptian Arabic). Send the strips to the owner (Claude: SendUserFile; others: the paths) and wait for the answer.
- **Thinking effort:** a whole site (stages A–D) at the host's highest reasoning setting; a follow-up or one-section edit at medium
  (`../ANY_MODEL.md`). Host settings, not repository parameters.
- **Promo reel of a site:** `node studio/studio.mjs web reel <site> [--seconds=12]` films the built site scrolling on a 360 × 640 phone at
  3× and encodes `takes/web/<site>/reel.mp4` (1080 × 1920, H.264, 30 fps); hold → ease → hold, a pure function of the frame. Time-based
  page animations still run in real time. Content-factory posts it only after the owner approves (`../../content-factory/README.md`).
- **The one-day site package:** `../../COMPANY.md`.

**Vision brief assessment (VISION_3D_AND_MOTION.md):** exploded/reassembly and ghosted interior — already in `nabaa-industrial`, referenced
by the `pump-factory` brief; cutaway — not applicable to these sites; working parts — used where they explain (beans at the "bean" station of
the bottle, water in the pipe); cinematic presentation — the scroll-driven hero motions and the reel; editing — the `wasla-studio` timeline
shows the edit process. No industrial scene was built in this scope.
