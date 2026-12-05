# CRAFT — what the studio has learned (short, specific, with numbers)

Timeless craft only. Dated technology and trend notes go to `TECH_RADAR.md`, never here (PLATFORM.md → knowledge layers).

## Film 2 — BALACONBAR 60 s Facebook ad (2026-10-01)
1. **Brand by frame 1 for free:** open on the product that carries the logo (cup at 1.5×) — no logo card needed; ABCD's "brand ≤ 5 s" is met at 0.0 s.
2. **Match-cut isolation** (fade world, keep the product pixel-locked) is the cheapest premium transition: 0.45 s, no new asset.
3. **`show()` must restore the element's own display.** Resetting to `''` turned flex lines into blocks and pushed every centred Arabic line to the right edge (preview 1).
4. **Callout space = anchorX − line − margin.** At 58 px "لبن جوز الهند" needs ~320 px; with the cup at x 715 / s 1.04 and a 140 px line it fits at 52 px.
5. **Photos: ≤ 1.5× upscale**, and clamp every camera to the image (`fill()`); centring on pearls near the bottom edge showed black until clamped.
6. **Ghost watermarks:** clip the wordmark off a background logo; "BALACON" peeking behind the product read as clutter.
7. **Aref Ruqaa** stacks some words above the baseline ("تستنى") — beautiful on short accents ("مستنياك.", "فيها حكاية."), wrong-looking on others; check every Ruqaa line at 1:1.
8. **Two stacked lines need ≥ 10 px between DOM boxes** — the overlap gate caught 5–9 px collisions on two pairs.
9. **Film grain is expensive to encode:** CRF 14 → ~26 Mbps (200 MB / 60 s). The 27 MB 2-pass share copy (3.4 Mbps) must be checked at 1:1.
10. **Render speed:** 4 Chromium workers on 4 cores ≈ 5 fps at 1080×1350 (60 s ≈ 6 min). Full make (3 versions + mastering) ≈ 11.5 min.
11. **Audio without ears:** spectrogram + per-stem waveforms + `lowpass=40,volumedetect`; FM Rhodes at 1:1 makes DC → high-pass 90 Hz. SFX bus needed ×2.6 to be audible next to the music.
12. **Dead air shows up in 6 fps strips, not in single frames:** the window draw started 0.8 s after the cut into a dark backdrop — moved to start 0.25 s *before* the cut.
13. **Dissolves between two different shots of a product must be pixel-matched on the logo**, computed per frame when the source is moving (swing rotation) — "approximately the same place" reads as a doubled cup to a strict eye (judge J2).
14. **Hold the camera still until a dissolve has finished**, then move. Moving during the dissolve re-introduces the double image (end card, J2).
15. **In a "chocolate café" ad, glossy brown spheres read as truffles**, not boba — pearls must be near-black, low shine, and never over the product.
16. **A mood visual of a different drink gets ≤ 2 bars** and should hand over to the real product on screen (swing → real cup).
17. **Independent judge rounds pay:** round 1 found 1 blocker + 5 majors that all 25 automatic gates passed. Gates catch numbers; only eyes catch "text on the logo" and "two cups".

### Reels (9:16) from the same film
18. **Design area in the middle, picture bleeds out:** the 1080×1350 design sits at stage y 285; every backdrop is a bleed div (y −285 … 1635 in design units) and every photo camera goes through `fill()` against that band. Cut-outs need no change.
19. **A 1600² photo can't fill 1080×1920 below 1.2×** — wide two-product framings crop on 9:16. Push in through transitions (portal: 1.04 → 1.26 while the arch opens) so coverage is reached by the time the frame is full.
20. **Safe band (Meta unified): x 65–1015, y 269–1248.** Texts moved up/in per scene; the end card was scaled 0.755 as one group instead of re-laying each element. The text gate now takes the safe rectangle per delivery.
21. **Variant code must not leak:** a regression run (stills vs the delivered master, PSNR) caught two 4:5 changes (an 8 px line move, backdrop clamps). Any shared-code edit → PSNR check ≥ 35 dB against the last master at 8 times.

## Showreels (2026-10-02)
22. **A showreel proves one skill per bar:** identity, easing, morph, systems, depth, kinetic type, finale — each on a 1.875 s bar at 128 BPM. Viewers read the index label, not a list of claims.
23. **Type scale is the biggest fidelity lever:** the critic scored ~65 % until cards filled 44–94 % of the frame width and letters changed width in a wave; structure and palette were already ~85 %.
24. **Measure text only while it is visible:** hidden cards measured 0 px and never appeared (`layout6`). Show → measure → hide.
25. **A tool can fail silently:** SVG `text` was not in the element helper's tag list, so the rotating ring vanished with no error. Verify new element types on a frame before building around them.
26. **Declare intent for gates:** an intentionally dark opening failed the black-frame gate; the fix was a tested `darkSpans` option, not loosening the gate.
27. **Check fixes on the exported mp4,** not the preview path; use a "deliberate non-defects" list so the critic does not re-report the iris rim or a mid-hit blur.
28. **Be honest about "exactly":** structural fidelity (order, timing, palette, type roles) is deliverable; pixel equality, source code and audio are not.

