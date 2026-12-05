# EPISODES — script.json, voice-first timing, lip-sync and the 3D thumbnail

Built from the owner's guide ([`docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md`](../docs/studio/CODE_DRIVEN_STUDIO_GUIDE.ar.md)): the episode is data,
the voice is generated first and becomes the clock, and the picture code reads JSON instead of hand-typed seconds.
Skill: `retention-writer` (writing), `voice-director` (voice, lip-sync), `thumbnail-poster` (thumbnail).

```text
studio/episodes/<name>/               committed: the episode is data only
  research.md                         facts first, each with a source
  script.json                         the contract (schema: templates/script.schema.json, "studio.episode/1")
studio/takes/<name>/                  never committed: everything the build makes
  audio/lines/<scene>.wav             one voice line per scene (+ <scene>.words.json)
  audio/voiceover.wav                 the lines placed on the film clock
  audio/words.json                    every word with start/end in film seconds (estimated inside the real speech)
  audio/timeline.json                 scene start/end (+ startFrame) from the REAL voice durations, with camera/lighting/effects
  audio/lipsync.json                  Rhubarb mouth cues on the film clock (--lipsync)
  output/thumbnail.png                1280×720 3D thumbnail scene
  episode.json                        what was made, voices used, fallbacks, retention report
```

## Commands (from studio/)
```bash
node studio.mjs episode check example-honey          # schema errors (✗) and retention warnings (!) on estimated timing
node studio.mjs episode build example-honey          # voice + words + timeline + thumbnail (add --lipsync for talking characters)
node studio.mjs episode build <name> --voice --final # voice only, commercially cleared voices only
node studio.mjs thumbnail example-honey              # thumbnail only → takes/example-honey/output/thumbnail.png
node studio.mjs lipsync takes/x/line.wav --lang=ar   # mouth cues for any WAV
node studio.mjs setup kokoro                         # local English narrator voices (Apache-2.0, ~130 MB model, git-ignored)
node studio.mjs setup lipsync                        # Rhubarb Lip Sync 1.14.0 (MIT, ~85 MB, git-ignored)
node studio.mjs setup gpu                            # three.js for the thumbnail scene
```

## The contract (`lib/episode.mjs`)
`validateEpisode(ep)` returns one readable reason per problem; `episode check` prints them.
- **Top level:** `schema: "studio.episode/1"`, `title`, `format: short | long`, `language: ar | en`, `dialect`, `fps`, `research` (file),
  `voice` (`voice` id / `provider` / `performance` for every scene), `facts[]` (`id`, `claim`, `source`), `loops[]`, `scenes[]`, `thumbnail`.
  Long episodes also need `promise` (what the title and thumbnail promise).
- **Scene:** `id`, `beat` (hook, promise, escalation, pivot, twist, body, reveal, payoff, cta), `text` (narration), `emotion`,
  `camera` {`shot`, `move`, `angle`}, `lighting` {`key`, `color`}, `effects[]` ({`type`, `on`: a spoken word | `at`: seconds into the scene, `name`}),
  `interrupt`, `pauseBefore` (seconds of silence before the first word), `facts[]`, optional per-scene `voice` / `language`.
- **Dead air:** every generated line is trimmed (`voice.tighten`, default on: lead/tail to 0.08 s, pauses over 0.6 s squeezed to 0.6 s; `false` keeps raw takes; or `{threshold, keepEdge, maxPause}`).
- Cross-checks the JSON Schema cannot express: loop and fact ids exist, a loop closes after it opens, an effect's `on` word is in the text.
- Editors get completion from `"$schema": "../../templates/script.schema.json"`; `test/guide-gaps.test.mjs` keeps the schema and the validator in step.

## Retention rules, measured (`retention()`)
| Rule (guide §2) | What the check measures |
| --- | --- |
| Paradox hook (Shorts) | scene 1 is `beat: hook`, lands in under 3 s, no greeting; hook → escalation → pivot → twist present |
| Promise + open loop (long) | a `promise`/`hook` beat by 15 s; the main loop opens by 15 s and closes in the last quarter |
| Nested open loops | every loop but the last closes while another loop is open |
| Pattern interrupts | longest stretch without a camera/light change, interrupt or effect: Shorts ≤ 4 s, long ≤ 20 s |
| Research first | facts exist; scenes with digits reference a fact |
| Zero fluff | filler phrases (Arabic + English) are listed by scene |
| Pace | words per second on the real voice: Shorts 3.5–4, long 2.5–3 |
| Dramatic pauses | `pauseBefore` only before twist/pivot/reveal/payoff, about 0.4 s |
Before a voice exists timing is estimated from word counts; `episode build` re-measures on the real durations (`metrics.timing: voice`).
The check measures structure; whether a hook is actually surprising is a listening judgement.

