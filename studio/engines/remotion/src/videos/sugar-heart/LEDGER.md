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

## V2 — final: cut on billy's visual kit (2026-12-05)
Grok's review (7/10 visually; "don't publish as is"): the sandpaper image implied sugar scratches the wall; the heart link came late; the ending
promised too much and showed the artery instantly normal; the end card ran ~3 s alone. The owner: "the graphics are very weak, the direction is
weak" → then "billy's work is enough; learn to do like him; Blender is not required".
- Script = billy's suggested VO (`voice/script.txt`; v1 in `script-v1.txt`, the interim Blender script in `script-v2-blender.txt`), Kokoro speed 0.92,
  0.6 s gaps; film = voice + 1.8 s (769 frames, 25.6 s).
- Picture (billy's edit plan, Inbox `shared/2026-12-05-sugar-heart/visual-upgrade/EDITORIAL.md`): heart key art from frame 0 (2 % push) with the
  title; artery cutaway → blood flow (his procedural Blender plates, "medical illustration" tags); ×2 grains over the blurred heart ("vs. people
  without diabetes · Source: CDC"); real Pexels footage (plate, movement) with "Daily habits" labels; takeaway on the warm walk. Hard cuts,
  no flashes, no sugar inside the body, no plaque animation, no instant "healed" artery.
- Sound: scrape and monitor beeps removed; heartbeat lower (under the voice); water under the artery; MacLeod end-aligned; riser + hit on ×2.
- Tried and set aside: our own Blender shots (`blender/`: BodyParts3D heart, plaque cutaway, nerves; bpy 4.5 + Cycles CPU ≈ 7 s/frame at
  540×960). Kept as a tool, not in the film.
QA: 7 stills at half scale; full render; YouTube pack every check PASS after `--fix` (−13.8 LUFS). Delivered
`studio/out/sugar-heart/sugar-heart.youtube/sugar-heart-youtube.mp4`; copy in Inbox `shared/2026-12-05-sugar-heart/final/`.