## Film 5 — BALACONBAR Beni Suef 25 s Reels ad (2026-10-02)
29. **A square photo cannot fill a 9:16 frame at 1.5×:** a 1600² photo gives only a 1280 px window for 1920 px. Cover the rest with a blurred 3.4× copy and fade the sharp window (macro cuts, `film5/film.js` montage).
30. **Decorative words hidden behind the product vanish:** swap stacked words one at a time above the product, and keep labels above any flying card (menu scene).
31. **Use marquee bands for the unsafe 35 % of a Reel:** the safe band stays clean while the top/bottom zones still carry motion; the owner's mixed image sets (misspelt "BALAKON BAR") are cropped to avoid every baked word.

## Studio upkeep (2026-10-02)
32. **Fix a tool that cries wolf:** one false sync note ("1033 ms off" for a hit that was exactly at 0) cost a manual investigation; the onset detector now starts at frame 0 and a test guards it.

33. **Make UI feel alive by never leaving it flat:** cards tilted 7–20° with a ±1° drift, a typewriter with a caret, and one idea per 1–2 s beat read as a modern product promo; stacked lines that dim as the next arrives guide the eye (`lib/uimotion.js`).

34. **Measure before you copy a rhythm:** the SaaS promo's "fast cards" were exactly one per beat at 128 BPM and the second headline line came half a beat later; eyeballing stills had guessed 1–2 s. Use `reference.mjs timeline/track/audio` first.

## Film 6 — Pixel Plus 30 s Reels showreel-ad (2026-10-03)
35. **One hero object beats a montage of effects:** the logo's own i-dot carried all 30 s (portal, ad frame, ball, toggle knob, button, and finally the logo's dot), so every transition was motivated and the payoff ("pixel by pixel") wrote itself.
36. **Banding can come from the colour conversion, not the encoder:** dark saturated radial glows stepped into chroma rings after a plain RGB→yuv420p conversion; a dither layer in the picture did not help; error-diffused conversion via 10-bit (`config.dither`) did. Check dark gradients with a levels-boosted crop of the exported file.
37. **Line boxes, not glyphs, trip the overlap gate:** big Arabic headlines with line-height 1.35 overlapped their second line by 4–17 px of empty box; line-height 1.12/1.2 fixed it without moving a glyph.

## Film 7 — SANAD 25 s Reels ad (2026-10-03)
43. **Turn the brand's name into the story, and its logo's own parts into the chapters:** سند = support → weights and a rising ground; shield / ribbon / arrow = trust / partnership / growth, so the logo is *built* by the argument instead of being shown at the end.
44. **A logo's own cut-outs can make its parts look broken when shown one by one:** the ribbon's white halo cuts the shield sides, so the shield alone read as a broken outline. Stroke a bridge for the hidden stretch until the covering part arrives, and keep the halo (a white stroke under each overlapping part).
45. **The overlap gate reads a word's own opacity, not its parent's:** fade the words (not only the card that carries them) when an object leaves the safe band, or the gate keeps flagging text that is visually gone.
46. **A logo assembled from traced pieces can look worse than the logo itself:** the owner rejected the shield/ribbon/arrow build (seams, a broken-looking shield, 10 s of construction). Default to showing a client logo whole (pop-in, blur-resolve) and spend the motion on the story around it.
47. **Without music, sound must carry the rhythm and the loudness:** every beat of the edit needs its own effect, a room tone fills the gaps, and peaks need soft limiting because sparse transients are what the loudness normaliser lifts.

## Live-action toolkit (2026-10-03)
38. **Analyse once, render from cached data:** MediaPipe's face landmarker is non-deterministic in VIDEO mode; run IMAGE mode per frame, smooth with a 1€ filter and store JSON — the render reads the pack and stays deterministic.
39. **Offline editing can look ahead:** forward-backward smoothing gives a reframing camera with zero lag (it moves with the subject, not after him), reset at every cut; a dead zone removes micro pans.
40a. **Windows port (2026-10-03): run the real pipeline, not only the unit tests.** Unit tests passed on Windows while real builds would have failed on missing `rm`/`mv`, `/dev/null`, FFmpeg glob and Fontconfig. Real renders also exposed two cross-platform bugs: B-frame edit lists rounded to 1 ms at every worker join, and a last-frame seek that returned no frame. Measure the gap (`ffprobe` packet pts) before blaming the OS.
40b. **"Silent success" is the expensive failure:** a PNG still that exits 0 without a file, a profile delete wrapped in `try {}`, a CLI guard that never matches. Each of these looked fine. Add an existence/regression check where a step can fail quietly.
40d. **When the whole session dies, suspect the machine before the film.** Two renders killed the host app; the film was fine. The cause was Windows commit (RAM + a fixed 2 GB page file) exhausted by six Chrome workers, and each crash left 30+ orphan browsers that starved the next run. Measure headroom, size workers to it, reap orphans at start, and log to a file the crash cannot erase.
40e. **A hang is a missing deadline.** A render waited for hours on a Chrome that had died. Every request to another process needs a timeout and a "the other side is gone" path; "it will answer eventually" is not a plan.
40c. **A voice is only checked when it is heard or measured:** the first Arabic draft line "succeeded" with 0.3 s of silence (a hidden voice fallback). Always read back the duration and loudness of generated speech (`volumedetect`) before using it, and listen before calling it natural.
40. **Headless capture has two traps:** a detached `<img>.decode()` may never resolve (use `createImageBitmap`), and stacked CSS `drop-shadow` filters on a full-frame layer froze screenshots for > 90 s (draw strokes on canvas). Bisect with a skip switch, do not just add retries.
41. **A bed under a voice still needs a pulse.** "Soft and safe" read as ugly to the owner; ducking already protects the words, so give the music a kick, a hook and a tempo derived from the cut grid, and make edit events musical (freeze = stop, unfreeze = drop).
42. **One hook, every chapter.** A catchy ad track repeats one short hook and changes only its instrument and energy per chapter (pluck → lead → bells → low saw → full chorus); the loudest section is the logo. If an owner note is ambiguous ("the music"), it usually means the main client film, not a study.


