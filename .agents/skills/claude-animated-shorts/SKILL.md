---
name: claude-animated-shorts
description: Make a 55-70 s vertical animated story short in the "2D cartoon characters in a colourful 3D world" look (three.js inside Remotion; ink outlines, painted town, lens blur, gliding cameras, synthesized SFX and march score) with Mr omi's free Claude skill (claude-animated-shorts, MIT, vendored). Use when the owner asks for a story short "like the bridge video", a history/science story with 3D cartoon characters, or says "use the cartoon short skill". For a hand-painted look use story.mjs instead.
---
<!-- generated from .claude/skills by `node studio/studio.mjs agents --sync`; edit the source, not this copy -->
# claude-animated-shorts (vendored)
Upstream text lives in `studio/toolkit/claude-animated-shorts/` (licence and pinned commit: `studio/toolkit/toolkit.json`): `SKILL.md` (pipeline: facts → script →
voice → shot plan → stills → renders → QA), `references/STYLE_BIBLE.md`, seven measured reports in `references/reports/` (motion, depth, textures,
characters, lighting, outlines, grade) and the full source of the proof short in `templates/` (`bridge/` world, toon characters, ink, lens blur,
grade, story/camera; `audio/` synthesized SFX, music and mix; `scripts/` stills, side-by-side sheets, QA). Source: github.com/mromidev/claude-animated-shorts.

Studio adaptations:
- **Not copied on purpose:** the 38 reference frames and 20 contact sheets (frames taken from another channel's videos; upstream says study only). The upstream
  text points at them; ignore those paths, and never download or republish them in this repo. Story, script, characters and voice are always our own.
- **Remotion is the catch.** The upstream pipeline renders with Remotion + `@remotion/three`. Remotion is not MIT and needs a company licence above 3 people
  (`studio/PLATFORM.md`). Use the reports and the three.js code as numbers and recipes inside our own engine (skills `motion-composer`, `camera-director`,
  `studio/studio-engine/STUDIO.md`); Remotion 4.0.548 is installed in isolation at `studio/engines/remotion/` (owner order 2026-12-04; proof render done); the licence still applies above 3 people.
  Numbers distilled for our engine: `studio/TECHNIQUES.md` "Cartoon story Short numbers"; YouTube delivery: `studio/YOUTUBE.md` (format `shorts`, `node studio/studio.mjs youtube`).
- **Needs a GPU PC** (three.js in a browser, ffmpeg, Python 3). Machine changes: ask once. Never run the slow suites (`AGENTS.md` testing policy).
- **House method wins on taste:** music, logos, honesty and the owner's rules (`QUALITY_PLAYBOOK.md` §0). Upstream's "no captions", "English only" and "one steady voice"
  were that author's rules, not ours; our owner's request decides.
- **Hand-painted look instead?** Use `story.mjs` (SKILLS.md). This skill is for the 3D-cartoon look only.
- The author's video, as the owner summarised it (Arabic, word for word): `docs/studio/ANIMATED-SHORTS-VIDEO.md`; its extra rules in `studio/TECHNIQUES.md` (2026-12-05).
- Record the pieces you used in the film's LEDGER (file names from `templates/`).
- Arabic narration and a worked example: `studio/engines/remotion/src/videos/bridge-ar/` (voice → section remap → captions → mix; `TECHNIQUES.md` 2026-12-05).
  Pin `@react-three/postprocessing@3.0.4` (3.2.x renders blank under Remotion) and `sherpa-onnx<2` for the offline Arabic voice.
