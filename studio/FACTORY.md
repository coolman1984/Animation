# FACTORY — the one production line (PROPOSAL, 2026-12-05, waiting for the owner's yes)

Owner (2026-12-05): "We need ONE factory, ONE production line we agree on and keep improving, so everything else is built on it or around it."
Today the studio has six ways to make a film (composer `film.js` + `make.mjs`, Studio Engine `spec.json`, `story.mjs`, episodes `script.json`,
Remotion, Motion Canvas). Each film improved a different one, so nothing compounds. This file proposes the single line. Once the owner
agrees, `AGENTS.md` points here first and every new film goes through it; the other engines are frozen (kept, not extended) and their best
parts are ported into the factory one by one.

## 1. The line (one command per stage, one folder per episode)
```
episodes/<name>/                      DATA ONLY (committed)
  research.md                         facts first, each with a source link and its comparison group
  script.json                         the contract: scenes (text, beat, shot kind, camera, light, sound cues on WORDS, assets)
  assets/                             licensed media + CREDITS.json (Openverse → local sfxlib → mailbox agents)
engines/remotion/src/factory/         THE ENGINE (committed, tested, improves every episode)
  shots/                              one component per shot kind (below), all f(frame), seeded noise only
  camera.ts  light.ts  post.ts        living camera, light per story beat, grain/vignette/LUT stack
  captions.tsx  safe.ts               caption chunks from words.json, safe-zone layout
takes/<name>/                         BUILD OUTPUT (never committed): voice, words.json, timeline.json, stills, drafts, final, pack
```
| Stage | Command (to build) | Gate that must pass before the next stage |
|---|---|---|
| 1 Research + script | `factory check <ep>` | every fact sourced; hook ≤ 3 s; no greeting; wps 2.3–3.0; no over-promise words |
| 2 Voice = the clock | `factory voice <ep>` | Kokoro/Piper (commercial-safe), dead air trimmed, words.json + timeline.json written |
| 3 Stills sheet | `factory stills <ep>` | one frame per shot + every caption; numeric checks: safe zone 100 %, black floor, no empty frame |
| 4 Draft proxy | `factory draft <ep>` | 540×960, full length, mixed sound: watch for rhythm and story (minutes, not an hour) |
| 5 Final | `factory final <ep>` | full size; loudness −14 LUFS / ≤ −1 dBTP; BT.709 yuv420p; no frozen run > 1.5 s; credits complete |
| 6 Pack + review | `factory pack <ep>` | YouTube pack (title, description with sources + CC BY + AI labels, thumbnail); one outside review (Grok) |
Every film, every model, the same six stages. A failed gate sends the work back to its own stage, never forward.

## 2. Shot kinds (the vocabulary — new kinds are added to the engine, never written ad hoc inside an episode)
`still` (photo/key art + living camera) · `plate` (video clip: footage or a Blender/3D render) · `three` (live 3D scene, R3F) · `number`
(a figure built from particles, like ×2) · `sketch` (hand-drawn chart/map/diagram, Rough.js) · `card` (habit/label card over a shot) · `title`.
An episode may add ONE custom component in its folder when no kind fits; if it works, it graduates into `shots/` for the next episode.

## 3. House rules baked into the engine (from what our own films proved)
- **Determinism:** every value = f(frame); `random(seed)` only; no `Math.random`, clocks or `useFrame(delta)`.
- **Voice drives the edit:** shots start ~0.25 s before their line; a visual hit lands 2 frames before its word; sound hits 3 frames before the picture.
- **Living frame:** no still frame without a 1–4 % push or a slow seeded drift; one point of focus at a time; elements enter staggered (bg → hero +4 f → text +10 f).
- **Cuts are chosen per film, not by dogma:** explainers/medical = clean hard cuts (billy/Grok review); story Shorts = camera glides 20–25 f with slow-in/slow-out.
- **Light follows the story:** warm build-up → cool at the pivot → warm resolution; no pure #000 (black floor ≥ 4 % luminance) unless a shot's subject needs it.
- **Post stack order:** ink/outline → depth blur → subtle bloom → grade + vignette + 2–3 % grain.
- **Sound, five buses:** voice (trimmed, clear) · ambience (−28 dB) · foley/UI (pitch ±5 % per repeat) · hits (optional 0.3 s silence before a reveal) ·
  music (ducked 8–12 dB under speech, not 20) → −14 LUFS.
- **Honesty:** no picture that teaches a wrong mechanism; label illustrations and AI images; numbers with source + comparison group.
- **Safe zone (Shorts):** text inside x 105–875, y 220–1500 on 1080×1920.

## 4. How it keeps improving (the part that makes it a factory)
- After each episode: every caught mistake becomes either an engine fix + test, or one line in `FACTORY_LESSONS.md` (numbered, dated).
- Reference study ("make it like channel X") produces numbers in `style_bible.json` (cut rhythm, camera speed, colour, wps, music level), never adjectives.
- Big improvements are split by FILE ownership (camera / world / characters+captions / light+post) so parallel work never collides.
- At most two correction rounds per episode, then DONE or BLOCKED (existing rule).

## 5. What happens to the other engines
Frozen, not deleted: Studio Engine (kinetic-type ads), `story.mjs` (painted story shorts), composer `film.js`, Motion Canvas. They stay runnable for old
films. When an episode needs one of their looks, that look is ported into a factory shot kind (e.g. the painted brush pass → `plate` from the old engine first,
native later).

## 6. Build order once agreed (Shorts first)
1. `factory` command + stages 1–2 on the existing episode code (`lib/episode.mjs`, voice, words, timeline).
2. Shot kinds `still`, `plate`, `card`, `title`, `number`, `sketch` from the sugar-heart and SketchProof code; captions + safe zone.
3. Stages 3–6 with the numeric gates (stills metrics, draft proxy, final checks, pack).
4. Rebuild "Sugar and your heart" from `script.json` alone as the acceptance test: same film, no hand-written timing.
5. Then `three` (live 3D) and the reference-study → `style_bible.json` tool.