Consult `reference/lessons.json` only when its evidence-backed principle is relevant to the current
craft decision. Learn the timing/composition principle and its counter-case, not reference appearance.
No required lesson quota or automatic reuse of a prior visual style.

29. **Artistic intent is a contextual hypothesis.** A visible push/hold is evidence; increased importance/inspection is a likely intention with alternatives and a counter-case. Null means unobserved, not calm. Contrast may earn attention; speed and decoration alone do not certify retention or premium quality. Schema tests prove validation, not taste.

30. **Owner asks; agent produces.** Reference paperwork, creative choices, proofs and judging are internal agent tasks. Use ownerRequest for exactly one target canvas/duration/fps; deliver one final video, not a pile of variants or a manual checklist.

31. **Failed startup must release every resource.** A capture server opened before Chromium must close if launch fails; otherwise the test/process hangs after the real error. Never mark incomplete capture complete. One startup retry is bounded recovery, not relaxed film acceptance.

## Showreel 3D (2026-10-04)
48. **A showreel needs a hero shape, not a list of effects:** film 11 turns one symbol (×) into scratch, multiplier, spinning 3D title and final lock-up; the transitions all follow from it.
49. **Share one timing file between picture and sound.** Cut, flash, slam and impact times come from the same constants; nothing is nudged by ear afterwards.
50. **Measure the loudness curve, not only the average:** a short-term LUFS print every 0.3 s found a silent hole an integrated value hid.
51. **Check text on the exported frames at the biggest overshoot** — spring overshoot on large kinetic words is what hits the safe box first.
52. **Readable beats slow ones down, not the cut count:** dropping the clock from 144 to 120 BPM slowed every chapter by 20% at once; a card that turns must carry its text through the turn (an empty card reads as a bug), and people on screen deserve their own chapter plus a return at the end.
53. **Stay with a render until it ends.** Waiting in the background and ending the turn left the owner asking "check"; chain foreground waits (≤ 10 min each) and report the moment the gates print.

## FORM / FUNCTION (2026-10-04)
1. One analytic surface can hold a reel together across different materials, twist counts and a 12-item generative field; hierarchy changes more than ornament.
2. Font line boxes, not visible glyph height, set stacked-line spacing: 215 px at 0.21-frame intervals overlapped; 185 px at 0.25 intervals passed dense read-back.
3. Clear outgoing text before a 0.4-second wipe; carry the sculpture through the boundary, then let the new headline land. A pointer click and its target morph share the same spec beat.


## Film 12 — space-planner motion showreel, 20 s Reels, real Three.js (2026-10-07)
54. **The product's own feature can be the hero:** the app's "walls cut at 1.10 m" became a cyan sheet of light that lifts the plan into walls, slices them, sweeps the finishes, flattens the flat and builds the work zones — every transition is caused by the product's idea.
55. **Measure Arabic display width, not font size:** Alexandria 900 at 128 px read back 1012 px wide on a 1080 frame. Pick sizes from read-back widths (≤ 880 px) and slam *up* from ~0.6× with a small bounce: entries from 1.9× produced 87 text-gate issues, the pop-up produced none.
56. **A hidden box does not hide its words from the gate:** chip labels kept opacity 1 inside a faded chip and were still counted; give the words the box opacity (same rule as CRAFT 45).

## Film 13 — «اتكلم كورة» 3D/2D football showreel (2026-10-07)
57. **"Only the name" means scan the client's footage too:** removing our own labels was not enough — the owner's reference had its title baked into the later frames. Re-cut supplied footage to a span with no on-screen words before showing it.
58. **One line can carry 2D and 3D:** the same chalk stroke as an SVG scribble, a flat line on the grass, a lifted tube arc and a projected dotted trajectory makes the medium change itself the transition.
59. **A Three.js object that faces away is invisible, not wrong-coloured:** floodlight lamp discs rotated by π were back-face culled and the opening read as black; check a light source's facing on the first still.

