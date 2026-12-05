# LEDGER — جسر سقط من المشي (bridge-ar), first Arabic cartoon Short (2026-12-05)

Owner request (2026-12-05): "اعمل أول شورت كرتون عن حكاية الكوبري بالعربي … الصوت … edge text to sound as a man".
Shape: YouTube Short, 1080×1920, 30 fps, ~77 s, Arabic male narration + burned-in Arabic captions.

## Sources and licences
- Picture: upstream `toolkit/claude-animated-shorts/templates/bridge/` (MIT, Mr omi / mromidev, commit e3b817b), copied here unchanged except:
  frame remap (`remap.ts`, every `useCurrentFrame` → `useSrcFrame`), the flash index floor for fractional frames, and a `post.composer` A/B toggle.
  Kenney GLB props (CC0) are absent: kenney.nl is blocked from the cloud session; `world.ts` falls back to null (fewer trees/stalls).
- Music + SFX: the upstream original march and SFX synths (`templates/audio/`, MIT) rendered on the source timeline, then remapped per section
  with ffmpeg `atempo` so footfalls stay on the picture. **Openverse first was attempted and is blocked** (api.openverse.org: proxy 403) — house rule
  fallback to synthesis applies.
- Voice: Piper `ar_JO-kareem-medium` via sherpa-onnx 1.13.8 (offline; model from the sherpa-onnx GitHub releases). Edge TTS
  (`ar-EG-ShakirNeural`) was the owner's suggestion but speech.platform.bing.com is blocked here and the network change was declined.
  sherpa-onnx 2.x dropped the espeak frontend for this model ("phoneme_codepoints is empty"): pin `sherpa-onnx<2`.
- Font: Cairo (OFL, `public/fonts/OFL-Cairo.txt`).

## Facts (Wikipedia, "Broughton Suspension Bridge")
12 April 1831, Salford; 74 men of the 60th Rifle Corps marching in step; the deck vibrated, some whistled and stepped harder; a stay-chain bolt
failed and one end fell into the shallow River Irwell; nobody killed, about 20 injured; the British Army then ordered troops to break step on bridges.
Script lines say only these facts ("قبل مئتي سنة تقريبا" = 1831).

## Craft decisions
- Script: own Arabic text (fully voweled MSA for the TTS), the same beat formula: paradox hook → escalation → snap → twist ("لحسن الحظ… ولسوء الحظ") → "السر؟" pivot → swing analogy → rule → loop-y ending.
- Timing: each upstream section is stretched to its spoken line (0.94–1.52×, fractional source frames = smooth slow motion, no repeated frames).
- Captions: ≤ 4 words a chunk, timed by letters within each line (no forced alignment), y 1090–1250 inside the Shorts band, 78 px Cairo 900.
- Build: `tools/build_audio.py` (voice, remap.json, captions.json, mix.wav) → render via `node studio.mjs remotion BridgeAr` → mux → `node studio.mjs youtube … --fix`.

## Known limits
- Voice is Levantine/MSA Piper quality, not Egyptian and not studio grade: swap for Edge/ElevenLabs on the owner's PC by replacing `voice.wav` and re-running build_audio with the new line lengths.
- Story and picture are the upstream author's example film retold in Arabic; credit Mr omi in the description. Next shorts should be our own stories.
