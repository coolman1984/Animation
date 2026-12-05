# FACTORY_LESSONS — what each episode taught the line (numbered, dated)

Keep optical overlays behind a protected face matte. Use a spotlight or a background sweep to keep the original mark whole. Check a transition strip at the actual drop in addition to checking the edit-plan frame.

Rule (FACTORY.md §4): every mistake an episode catches becomes an engine fix with a test, or one line here. Newest last; never renumber.

1. **2026-12-05 · sugar-heart (acceptance).** The voice can place a whole Short: from words alone the plan put the scenes at 0/112/274/416/620 of
   766 frames, against 0/110/274/414/618 of 769 hand-timed in V2. Keep `voice.lead` 0.35 s and `voice.gap` 0.6 s for calm explainers.
2. **2026-12-05 · captions.** Greedy 5-word chunks split noun pairs ("the blood | vessels"). Fixed in the engine: balanced chunks by dynamic
   programming with a penalty for ending on a weak word; the episode's `caption` field ("a / b / c") wins where meaning still splits ("staying | active").
3. **2026-12-05 · numbers.** A number's own lines (`sub`) and the spoken caption said the same thing twice on screen. Fixed: `sub` replaces the
   caption from the moment it appears; the number finishes assembling on its word (`land`), 2 frames before it is spoken.
4. **2026-12-05 · voice.** The small `kokoro-en-v0_19` model numbers its 11 speakers differently from the multi-language model (am_michael is 6,
   not 16). Fixed in `tools/kokoro_tts.py` (speaker list per model folder).
5. **2026-12-05 · outside QA (7/10 → polish pass).** One lower-third zone for the spoken caption (y 1200); every label and habit card at the top (never jumping between corners); disclaimer 32 px at y 1400. Fixed in `safe.ts` slots, so every episode inherits it.
6. **2026-12-05 · black floor + one finish.** Pure #000 behind a render made the artery look cut out. `grade.tsx` now lifts every channel to `look.floor`, then vignette, then seeded grain, over every shot (post order from FACTORY.md §3).
7. **2026-12-05 · ending.** A 1.6 s tail on a held still read as dead air and a drug-ad closing line made viewers leave. Default tail is now 0.3 s (`factory.tail`); the last spoken line is the payoff and the care-team line lives on screen as the disclaimer.
8. **2026-12-05 · pace.** Shorts need about 3–3.5 words/s: voice `pace` 1.1, `gap` 0.4, factory target 2.8–3.6. Quiet whooshes (house synth) on scene and shot cuts, hit on the number word.
9. **2026-12-05 · beat is the onset, not the peak.** The sub-band energy peaks ~3 frames after the kick is heard; effects driven by the peak felt late. `findKicks` now returns the onset (steepest rise − 1 frame), and picture cuts are weighted ×1.8 on that beat grid, so pyro flashes no longer pass for cuts (`lib/fxmap.mjs`).
10. **2026-12-05 · overlays wash out.** A light leak at 0.35 opacity plus a leak transition turned a dark trance promo pink-grey. Defaults are now leak 0.16 (amount 0.3), bokeh 0.28, haze 0.22; check stills of every section before the full render (FX.md §5).
11. **2026-12-05 · loudness is measured, twice.** One-pass `loudnorm` after `amix` left the Trance promo at −13 LUFS / +0.3 dBFS. `fx edit` now mixes to WAV and masters with `lib/finish.mjs masterAudio` (two-pass, limiter, re-measured): −14.1 LUFS / −1.0 dBFS.
12. **2026-12-05 · karaoke on red.** A crimson accent sweeping the whole line vanished on red tissue shots. Karaoke now colours only the word being spoken and lets it settle back to white, with a heavier shadow; accent amber `#ffc46b` for a red world.
13. **2026-12-05 · unverifiable numbers stay out.** "100,000 beats a day" could not be checked (sources blocked), so the sugar-heart v3 hook uses only CDC-sourced claims; numbers on screen need a source we read.
14. **2026-12-05 · timing from words, not guesses.** Two shots landed under 1 s (`on` the last word of a line). Check `plan.json` shot lengths after `voice`: AI clips want 1.3–2.5 s; move `on` earlier or use `at`.
15. **2026-12-05 · the drop lands ON the first hit.** The montage's first plan started the action 0.8 s before the first gunshot, so the music's drop hit a calm frame. The action now starts 0.1 s before the first hit (`actionOf` pre), and the lead-in goes into the sped-up build.
16. **2026-12-05 · a test frame before a render, always.** The first Blender still was washed-out pink with streaks: generated texture coordinates on a long tube stretch 8× along it (use Object coordinates), and a dense haze under a strong light turns everything milky. Two stills fixed it; a full render of the first would have cost hours.
17. **2026-12-05 · `Freeze` clamps to the composition.** In a montage shorter than its source, `<Freeze frame={n}>` around a video showed the last in-range frame for every n past the edit's length (the whole action froze). Freeze at 0 and pass `trimBefore={n}`. WhatsApp clips are also variable frame rate: re-time to constant fps with all keyframes first (`lib/montage.mjs`).
18. **2026-12-05 · the gate checks our own plan too.** The new Shorts gate failed the first montage plan: the hook title left 6 frames before the drop flash, inside the flash's window. Titles now leave 10 frames before a transition, and the rule is a test.
19. **2026-12-05 · no flash on a game hit.** In the Apex reel the drop landed on a sniper hit whose own impact flash was already bright; the exposure-flash transition on top turned the whole band white (Grok had flagged the same in firing-range v2). A reel now puts a punch-in on the drop, never a flash, and overlays are masked to the band's edges so the crosshair stays clean (`lib/reel.mjs`, test).
20. **2026-12-05 · real frames before optical flow.** Most CC BY gameplay clips are 60 fps: half-speed ramps cut from the original clip give real frames, with no interpolation warping. Optical flow (2×) only for 30 fps clips.