## Audio drives code
`episode build` generates one line per scene (`lib/voice.mjs` `generate()`), then `timeline(ep, durations)` places the scenes back to back
(each `pauseBefore` before its first word). Film code reads `timeline.json` and `words.json`: an effect on «المية» fires at that word's
`start`, so editing a sentence moves every hit with it. `lib/wordtime.mjs` makes the word times: syllable-weighted inside the audible span
it measures from the WAV (`speechBounds`), with pauses at punctuation. They are labelled `estimated`; for frame-exact hits run
`node studio.mjs captions` or `tools/live.py align` on the line and use its real times. `lib/transcript.mjs fromLive()` reads both.

## Lip-sync for characters (`lib/lipsync.mjs`, `lib/mouth.js`)
Rhubarb Lip Sync (MIT) turns each voice line into mouth cues (shapes A–H and X). English uses PocketSphinx with the line's text; Arabic and
every other language use the phonetic recognizer (Rhubarb has no Arabic dictionary). `lipsyncScript()` merges the lines on the film clock.
In film.js (browser), import `lib/mouth.js`:
```js
import { parseCues, mouthPose, drawMouth, mouthPath, mouthAt } from '../lib/mouth.js';
const cues = parseCues(lipsyncJson);                       // loaded in init()
render(t) { drawMouth(ctx, mouthPose(cues, t), { x: 540, y: 1180, size: 90 }); }   // canvas 2D
// SVG: path.setAttribute('d', mouthPath(mouthPose(cues, t), { size: 90 }));  sprites: frames[mouthAt(cues, t)]
```
`mouthPose` crossfades into each shape over 40 ms; closed lips (A: M, B, P) land hard so consonants read.

## The 3D thumbnail (`lib/thumbnail.mjs`)
A dedicated Three.js scene rendered with the studio's Chromium at 1280×720 (guide §6): ≤ 3 words, ≤ 3 elements (first = hero; kinds sphere,
box, cylinder, cone, torus, pillar, coin, jar, crystal, arrow, or a CC0/own `model` .glb or `image`), a dramatic `angle`, palette with
text/stroke contrast ≥ 7 : 1. Hard warm key, coloured rim, vignette backdrop, real shadows; the words fill their half (Lalezar for Arabic,
Archivo for Latin, both OFL). After rendering it measures the 3D layer's luminance spread and mean and prints a note when it is flat or washed out.
`make.mjs` renders it on a final build when the film's config has `thumbnail` (the same spec) → `thumbnail-1280x720.png` in the take folder.

## Into THE FACTORY (`FACTORY.md`, `lib/factory.mjs`) — 2026-12-05
The same `script.json` is the factory's input. Added fields (schema `templates/script.schema.json`):
- `voice.lead` (s before the first word) and `voice.gap` (a breath between lines; `timeline()` adds them).
- scene `shots[]`: `{ kind: still|plate|number|sketch|title, src, on (a word of the line) | at (s), move, land, headline, tag, card, sub, note, value, bars }`
  and an optional `caption` with `/` breaks. Shots after the first cut on a word; they also count as pattern interrupts in `retention()`.
- top-level `factory`: `assets` (folder, relative to the episode, with CREDITS.md/json), `look` {bg, accent}, `disclaimer`, `sound` {music, beds, cues, duckDb}.
`node studio.mjs factory check <name>` runs `validateEpisode` + `retention` + the factory gates; `factory voice <name>` runs `buildEpisode` and writes the
frame plan and mix. Example: `episodes/sugar-heart/`.

## Downloads (`lib/download.mjs`)
`setup kokoro` and `setup lipsync` read a `download` list from `capabilities.json` (URL per OS, destination, a check file, licence) and
fetch into `studio/models/` and `studio/bin/` (both git-ignored); a `.source.json` beside each records URL, licence and date. `.tar.bz2`
uses the system tar or Python's tarfile when bzip2 is missing; `.zip` uses Windows tar, unzip or Python's zipfile. Nothing downloaded is committed.

## Licences checked (2026-12-05)
| Piece | Licence | Commercial | How it is used |
| --- | --- | --- | --- |
| Kokoro-82M weights (hexgrad) | Apache-2.0 | yes | downloaded by setup, never committed |
| sherpa-onnx runtime + Kokoro ONNX conversion (k2-fsa) | Apache-2.0 | yes | pip package + release download |
| Rhubarb Lip Sync 1.14.0 (DanielSWolf) | MIT; bundled deps BSD / MIT / Boost (its LICENSE.md) | yes; lip-sync data belongs to the user | release binary downloaded by setup |
| three.js | MIT | yes | `setup gpu` (already in the studio) |
| Lalezar, Archivo fonts | OFL | yes | already in `assets/fonts` |
Not added: Qwen3-TTS, Chatterbox, Magpie, Orpheus (heavier GPU stacks; add after a listening test), XTTS-v2, F5-TTS, VibeVoice, Fish Audio S2 Pro
(non-commercial, never). Real-ESRGAN 4K upscaling of finished videos is deferred by owner decision (stills: `lib/upscale.mjs`).

## Audio-first episode assembly

For measured narration, word-anchored cuts and effects, short and long profiles, and local delivery QC, see [the production clock](PRODUCTION_CLOCK.md).