## Film 14 — «اتكلم كورة» 2D football showreel (2026-10-07)
60. **When the owner calls the 3D "very bad", the fix is a different film, not a better 3D:** flat team colours, chalk, scoreboards and kinetic type at 150 BPM carried the same story with more energy and rendered 3× faster.
61. **`hash()` returns 0–1, not an integer:** `hash(...) % 10` printed long fractions as score digits; always `floor(hash × n)`. (film13's floodlight flicker used the same wrong idiom.)
62. **A card that slides in from off-frame must stay transparent until it is nearly home:** opaque words 900 px off the right edge were counted outside the safe area; gate the words' opacity on the last 15 % of the spring and exit by scale/fade.
63. **When the web's music libraries are blocked, real instruments can still come through GitHub:** a CC0 orchestral sample library (VSCO 2 CE) cloned with a blob-less sparse checkout of 153 files turned a rejected synth score into recorded brass, strings and timpani in one pass. Measure each library's octave naming first ("A2" was 220 Hz).
64. **A title "behind the person" needs a per-frame cut-out, not a better freeze:** rembg's human-seg model cut the host from 69 interpolated frames in 65 s; text placed between the plate and the cut-out reads as part of the scene.
65. **Swap one `<img>` and await `decode()` instead of preloading every frame:** 138 decoded 1080² frames made Chromium fail an image decode; `render()` may return the decode promise and the capture waits.
66. **Measure the spectrum before blaming the taste:** a score judged "very bad" three times had 70–85 % of its energy under 150 Hz because the kick and bass were 4–8× louder than the melody. Print per-bus RMS and a 4-band split (<150, 150–1k, 1–4k, >4k) and target roughly 30/35/30/5 for phone playback.
67. **Clipped-text effects:** `text-shadow` under `color: transparent; background-clip: text` shows through the glyph as grey; put a light sweep inside the text's own gradient, not in an overlay box.
68. **When an owner points at an earlier film's music, reuse that score's code, not a new idea:** two rounds of "fixes" to a new score (orchestral samples, spectrum rebalancing) missed what a single sentence — "like the space-planner film" — asked for; the same voices, mix recipe, progression and hook at a new tempo were accepted as the direction. Ask for a reference track or film first.

## Production-path review (2026-10-04)
A cut must be opaque on the exact boundary frame; an incoming wipe/fade needs the outgoing scene beneath it until coverage completes. Morph retargeting starts from the actual current geometry and color and remains independent of render history. A printed failed gate must block delivery. Code regressions establish these contracts; existing exports were not re-rendered. Evidence: CODE_REVIEW_2026-10-04.md.

## Film 15 — voxel showreel ad (2026-10-08)
1. A fractional index into a per-frame array (`SPEC.data[f][3.4]`) is `undefined` → NaN → `fillRect` silently draws nothing: the equalizer showed only bars 0 and 63. Interpolate between bands and look at the first frame of every scene for the bottom bars.
2. Cubes that start invisible (alpha ~0, size 0.2) leave 0.3 s of empty background after every cut: give assembling cubes a floor of ~35 % alpha / 40 % size and start them 0.3 s before the cut inside the transition clip.
3. A low-resolution person matte (256 px model output) shows as stair-steps on a 2× upscale: upscale the photo, then blur the alpha and smoothstep it. Remove spill by colour (turf green) before keeping the largest component.
4. White text on a white silhouette fails any outline-less style: a 16-direction black halo (text-shadow ring) keeps contrast on every frame; better still, make the silhouette an ink/halftone version of the photo so it has detail and the type sits on tone.
5. One hit must be the biggest: after a lookahead limiter, drop everything else ~2 dB and keep the lock window at full level — a measured +3.9 dB reads as a landing.
6. Another session can create the same film number on main: fetch and check `ls studio` before naming a film folder.

## Film 18 — MIZAN (2026-10-08)
69. **The brand's name can be a machine:** ميزان = a scale, so the problem is a beam tipping under the shop's loads and the logo is the moment it levels. One copper bar then did six product jobs (laser, total, button, shelf, progress, chart bar); every transition had a cause.
70. **A blur that is not bounded in time leaks into the payoff:** a dive blur computed as `1 - smoothstep(6.1, 6.36)` stayed at 10 px for the rest of the film and blurred the final logo. Gates passed; only a 100 % crop of the exported share copy caught it. Crop the logo in the share copy every time.
71. **Global zoom and mid-frame push-ins push copy out of the safe band:** a 2 % camera scale moved top headlines 12 px past y 269. Anchor push-ins at the top copy line (origin y ≈ 300), hide shake edges by colouring the stage with the current world, never by zooming.
72. **A white flash over a dark frame reads grey, not bright:** when the incoming world is itself a light burst, the burst is the flash.
73. **Measure the mix in bands, not only in LUFS:** a mix that passed −14 LUFS was ~95 % sub-bass with the hook 17–21 dB down; a numpy band table showed it, while a log-scale spectrogram mislabelled the bass as 1.2 kHz.
74. **Arabic dots fall below the line box the gate measures:** «MIZAN» under «ميزان» passed the overlap gate but touched the ي/ن dots (owner caught it). For an Arabic word over a Latin line, leave ≥ 0.45 em of the Arabic size between centres beyond half of each size, and check the lock-up on a 100 % crop.
75. **"The loudest section is the logo" can overshoot:** film 18's payoff chorus sat +5 dB over the body with a bright saw lead, and the owner called the last 3 s too loud and harsh. Keep the logo moment ≤ +2 dB over the body, let the final bars settle below it, and check 2–16 kHz energy in the ending, not only loudness.

## Hessa showreel-ad (2026-10-08)
1. **One brand atom can be every object:** the product's amber dot is a ball, a student, a coin-flood, a toggle knob and the logo tile; every transition then has a cause and no effect is decoration.
2. **A persistent checklist ties chapters together:** four chips that start as the questions, turn into answers one by one and become the four KPI tiles of the payoff give the viewer progress and make the payoff a match-cut, not a new idea.
3. **Squash must be anchored at the floor:** compute the bottom contact point first, then the centre from the squashed height, so the ball never slides on landing.
4. **Text-gate geometry:** a bottom answer line needs centre ≤ 948 and a rise ≤ 22 px (its box includes the blur/rise); headline words that slam in should rise from below with overshoot ≤ 1.14 so neighbouring lines never overlap.
5. **Read the phone, not only the meter:** a mix at −14 LUFS can lose 10 LU on a phone speaker; a band-passed (1.5 kHz) copy of the music and a lighter sub fixed it (−6.2 LU) with no change to the loudness gates.
6. **A stamp must never cover the number it certifies,** and an owner's veto («never say it works offline») is removed from picture, sound, plan and brief together.
7. **When the owner sends his own posters, use his lines:** invented CTAs and taglines are replaced by his copy; the film becomes part of his ad family.
8. **A reel is a new composition:** rotate the field (17×7 → 7×17), close the dialog before the receipts print, stack the lock-up, size type from the measured text width (94 px for the longest hook line) and let the bottom third carry motion only.

## Motion-numbers review (2026-10-11)
1. **Name the defaults, then ban them by name:** after the first render, list what the model reached for anyway (glow, bloom, floating particles, everything fading in together, fade-and-slide-up on every element, centred everything) and add each one to the brief's avoid list. A blanket "don't look like AI" swaps one default for another.
2. **Write springs as a damping ratio, not raw knobs:** one number (ζ) carries over between every engine; 0.7–0.85 reads premium, 0.4–0.6 playful. Only position and size may bounce, never opacity or colour.
3. **Fast motion needs real motion blur:** averaging subframes over half a frame in linear light reads as a camera; a CSS blur on a moving layer does not. Spend it only where the motion is fast.
4. **Plot the speed, don't only watch it:** a per-frame speed graph shows a linear move or a pop that real-speed viewing misses.
5. **GIF time is centiseconds:** a 24 fps GIF at 4 cs per frame runs 4 % fast and leaves the beat; alternate 4 and 5 cs (5 + 1 per 6 frames).
6. **Compute every beat from time:** adding a rounded frames-per-beat drifts off the music (2 frames by beat 32 at 128 BPM / 30 fps).

## Film 22 — Claude Code 10 s (2026-10-11)
1. **A hero cursor can carry a UI story:** the same orange block is the problem, the window, the caret, each step's bullet, the edit marker and the wipe; every transition then has a cause.
2. **Text gates see hidden lines:** a line under a cream wipe or a not-yet-faded exit still counts. Set `display: none` (not just opacity) when a line is covered or gone, or the overlap gate fails on frames nobody sees.
3. **Arabic line boxes are taller than glyphs:** two stacked 190/138 px headlines overlapped by 21 px until the centres moved apart; a 28 px label needed centre ≤ 1212 to stay inside y 1248.
4. **Small typing changes do not count as motion:** a 1 s typing beat tripped the frozen-span gate; a slow camera push fixed it without hurting reading.
5. **Subframe blur makes a 300 px/frame hop read as speed:** with S = 4 the cursor's first hop (213 px in one frame) looks like a streak, not a jump.

## Film 23 — AI Essentials Academy 30 s (2026-10-14)
1. **The product's own page can be the hero:** a grey book page whose lines become the units and which becomes the app window made every chapter change a cause, not a cut.
2. **Never put a middle dot next to Arabic-Indic digits:** «٣٥ · ١٣» reads as «٣٥٠ ١٣٠» because «·» looks like the Arabic zero «٠». Use the Arabic comma «،» (or Latin digits) between counts.
3. **A hard circle reveal bands under subframe blur:** four averaged captures of a fast clip-path edge show stepped rings; a 140 px feathered radial mask reads as one smooth sweep.
4. **Theme each element when the reveal reaches it:** drive colour from the circle's radius at the element's own distance from the toggle, not from a timer, or the window stays light over a dark world.
5. **An eased push still freezes at its ends:** an in-out sine push is nearly flat in its last second; the frozen gate caught it. Give the hold a meaningful motion (a reading sweep, pulses along a line) or log it as a hold.

## Film 24 — landing-page fly-over (2026-10-15)
1. **Measure the camera, not the scene:** optical flow over the whole centre reads blank paper and deliberately blurred foreground as "stopped" and raised pieces as "surges". Measure only textured pixels in one fixed band inside the focus, and check the camera path analytically too (`timing.js camera(t)` gave a flat 582 px/s).
2. **A standing piece adds speed to the glide:** a large card that tilts up while the camera accelerates reads as a surge. Start its stand earlier, make it shallower (42°→30°) and longer (2.4 s) so the page's own speed stays the felt speed.
3. **Retime to the real page, not to the brief's numbers:** the brief assumed a longer page; keeping its 8.2 s flight meant a slower cruise (≈ 582 px/s, not ≈ 770) instead of breaking the pinned bottom edge at the handover.
4. **Motion blur before depth of field:** summing 16 scene subframes in linear light (colour + coc/depth) and blurring once costs one gather instead of sixteen and looks the same on a still-for-still comparison.
5. **Blurred shadows need their own shape:** a shadow made from a piece's alpha mip turns into a hard square once the blur outgrows the piece (the quad clips it). Draw it as a soft rounded-rect SDF on a quad padded by twice the blur, and fade it with whatever fades its piece.
6. **Long renders outlive the session's task clock:** background jobs stop at 2 h and a resume reuses only whole slices; launch long builds detached (`setsid nohup … &`) and watch the log.

## Any model, one studio (2026-10-16)
1. **Judgment transfers as tools, not as prose:** a smaller model ignores a long guide but obeys a check that names the scene, the rule and the next edit. Put taste into the critic and structure into the plan; keep prose for the why.
2. **Read the frame back, not the script:** layout errors only show after rendering (OmniManim/SGA research); the scene graph read from the DOM gives a model without vision the same evidence as a contact sheet.
3. **A skeleton must pass its own critic:** the first plan tripped the template-repetition rule and a colour morph through grey; generators get tested against the same rules the films are judged by.
4. **Calibrate taste on the owner, not on a stranger:** a borrowed threshold (huashu's 13 films) may only warn; a gate earns the right to reject when every take the owner approved beats every take he rejected (`taste calibrate`). Facts (an empty frame mid-film) can reject on day one.
5. **A style card is a benchmark, not a template:** cards come from our delivered films, and the critic warns when a new film shares three of six traits (opening, hero, transitions, structure, ending, music) with a worked example.
6. **A light style needs its own semantic colours:** "ink" is the scene background in the engine; a paper world flips ink/text and sets a dark support colour, or the card text and the vignette go muddy (caught on the first one-dot-hero stills).

## Web department (2026-10-16)
1. **A phone widens the page instead of scrolling it sideways:** one 3D card poking past the edge zoomed the whole site out by 27 px; measure overflow against `visualViewport`, and clip decorative 3D sections.
2. **Check the first screen without scrolling:** a scroll-driven reveal that ends deep in the cover range leaves above-the-fold buttons half-faded forever; end reveals at `entry 100%`.
3. **Python `open(p,'w').write(open(p).read()…)` empties the file before reading it:** read first, then write (it silently emptied a test file).

## Motion-director prompt (2026-10-17)
1. **A rule from someone else's prompt enters as a check or not at all:** of the prompt's quality bar, the studio already measured size, stills, sync and loudness; what was missing (fact sources, edit pace by mode, 4.5:1 contrast) became critic rules with evidence and a fix, the rest became a reviewer's checklist.
2. **"Every word traced" needs an escape hatch for the brand's own words:** taglines and CTAs have no outside source; list them in `facts.copy` so the rule stays strict on claims without nagging about the sign-off.

## Web taste pass (2026-10-19)
1. **Popular skills are rules plus a browser; take the rules, keep our browser:** all three repos ship their own installer, scripts or binary; the measurable parts (fonts, gradients, shadows, easing, line length, blank space) fit in our existing check in ~40 lines with no new dependency.
2. **A tall scroll scene is not empty space:** the first blank-stretch measure flagged the sticky steps section; scroll scenes count as content.
3. **An improvement is only proven against its own "before":** a redesign audited once can hide a regression; `web audit --before` fails when any light gets worse.
4. **A tool owns a stage, not a vote:** three design skills give three opinions on the same button; give each its stage (direction, system, critique) and let DESIGN.md settle conflicts, or the site is designed by whichever ran last.

## Move library (2026-10-18)
1. **A shared name beats a description:** "#012 shape morph" carries exact timings and easing that "make it morph nicely" never does; look a move up (`studio.mjs moves search`) before inventing one.
2. **Draw the plan, don't pick it:** hand-picked moves converge on the same push-in and end card; a seeded draw (`moves draw`) forces variety and the seed keeps it reproducible.
3. **A pure function of time can still differ on its first call:** cells that cache scratch canvases drew a different first frame (photo #105/#106/#111); warm every borrowed cell across its cycle before the first real frame, because render slices start in fresh browsers.

## Spec paths (2026-10-24)
1. **A path bends only if the keys do.** A morph key has no arc, via, or bend field. One key that changes both x and y is a straight diagonal, and telling the author to set a flag the engine ignores leaves the warning stuck. Split the move: x in one key and y in the next, or an intermediate key off the straight line.

## Ten-repo toolkit (2026-10-24; `toolkit/README.md`)
1. **Vendor once, point many:** a skill folder copied into `.claude/skills/` is mirrored again into `.agents/skills/`, doubling ~20 MB; the tools live once in `toolkit/<name>/` and a 15-line wrapper skill points at them, so every model gets the same version and the upstream text stays unedited for clean updates.
2. **An upstream `.gitignore` inside a vendored folder silently hides files from our own git:** img2threejs's ignored a package-lock that its own repo force-added; the copier drops nested `.gitignore` and `__pycache__`.
3. **Licence before value:** Remotion's skills are excellent and have no licence file, so they enter as lessons in our own words, never as copies; Penpot is a whole app, so it enters as a setup guide, not files.
4. **A tool that phones home stays out of the default config:** Blender MCP and HyperFrames both send anonymous telemetry unless told not to; their pinned commands carry the opt-out (`DISABLE_TELEMETRY`, `DO_NOT_TRACK`), and Blender MCP is not in `.mcp.json` because every session would try to start it where Blender cannot run.
5. **Rules borrowed from video-shotcraft's rework log (each came from a real client rejection):** first cuts are almost always too fast (default one notch slower; a hero action arc ≥ 3 s; demos at human speed); speed comes from acceleration, never constant velocity; whole-frame beat hits ≤ 3 per film, ≥ 16 beats apart, everything else moves only the element layer; light sweeps ≤ 2 per film, one per hero, clipped to its rounded corners; fly-ins land in a real layout slot, never floating above the page.
6. **Text is texture or it is read, never in between:** a caption must measure ≥ 5 % of the frame height in the rendered pixels (after every scale and perspective), helpers ≥ 3 %; smaller text is blurred/dimmed as texture or deleted (shotcraft Q11, matching our phone-view checks).
7. **The browser's own surfaces show whether a page was built or assembled:** text selection, caret, scrollbars, focus rings, underline offset and tabular numerals ship with defaults; theme them from the palette (Impeccable craft floor).

## Frame triage (2026-10-27; `lib/triage.mjs`)
1. **Hand-made text finders fail on paintings:** strokes, contrast, flat fill, baseline peaks — every rule either flagged oil-paint texture as text or
   missed pink type on an olive wall. A 2.4 MB trained detector boxed every caption with no false box on the same frames; pay for the small model.
2. **Test material must be readable to a person first:** heavy colour noise hid a 9 px caption even from the eye; a test the human cannot pass proves nothing.

## Owner quality direction — 3D inspection (2026-10-29; not a validated film lesson)

Read `../VISION_3D_AND_MOTION.md` first. Inspection motion should explain assembly and function; real-world scale, modeled internals, legible labels and motivated camera/edit choices matter more than decorative effects. Claims of accuracy require sources; claims of artistic quality require viewing actual output. No new film evidence accompanies this documentation entry.


## 2026-10-29 — Industrial reference pack (documentation only)

For industrial visuals, compare actual frames with a named primary reference and explain the intended lesson (materials, light, camera or engineering readability). Attractive reference media does not validate hidden mechanisms or a real digital twin. See ../REFERENCE_PACK_3D_AND_DIGITAL_TWINS.md; existing owner taste remains authoritative.


## 2026-10-29 — First industrial experiment brief (documentation only)

Make the first industrial experiment impressive through one readable machine: staged reveal, deliberate light, restrained labels and meaningful motion. Compare actual output with named references; do not mistake many effects or tool choices for visual quality. Candidate brief: ../EXPERIMENT_FIRST_INDUSTRIAL_SCENE.md. No output reviewed in this scope.


## Verified web and text rasterization fixes — 2026-11-03
Installed local Chromium 131.0.6778.0 (npm @sparticuz/chromium 131.0.1), SwiftShader, and the repository-pinned PixiJS 8.22.0 / Three.js 0.186.1. Retrieved original font files. Web unit tests: 5 pass, 0 fail. Targeted original example comparison loop: pixi-study, shader-study and three-study all pass across separate sessions and forward/reverse seeks, with unchanged pixel thresholds and without per-frame settle workaround. Before the fix, three-study at 4s differed in 2246 channel values by up to 29; differences were confined to the DOM title (bbox 75,272–195,303). Removing persistent will-change:transform from textLine word spans fixes history-dependent text rasterization here. Browser audit after typography/touch fixes: no red lights and no readability/tap-target warnings; remaining three taste advisories concern intentional multi-line display type, scanner-unrecognized IntersectionObserver motion, and a 37% desktop hero media area. Full repository suite, real devices, newer Chromium and original CI host were not run; this is targeted evidence, not a universal determinism claim. No new paid service or API used.


## Content-first web cleanup — 2026-11-03
Removed automatic decorative patterns and effect quotas in the first-party web pipeline. Explicit author choices remain available; no new third-party assets. See `studio/web/ANTI_SLOP_AUDIT.md` for findings, changed behavior, screenshots reviewed and passing unit/browser checks. No universal aesthetic guarantee or full-repository test claim.


## Reference-led composition upgrade — 2026-11-03
The owner's supplied visual references now guide composition, imagery, type and mobile art direction (`studio/web/ART_DIRECTION.md`). Presets remain fallbacks: per-site theme tokens/fonts and hero/features/width composition controls are validated, contrast checked, and browser-tested. Preserve intentional gradients, shadows and depth when justified; the earlier cleanup only removes automatic decorative defaults. Controls alone do not certify artistic quality. Uses existing font assets; no new third-party imagery.

## Tool gap integration — 2026-11-06
- A Node process that serves a page must not `spawnSync` the browser tool that loads it: the blocked event loop starves the server
  and the tool waits forever (Lighthouse hung > 5 min; async `spawn` finished in ~30 s). Same rule for any child that calls back.
- Prefer our own small route over a heavy dependency when the idea is simple (FFmpeg for srcset images, CDP for vitals, Three.js for
  involute gears), and keep the heavy tool as an optional profile for the cases it really owns (exact CAD, AI stems, AI upscaling).
## 2026-11-06 — Prompt library, hero motions and the one-day site (lessons)
1. **A non-scaling stroke dashes on screen, not in path units:** `pathLength="1"` with `vector-effect: non-scaling-stroke` left the pen nib
   ~50 px behind the drawn line on desktop. Measure the path in screen pixels and drive both the dash and the marker from that distance.
2. **A broad descendant rule styles the marker too:** `.line svg { inset: 0; width: 100% }` and `.line path { fill: none }` stretched and emptied
   the nib that lived in the same box; it was invisible, not missing. Scope rules to the line (`svg:not(.nib)`), give a marker its own fill.
3. **Check what a vendored subset exports before importing from it:** the Three.js subset has no `Group`; the page silently fell back to its still
   SVG on every device, which looked "fine". A fallback that hides a failure needs one screenshot where the 3D must be on.
4. **Clip shots of one section hide fixed and sticky bars:** a sticky header covered the title in every section screenshot.
5. **Direction belongs to the whole widget:** a timeline whose labels read right-to-left and whose playhead ran left-to-right contradicted itself.
6. **Test the classic fake first:** a phone rule demanding nine characters missed `555-0123`, the most common placeholder of all.

## Improvement pass — 2026-11-11 (owner: "improve this app in all ways")
- **A gate only protects the pages it is run on.** The web check existed and the gallery was "checked in Chromium", yet every specimen failed the check once it was actually run on them. "I looked at it" is not a measurement: run `web audit --dir --page` on every page the owner will open, and say which pages were measured.
- **Probe a tool the way a tired agent uses it:** no arguments, a typo, a missing file, a number as text, a flag without its value. Each of those reached a stack trace, a silent success or a half-written folder. The cheapest robustness test is a loop of wrong commands.
- **Feed the checker a broken input before trusting it.** One wrong number (`beats: 4000000000`) passed lint and froze the critic; a string where a list belongs crashed it. A checker that reads unvalidated input must refuse a broken structure by name, and bound every loop it runs on a number it was given.
- **Fix a contrast failure without changing the design's character:** move the token the smallest step that passes on its hardest ground, and split "accent as fill" from "accent as text". Compare the before and after screenshots; if the page reads as a different brand, the step was too big.

## YouTube layer — 2026-12-04 (owner: "YouTube videos and Shorts at the big channels' level")
- **A reel is not a Short.** The same 1080×1920 canvas carries different app chrome: YouTube's action buttons sit on the right and its channel/caption row higher than Meta's. `aixhr`'s reel cut failed the `shorts` text gate on its CTA, host names and cards. Recompose per placement (`shorts: {}` overrides), never re-post a reel export as a Short.
- **Measure the look you envy, in numbers, before touching code** (claude-animated-shorts, 2026-12-04). The bridge short went from "flat, pastel, cheap" to close to its reference by seven measured reports (luma percentiles, chroma, line px, blur px, px/frame) and a verifier scoring eight areas, not by adjectives. The biggest "cheap" tell was fast camera snaps without blur; the cure was glides plus creeping push-ins.
- **Check the measuring tool before trusting its "no".** The author's first camera tracker said the camera held still in 80 % of frames; a finer analysis showed a slow push-in in 65 %. Our own `tools/reference_motion.py` had the same blind spot: its per-pair 0.7 % zoom test called a 0.15 %/frame push a pan and missed 0.1 %/frame entirely (synthetic zoom clips, 2026-12-05). Thresholds are now per second, and a still frame is reported as a hold. The same video found by measuring 38 heads that the eye had it backwards (the reference heads were the rounder ones). Feed every measure a clip whose answer you know.
- **Several agents: split the files, not only the jobs** (isolated copies, one owner per file, merge file by file).
- **A blank frame with no error is a timing bug, not a broken scene** (bridge-ar, 2026-12-05). Turning the post chain off showed the world drew fine; the composer simply did not exist yet on the one frame Remotion advances. Bisect by switching layers off before reading code.
## Guide gaps: voice-first episodes, lip-sync, 3D thumbnail — 2026-12-05 (owner's code-driven studio guide)
- **Research before words, voice before picture.** `research.md` is the fact sheet; each scene names the facts it uses, and the validator refuses a fact id with no source. The measured voice lengths (not word counts) set every scene's time.
- **Estimate word times inside the measured speech, not the file.** Trim silence first (`speechBounds`), then spread words by syllable weight plus punctuation pauses; they are estimates — check captions by ear before a final.
- **Fallback must try every ready candidate before it says "done".** A line whose last provider never ran must fail loudly: probing the WAV on disk would report a stale take from an earlier build as new narration (review finding on #55).
- **Lip-sync: Rhubarb's 6 basic shapes (A–F, plus X rest) carry a cartoon mouth; crossfade ~40 ms into each cue.** Use the language-independent phonetic recogniser for Arabic (Rhubarb has no Arabic dictionary); hard cuts between shapes pop.
- **Thumbnail: ≤ 3 elements, ≤ 3 words, hero opposite the words, contrast checked in pixels** (measured contrast > 0.45 or the build notes it). Centre an imported model on X/Z after scaling: a GLB authored off its origin otherwise drifts out of the key light and the layout.

## Rave Studio — 2026-11-19
- **A drop is designed in advance, not detected late.** The look, the camera, the pyro and the word all hit together because the section map is known before the bar arrives (generator arrangement or file analysis). Reacting to a kick onset alone lands everything a beat late.
- **Look at the frame the viewer actually sees.** The first build hid the stage behind the console and lit near heads like props; both were invisible in code and obvious in one screenshot per world. Take a contact sheet of every world and shot before calling a visual done.
- **The overlay you record is part of the picture.** Logo, lower third and drop word belong in the canvas, positioned for the uncovered area on screen and for the full frame in files.
