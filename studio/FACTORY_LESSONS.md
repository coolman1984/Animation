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
