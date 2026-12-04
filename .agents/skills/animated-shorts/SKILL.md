---
name: animated-shorts
description: Animated story shorts in the "2D cartoon characters in an ink-outlined painted 3D world" style (claude-animated-shorts by Mr omi, MIT, vendored) — 55-70 s vertical history/science stories with a hook-to-twist script formula, three.js world + ink pass + lens blur + grade, Canvas2D bean-head characters as lit billboards, gliding cameras, synthesized SFX and a ducked score, measured look reports and a look-match loop. Use when the owner wants a cartoon story Short, "2D characters in 3D", an explainer story with characters, or a "make it look like X" look-match pass.
---
<!-- generated from .claude/skills by `node studio/studio.mjs agents --sync`; edit the source, not this copy -->
# animated-shorts (vendored)
The upstream lives in `studio/toolkit/animated-shorts/` (pinned commit and licence: `studio/toolkit/toolkit.json`, `LICENSE`). Its own
`SKILL.md` is the full pipeline; read it first, then only the file for the job:

| Job | Read (`studio/toolkit/animated-shorts/…`) |
|---|---|
| Script formula (hook = paradox as fact → setting → 3-6 escalation beats → "You see," + everyday analogy → ironic payoff), 3.7 words/s | `references/STYLE_BIBLE.md`, `templates/SCRIPT_example.md` |
| Shot plan: SHOTS, XFADE, FLASH_AT, CAMS (glides, cuts, push-ins), KICKS, dofAt, FOREGROUND | `templates/bridge/story.ts` + `references/reports/motion.md` |
| World: light presets, two-tone shade, painted Canvas2D textures, sky shader, fog = horizon, sight-line culling | `templates/bridge/{lights,shade,paint,build,world}.ts` + `reports/{lighting,textures,depth}.md` |
| Characters: `Pen` drawing API, bean heads, 14 expressions, walk cycles, lit billboards (no emissive) | `templates/bridge/{toon,cast,cardshade}.ts` + `reports/characters.md` |
| Post: ink pass (depth + normal creases) before lens blur, bloom, NEUTRAL tone map, grade | `templates/bridge/{ink,lensblur,grade,Bridge.tsx}` + `reports/{outlines,grade}.md` |
| Sound: event table → synthesized SFX, original march score, ducking, loudness | `templates/audio/` (Python, numpy + scipy) |
| QA: stills, side-by-side sheets, frame-by-frame black/white/frozen/pop + loudness | `templates/scripts/short_qa.py`, `sbs_sheet.py` |
| Look-match loop: measure the reference per topic in numbers → one owner per file → merge → verifier scores out of 10 | upstream `SKILL.md` "Look-match loop" |

Studio adaptations (the house method wins):
- **Engine.** The upstream renders in Remotion (company licence above 3 people; not installed here). Use its files as recipes for our own
  three.js route (capability `three`, `examples/three-study`) or HyperFrames; render with `node studio/studio.mjs build` (render rule), never two at once.
- **Copy and voice.** Arabic first: Egyptian for stories, MSA for formal briefs (QUALITY_PLAYBOOK §0). Every fact carries its source in the film's
  `facts.json` (critic `facts-traced`); jokes are real facts. Never describe what the viewer already sees.
- **Music.** The owner wants a Western beat with one returning hook; the upstream march fits story shorts. Search Openverse first (`sfx`), then synthesize.
- **References.** Measure a reference into numbers; never copy its characters, shots or script, never commit its frames (the upstream's
  frames/sheets were left out for this reason).
- **YouTube.** Render at `--format=shorts` geometry (text band in `studio/YOUTUBE.md`), loop the ending, then `node studio/studio.mjs youtube <video> --fix`.
- **Captions.** Upstream rule is "no captions"; for Shorts we burn ≤ 5-word chunks unless the owner says no (YOUTUBE.md §1).
