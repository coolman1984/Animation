---
name: retention-writer
description: Write an episode's script.json for retention — research and fact sheet first, a 3-second paradox hook for Shorts, promise confirmation plus an open loop for 10+ minute videos, nested open loops, pattern interrupts, zero fluff at the right words per second — then check it with node studio.mjs episode check. Use when writing or reviewing any narrated Short or long YouTube episode.
---
<!-- generated from .claude/skills by `node studio/studio.mjs agents --sync`; edit the source, not this copy -->
# retention-writer
Contract and commands: `studio/EPISODES.md` (schema `studio/templates/script.schema.json`, example `studio/episodes/example-honey/`).
Source of the rules: `docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md` §2. The code measures them (`lib/episode.mjs` `retention()`); you write them.
For production, the same `script.json` feeds THE FACTORY (`studio/FACTORY.md`): give each scene `shots[]` (kind still|plate|number|sketch|title; later shots cut `on` a word of the line) and the episode a `factory` block (assets, look, sound); `node studio/studio.mjs factory check <name>` adds the factory gates. `voice.gap` (~0.6 s) gives calm explainers a breath between lines.

## 0. Research before a single line
- Write `studio/episodes/<name>/research.md` first: facts, numbers, strange specific details, each with a source.
- Copy every fact into `script.json` `facts` (`id`, `claim`, `source`). A scene that states a number lists its fact ids.
- The best paradoxes and jokes come from real, precise details (a depth, a date, a weird number), never from adjectives.
- No source, no claim. Do not invent quotes or pin words on real people.

## 1. Hook (information gap)
- **Short:** scene 1 has `beat: "hook"`: a paradox in under 3 seconds (≈ 10 words at 3.5–4 words/s). No greeting, no "in this video".
  Then escalate fast → `pivot` → `twist`. Example shape: «فيه أكل عمره تلات آلاف سنة، وتقدر تاكله النهارده.»
- **Long (10+ min):** set `promise` (what the title and thumbnail promise). Confirm it in the first 15 s with a `promise` or `hook` beat,
  and open the main question (`loops[]` with `main: true`) that is answered only in the last quarter.

## 2. Nested open loops (flat retention curve)
- Before you close a loop, open the next one: every loop except the last must have another loop already open when it closes.
- Write them in `loops`: `{ id, question, opens: <scene>, closes: <later scene> }`. The check names each loop that closes with nothing open.

## 3. Pattern interrupts
- **Short:** a visual or sound change every 2–4 s. **Long:** a new angle, light or graphic every 10–20 s.
- Changes come from scene-to-scene differences in `camera` (shot / move / angle) and `lighting`, an explicit `interrupt`,
  or `effects` placed on a spoken word (`"on": "المية"`) or at a time inside the scene (`"at": 0.5`).

## 4. Zero fluff, pace, pauses
- Cut greetings, "without further ado", "as we all know", «بدون مقدمات», «في الحقيقة». The check lists the ones it finds.
- Pace: Shorts 3.5–4 words/s, long 2.5–3 words/s (measured on the real voice once it exists).
- `pauseBefore` ≈ 0.4 s, and only before a surprise (`twist`, `pivot`, `reveal`, `payoff`). Longer is dead air.

## 5. Direct every scene
Each scene: `text`, `emotion` (what the viewer feels), `camera` {shot, move, angle}, `lighting` {key, color}, `effects`.
Follow the emotional arc line by line with `voice.performance` (voice-director). Give the thumbnail its own spec (≤ 3 words, ≤ 3 elements).

## Loop
1. `node studio.mjs episode check <name>` until it prints no `!` lines (estimated timing).
2. `node studio.mjs episode build <name>`: voice → `words.json` → `timeline.json` → thumbnail (add `--lipsync` for talking characters).
3. Read the retention lines again: they are re-measured on the real voice durations. Fix the words, not the timings.
4. Listen to `takes/<name>/audio/voiceover.wav` before calling the script done; the check cannot judge if a hook is actually surprising.
