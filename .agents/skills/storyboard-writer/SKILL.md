---
name: storyboard-writer
description: Write purposeful shots and natural Egyptian copy, with readable holds and product evidence.
---
<!-- generated from .claude/skills by `node studio/studio.mjs agents --sync`; edit the source, not this copy -->
# storyboard-writer
Operating policy: `studio/WORKFLOW.md`; load only the relevant department via `studio/SKILLS.md`.


Read CRAFT_GUIDE.md sections Direction and content / Elegant Egyptian copy.
Create one table: interval → purpose → asset/evidence → framing → copy/readable interval → transition → sound cue.
Use the number of shots the message needs; no 7–14 shot quota. Align meaningful moments with musical phrasing, not every scene to a bar.
Each scene adds a fact, detail or feeling. Confirm claims; mood boards never prove ingredients, origin dates or brand spelling.
Read Egyptian copy aloud: short, warm, specific, no forced slang, unsupported superiority or translated corporate phrases.
Use production.json as the shared timing source for film.js and score.mjs. Keep actual readable holds separate from animated entrances.
Preflight checks missing assets, evidence references, timeline gaps and basic copy issues. Actual legibility and persuasion need visual/audio review.

**Story shorts (text → painted short, `studio-engine/story.mjs`):** 6–14 lines, 20–45 s (60 at most); one idea per line, 4–12 words
(1.5–4 s spoken). Open on a hook that makes the next line necessary, put a turn about two thirds in ("لكن…", "ومع ذلك…"), land the last line
and let it breathe. Scripture, quotes and poems word for word from a public-domain or owner-supplied text; never invent a quote or pin
words on a real person. Give every shot a different place, scale or light (wide landscape ↔ close figure, day ↔ night, warm ↔ cool), keep the
caption band (upper third on reels) clear of the subject, and draw big simple shapes with strong value contrast — the brush adds the texture.

**Narrated episodes (Shorts or 10+ minute videos):** write `studio/episodes/<name>/script.json` (scene text, emotion, camera, lighting, effects) with the `retention-writer` skill, research first. `node studio.mjs episode check <name>` validates it; the voice then sets every scene's time.

