# LEDGER — "Sugar and your heart" (sugar-heart), 30 s English Short — FINAL with real media (2026-12-05)

Owner (2026-12-05): "start with a quick draft and the free voice" for the plan in `docs/studio/plans/sugar-heart-short.md`.
Shape: YouTube Short 1080×1920, 30 fps, 30.0 s (900 frames). Draft rendered at half size (540×960) — not a finished film.

## Sources and licences
- Voice: Kokoro v0.19 (Apache-2.0 model) via sherpa-onnx 1.13.8, speaker `am_michael` (sid 6), speed 1.0, offline; model from the
  sherpa-onnx GitHub releases (`studio/models/kokoro-en-v0_19`, not in git). AI voice: say so in the YouTube description.
- Score + SFX (final): real recorded media from `public/sugar-heart/audio/` (credits table: `public/sugar-heart/CREDITS.md`):
  one lub-dub cut from modusmogulus' stethoscope heartbeat (CC0) placed on every beat of the score, Rvgerxini's scrape (CC0) on the
  beats of scenes 2–3, Daen23's water (CC0) under the artery, one beep from Benboncan's monitor (CC BY 4.0) steady → skipping → steady,
  Kevin MacLeod "Comfortable Mystery 2" (CC BY 4.0) end-aligned so its closing phrase lands on the end card, ducked −5 dB under speech.
  Riser + low hit on ×2 and the good-news bell stay synthesized. Openverse first was tried and is blocked from the cloud (proxy 403);
  the media came through the AI mailbox from billy (`inbox/claude/2026-12-05-billy-sugar-heart-assets-ready.md`).
- Fonts: Inter, Geist (OFL, `public/fonts/`).
- Photos (Unsplash License): Daniel Kraus (sugar, opening 1.5 s, dissolves into the 3D sugar), Haewon Oh (walk), Mike Kenneally
  (plate), Sweet Life (meter, no reading shown). Walking photo = general activity imagery, implies nothing about anyone's health.
- YouTube description must carry the CC BY lines in `public/sugar-heart/CREDITS.md` plus "AI voice".

## Facts on screen (only these)
- High blood glucose damages blood vessels and the nerves that control the heart and blood vessels (NIDDK).
- People with diabetes are twice as likely to have heart disease or a stroke (CDC).
- "About a hundred thousand beats a day" — common AHA figure; confirm the page before the final.
- "Sandpaper" is a metaphor: the artery scene is labelled "Illustration". End card: not medical advice, sources CDC/NIDDK.

## Vision brief (VISION_3D_AND_MOTION.md)
Cutaway used (scene 3/5 vessel cross-section with the nerve around it); ghosted interior used (camera inside the artery, scene 2);
exploded/reassembly: the ×2 assembles from sugar grains; working parts: heartbeat drives every scene. Cinematic: slow push-ins, cuts on beats.

## Draft QA
Two still rounds (8 + 7 frames): first round the heart and vessel overfilled the frame and ×2 hid the label → camera and scale fixed.

## Final QA (2026-12-05)
Real photos checked in stills (frames 20, 45, 640, 700): sugar opener readable under the caption; three cards cover-cropped with a slow push.
Full-resolution render, bt709 re-encode, YouTube pack `--fix` (−14 LUFS). Delivered `studio/out/sugar-heart/sugar-heart.youtube/sugar-heart-youtube.mp4` (render 143 s at full size; pack: every check PASS after `--fix`, −13.9 LUFS / −2.4 dBTP).

## V2 — after Grok's review and the owner's "graphics are very weak, direction is weak" (2026-12-05)
Grok's review (7/10 visually; "don't publish as is"): the sandpaper image implied sugar scratches the wall; the heart link came late; the
ending promised too much ("protects every single beat") and showed the artery instantly normal; end card ran ~3 s alone.
Changes:
- Script rewritten (`voice/script.txt`; v1 kept as `script-v1.txt`): opens on the heart ("…the blood vessels your heart depends on"),
  "over time … plaque can build up and narrow them", nerves, "twice as likely" (people with diabetes vs without, CDC link in the description),
  "Managing your blood sugar can help lower that risk over time", "Check your number. Talk to your doctor." Film = voice + 1.3 s (832 frames).
- Picture: the owner's reference (billy's AI key art) as a 2.6 s hook, then a real anatomical heart rendered in Blender 4.5 Cycles from
  BodyParts3D meshes (CC BY-SA 2.1 JP: heart wall, aorta + arch branches, vena cava, coronaries; AO-driven fat in the grooves, AgX Punchy);
  billy's artery cutaway, then our cutaway where plaque grows and red cells slow ("Over the years · illustration"); gold nerve threads that
  dim while the ECG skips; ×2 over billy's blood flow, blurred; real Pexels footage (plate, movement) with "Daily habits" labels; the meter photo
  with "Check your number. / Talk to your doctor." Hard cuts, no white flashes; no sugar particles anywhere inside the body.
- Sound: scrape removed (it sold the wrong mechanism); water under scenes 1–2; heartbeat and monitor as before.
- Blender: `blender/heart_lib.py` + `blender/shots.py` (bpy 4.5 wheel in a Python 3.11 venv; EEVEE needs a GPU/EGL here, so Cycles CPU
  16 spp + OIDN at 540×960 ≈ 7 s/frame on 4 cores; only the frames the edit uses are rendered: A 75–155, B 85–155, C 0–109).
