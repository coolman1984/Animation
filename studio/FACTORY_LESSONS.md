# FACTORY_LESSONS — what each episode taught the line (numbered, dated)

Rule (FACTORY.md §4): every mistake an episode catches becomes an engine fix with a test, or one line here. Newest last; never renumber.

1. **2026-12-05 · sugar-heart (acceptance).** The voice can place a whole Short: from words alone the plan put the scenes at 0/112/274/416/620 of
   766 frames, against 0/110/274/414/618 of 769 hand-timed in V2. Keep `voice.lead` 0.35 s and `voice.gap` 0.6 s for calm explainers.
2. **2026-12-05 · captions.** Greedy 5-word chunks split noun pairs ("the blood | vessels"). Fixed in the engine: balanced chunks by dynamic
   programming with a penalty for ending on a weak word; the episode's `caption` field ("a / b / c") wins where meaning still splits ("staying | active").
3. **2026-12-05 · numbers.** A number's own lines (`sub`) and the spoken caption said the same thing twice on screen. Fixed: `sub` replaces the
   caption from the moment it appears; the number finishes assembling on its word (`land`), 2 frames before it is spoken.
4. **2026-12-05 · voice.** The small `kokoro-en-v0_19` model numbers its 11 speakers differently from the multi-language model (am_michael is 6,
   not 16). Fixed in `tools/kokoro_tts.py` (speaker list per model folder).
