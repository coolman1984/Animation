# Audio-first production clock

This is the delivery stage for the existing Animation studio, not a new studio. It uses the existing episode schema, retention checks, local Whisper adapters, FFmpeg renderer/measurement utilities, and audio mastering. Build feature shots in the existing Remotion project, Blender, Manim, or a camera; export silent plates. The assemble-and-mix path has no Remotion, browser, CUDA, network or paid-service dependency at render time.

## Working sequence
1. Write `research.md` first with sources, nuance, and uncertainty. Write `script.json` using `studio.episode/1` (see [Episodes](EPISODES.md)). Keep Arabic and English takes in separate episode folders. Target story cadence, not a fixed number of words per second. Use the camera, look and palette from the episode brief when authoring each plate; the assembler does not synthesize a Blender scene from that metadata.
2. Record separate PCM WAV takes, one per scene. No cloud upload is required. For English, use the repo's existing Kokoro provider and a licensed voice preset (e.g. `am_michael`); setup and model location are in [Voice Studio](VOICE_STUDIO.md). For Arabic, a recorded Egyptian narrator is the most dependable route. An optional local adapter for Chatterbox 0.1.7 is in `pipeline/narrate-ar.py`; Arabic is supported, but dialect and pronunciation must be reviewed. It uses the model's stock voice or a synthetic Kokoro audio reference, never a celebrity clip. Install only into a project virtual environment; review [Chatterbox code and model rights](https://github.com/resemble-ai/chatterbox) and [Kokoro model card](https://huggingface.co/hexgrad/Kokoro-82M) for the exact checkpoint used. Keep WAV takes and ML weights out of public git.
3. Export image/video/Blender plates, a dedicated thumbnail (optional), and any music, ambience, and sound effects. Record source URL, author, rights/evidence, and SHA-256 for **each** asset, including narration and fonts. Human checks the license before setting `approved: true`. An original asset can use an `original:...` source. No asset is fetched, licensed, or approved by the pipeline. If an asset is changed, re-review and update its hash.
4. Align to the actual narration, preflight, and then render. QA sheets sample the source framing before full encoding; inspect the rendered frames too for text size, color, and overlaps. Exact spoken-word anchors control cuts, sound effects, and callout timing. No silent fallback from missing or ambiguous cues. Measured audio duration controls shot length, not the script's word count. Real ASR timestamps are recognizer estimates from the audio, not sample-level truth about phoneme onsets; review by ear. To edit a take, change script/WAV, re-align, and rebuild.
5. Watch/listen to the exact export on a phone and desktop, check captions and rights/claims, and sign off only then. Timing mismatches, estimated timing, and demo sources cannot clear the release checklist. Never upload approval-less exports. Human approval does not guarantee YouTube eligibility or absence of claims.

```sh
cd studio
npm run produce -- align /path/to/episode --out=/path/to/episode/audio/words.json --model=/path/to/faster-whisper-model
npm run produce -- check /path/to/episode
npm run produce -- review /path/to/episode --out=/path/to/review-v1
npm run produce -- build /path/to/episode --out=/path/to/render-v1
npm run produce -- check-release /path/to/render-v1 --approval=/path/to/human-review.json
```

Use Node 22+ and FFmpeg/FFprobe with libx264 and FreeType/drawtext for callouts; use FFmpeg with FriBidi/HarfBuzz for Arabic shaping. Whisper and a compatible Python/model installation are needed only for alignment, not review/render. Set `STUDIO_PYTHON` to the venv's Python. Use `--backend=whisper.cpp` with its local binary and model if you prefer. `align` never replaces a previous word file. Manual or forced word timings use the same schema and must reference the exact text and WAV SHA-256 in the ASR output. Review audio before manually correcting any words. A change of text without a corresponding recorded and checked take is not allowed. `--estimate` only produces timing for a draft, not a publishable cut.

### production.json sidecar (shape)
```json
{
  "schema": "studio.production/1",
  "fps": 30,
  "words": "audio/words.json",
  "font": "font",
  "thumbnail": "cover-image",
  "assets": {
    "voice1": {"file":"audio/line-01.wav","kind":"audio","creator":"Narrator","source":"recorded:local session","license":"original","approved":true,"sha256":"replace with 64 hex characters"},
    "plate1": {"file":"media/hook.mp4","kind":"video","creator":"Producer","source":"original:Blender shot","license":"original","approved":true,"sha256":"replace with 64 hex characters"}
  },
  "scenes": {
    "hook": {
      "voice":"voice1","tail":0.15,"chapter":"Introduction",
      "shots":[{"asset":"plate1","fit":"cover","crop":[0.5,0.4]}, {"asset":"plate2","on":{"word":"result","occurrence":2}}],
      "events":[{"type":"callout","text":"The result","on":{"word":"result","occurrence":2},"duration":1.4}]
    }
  }
}
```
Declare all additional assets in the manifest. First shot starts with the scene; later shots use a unique spoken word or a 1-based occurrence. A scene can have music and ambience beds with `{asset,gain}`, falling back to episode-level beds. The SFX event uses `{type:"sfx",asset,on:{word},gain}`. Audio beds are mixed under the voice, music ducking is automatic, and cues remain aligned at a 48 kHz sample clock. An optional `tail` holds the scene after narration. Use `hold:true` only for a deliberate held final frame of short footage. Stills can use `motion:"push"`; use the source engine for 3D camera moves, easing, DOF, FX, color and secondary motion. For intentional static brand footage, leave `motion:"none"`.

### Outputs and QC
- Portrait Short: 1080 × 1920, up to 180 s; 30 s is a creative target, not forced by discarding narration. Long-form: 1920 × 1080, longer than 600 s. Use separate authored scripts/cuts rather than auto-cropping the same edit. Clips are encoded individually, then joined; video and audio sample count checks enforce the compiled clock.
- Timing JSON, word file, preflight sheets, H.264/AAC export, SRT/VTT, still thumbnail, suggested chapters when chapter timings are valid, credits, and technical report. The mix target is our house target near −14 LUFS, not an official YouTube requirement. Final AAC is measured and true-peak checked. The renderer does not silently repair pacing or replace footage. There is no automatic upload.
- `human-review.json`: `{ "videoSha256": "...", "reviewer": "name", "reviewedAt": "ISO timestamp", "watch": true, "listen": true, "scriptAndFacts": true, "assetRights": true, "captionAndDisclosure": true }`. The command checks the exact hash and affirmative checklist, not an electronic signature or a guarantee about hosting-platform decisions.
- Remotion terms are [source-available / conditional](https://www.remotion.dev/docs/license/faq); check team and use-case before using it to create plates. Blender output does not automatically grant rights to third-party textures/models. [YouTube's monetization policy](https://support.google.com/youtube/answer/1311392?hl=en) requires original, authentic contribution; it does not specify a 40% template rule or grant immunity for human narration.

### Exercise without recordings or paid services

```sh
node pipeline/demo.mjs short /path/to/new-short-demo
npm run produce -- build /path/to/new-short-demo --allow-demo --out=/path/to/new-short-export
node pipeline/demo.mjs long /path/to/new-long-demo
npm run produce -- build /path/to/new-long-demo --allow-demo --out=/path/to/new-long-export
```

These fixtures contain a test tone, not narration, and deliberately repeat color plates. They are only for checking mux, clock drift, profile geometry, and duration. The long fixture is 10 minutes 20 seconds. Do not post either result.

## Editorial review: don't mistake export checks for a compelling video

The most effective changes in [the reviewed Sugar & Heart recut](https://github.com/coolman1984/Animation/pull/58) were editorial, not technical. Show a recognizable subject and one short question in the first frame; answer it in stages. Give the meaningful number a real shot with the comparison group beside it. Use a distinct look when moving from explanation to real-life action; finish on the action, not a branded tail.

In `production.json`, set `burnCaptions: true` for short phrase captions alongside the sidecars, and add an `editorial` object:
- `question`, `subject`, `contrast`: one question, what the first frame must show, and where visual contrast comes from.
- `beats`: named scene IDs for `hook`, `mechanism`, `stakes`, `hope` (Shorts), `action`.
- `stat`: optional `{factId, comparedWith}` linking the key number to the sourced fact and on-screen comparator.
- `holds`: only intentional exceptions longer than five seconds, recorded as `{scene,asset,reason}`.

A scene can show a frame-zero question with `{type:"callout",treatment:"hook",atStart:true,text:"One opening question?",duration:3}`. A statistic uses `{type:"callout",treatment:"stat",text:"×2",context:"vs people without diabetes",on:{word:"twice"},duration:3}`. Use `treatment:"label"` with `atStart:true` for readable illustration labels. The report flags missing hooks, repeated adjacent shots, uncontextualized statistics, late narration, unexplained long holds, and post-voice dead time. These flags are editorial actions, not findings about actual audience-retention curves. If a hold earns its time, explain why. Review the **frame-zero still** and the burned-caption layout on a phone; do not use auto-QA as a substitute for a good cut.

**Voice casting precedes the full render.** Make a dry 5–10-second audition for each language; a listener checks the exact opening and the hardest words for register, natural phrasing, pronunciation and pacing. Record the approved performer or checkpoint and confirm their rights. AI can sound natural, but a synthetic take is not a human recording. Do not try to fix an unnatural performance by pushing compression or a louder bed. Once approved, record at native pace, align again, and add music/effects after the score-free spoken take works.

In the manifest, record a human audition review for the exact narration WAVs: `voiceReview: {reviewer, voiceSha256: [ ... ], naturalPacing: true, pronunciation: true, rights: true}`. Changing the voice or its WAV invalidates this approval and requires review again.
