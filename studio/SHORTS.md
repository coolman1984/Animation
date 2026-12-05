# THE SHORTS LINE — trend Shorts from footage + real music (owner order 2026-12-05)

Owner order (2026-12-05): "a real production line for trend Shorts, using all the professional CapCut, After Effects and DaVinci Resolve tools; build new tools where needed; research online how trend videos are made and which tools and effects they need, then build them."

This is that line. It sits beside the factory (`FACTORY.md`, narrated explainers) and uses the same engine (`engines/remotion/src/factory/fx/`, `FX.md`).
- **Factory:** script → voice → picture.
- **Shorts line:** footage + music → edit.

## 1. What the research says (2026-12-05, studio summary; the numbers are vendor estimates, not YouTube facts)
| Finding | What the line does about it |
|---|---|
| Most drop-offs happen in the first ~3 s; the first frame is the hook, with no logo and no intro, and starts mid-action with text so muted viewers know the topic | **Hook:** the densest action window (hits + motion) comes first, with the hook text already landing on frame 0. Gates `hook-text`, `first-frame` and `first-second-motion` |
| A visual or audio beat every 2–3 s; dips come from dead air | **Pacing:** punch-ins fill any stretch over 2 s on the strongest music kick. Gate `pacing` (≤ 2.5 s) |
| Loops and replays count; endings should feed back into the beginning | **Loop bridge:** a whip zoom into the first frame plus a whoosh. Gate `loop-seam` |
| Velocity edits: speed curves on the beat, shake and flash on hits, blur; "if the beat lands on the shot it feels intentional" | **Drop:** the first hit sits on the music's drop. Speed ramps on the biggest hits; shake, flash, RGB split on hits; punch on kicks. Gates `drop-on-beat`, `drop-on-motion` |
| Pro slow motion is optical flow (Twixtor, Resolve Speed Warp, CapCut smooth slow-mo), not repeated frames | **Slow motion:** `smoothClips` rebuilds each ramp at 3× frames with ffmpeg `minterpolate` (mci + aobmc + bidir). Clip frame 3j = source frame j (measured) |
| Safe zone: keep text out of the bottom ~300 px and the right button column; ~984×1500 centre is the usual target | **Text:** the Shorts band x 48–888, y 288–1248 (`lib/youtube.mjs`). Gate `text-safe` |
| Captions/hooks short, high contrast; adjustment-layer grade over everything | **Look:** Lalezar titles with a shadow, one grade over everything, LUT mixed at 70 % (Grok: a full LUT crushed shadows) |
| Platform music libraries vs copyright claims | **Music:** real tracks only, owner-made, CC0 or CC BY, never NC/ND. The credit is required in the brief and checked (`music-licence`); Content ID risk noted, not guaranteed |

Sources:
- [OpusClip](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention), [Prepublish](https://prepublish.ai/guides/youtube-shorts-retention), [Aibrify](https://aibrify.com/blog/youtube-shorts-retention-curve-playbook), [Asendify](https://www.asendify.co/blog/short-form-retention-editing/)
- [CapCut velocity guide](https://www.capcut.com/resource/how-to-do-velocity-on-capcut), [CapCut speed curve](https://www.capcut.com/create/capcut-speed-curve-editing-counter-attack-highlights)
- [Kapwing safe zones](https://www.kapwing.com/video-editor/youtube-shorts/safe-zone), [Reap safe zones](https://reap.video/blog/short-form-video-safe-zones)
- [ffmpeg minterpolate docs](https://ayosec.github.io/ffmpeg-filters-docs/7.0/Filters/Video/minterpolate.html)
- [Resolve Smart Reframe (Packt)](https://subscription.packtpub.com/book/business-and-other/9781801075251/15/ch15lvl1sec13/smart-reframe-on-the-cut-page)
- [AEJuice gaming montage](https://aejuice.com/blog/how-to-create-a-gaming-montage-in-after-effects/)

## 2. The pro tools, mapped to code
| Pro tool (app) | In the line |
|---|---|
| Velocity / speed curve (CapCut), time remap (AE), retime curve (Resolve) | `velocity` ramps in `lib/montage.mjs` (both ends on the clock, so the game sound stays in sync) |
| Twixtor (AE), Speed Warp (Resolve), smooth slow-mo (CapCut) | `smoothClips`: optical-flow frames inside every ramp |
| Auto-beat marks (CapCut), beat markers (Resolve) | `lib/fxmap.mjs` kicks / tempo / drop; `--bpm`/`--drop` when the map misreads half time |
| Shake, flash, zoom punch, RGB split, glow, flare, light sweep, glitch, whip zoom | `Montage.tsx` + FX library (`FX.md` §2) |
| Adjustment-layer grade / LUT (AE, Resolve) | `lib/luts.mjs` LUT at 70 % mix + shared finish (`grade.tsx`) |
| Overlays on black with Screen blend (AE, CapCut) | `overlays` (burst on the drop, sparks per ramp, each rotated/mirrored) |
| Smart Reframe (Resolve) | the square band over blurred footage (2.3× upscale, not 4×). A subject-tracking crop comes next (§6) |
| Loudness / Fairlight bus | game sound per segment at its real speed, riser into the drop, impacts, house whooshes, two-pass −14 LUFS master |
| Motion analysis (AE tracker, Resolve scene detect) | `lib/motionmap.mjs`: per-frame motion + luma of a 96×54 proxy |

## 3. The stages
```
node studio.mjs shorts new <name> --clip=<video> --music=<track> --credit="title — author — licence — URL" [--drop=<s> --bpm=<n>
                                   --hook="…" --end="…" --burst=<png> --sparks=<png> --overlay-credit="…" --title="…" --look=teal_orange]
node studio.mjs shorts stills <name>   # plan + optical-flow clips + one sheet of the key frames → look at it
node studio.mjs shorts draft  <name>   # half size, with sound, gate shown (optional)
node studio.mjs shorts final  <name>   # full render → the gate (FAIL stops) → YouTube pack + music credit
node studio.mjs shorts check  <name>   # the gate again on the final
```
- **Brief:** `studio/shorts/<name>/short.json` (committed).
- **Sources:** copied to `studio/shorts/<name>/source/` (git-ignored).
- **Outputs:** `takes/shorts/<name>/`: `montage.json`, `stills.jpg`, `<name>.mp4`, `check.json`, `pack/`.
- **Hand edits:** edit `montage.json`, then put an empty `montage.locked` beside it to keep your changes.

## 3a. Reel: a ~30 s Short from many clips (`format: "reel"`, `lib/reel.mjs`, 2026-12-05)
One clip is too thin for a 30 s trend edit (Grok's review of firing-range v2: 5/10). A reel cuts several action clips on the music's beat grid.
- **The brief** (`shorts/<name>/short.json`, written by hand, example `shorts/apex-30`):
  - `format: "reel"`, `music.bpm` (the cut grid) and `music.drop`.
  - `reel.segments`: `{ clip, in, beats, ramp? }` in order. Exactly one segment has `drop: true` and `hit` (seconds in its clip). Its in-point is solved so the hit lands on the music's drop.
  - `reel.sfx`: recorded kit files in `source/` (riser and swell end on the drop; impact and boom on it; whoosh on whips and ramps; hit on ramps). `credits`: CC BY lines appended to the description.
- **The spine:** every segment trimmed, re-timed to 30 fps (all keyframes), scaled to 1920×1080 with its game sound, joined. It is the montage's source, so `Montage.tsx`, the sound mix and the gate are unchanged. The square band shows the centre 1080×1080 at 1:1, which also crops stream overlays and date marks at the clip's sides.
- **Slow motion from the original clip:** 60 fps sources give real frames at half speed. 30 fps sources fall back to optical flow (2×, not 3×: Grok saw warping on fast pans).
- **Review rules built in:**
  - No flash transition on the drop: the game's own hit flash is already there, and a flash on top whited out the frame. The drop gets a punch-in instead.
  - The burst is at 50 %, 5 frames, masked to the edges. Sparks are at 60 %, scale 0.6, 8 frames, also masked: the crosshair stays clean.
  - The music ducks under the game sound (sidechain), and the game sits at −2 dB, so shots punch through.
  - The last segment returns to the first clip's scene, so the loop closes.
- **Cuts count for pacing** in the gate (`spec.cuts`).
- **Commands:** the same stages (`shorts stills|draft|final|check <name>`); `shorts new` stays single-clip.

## 4. The gate (`lib/shortcheck.mjs`)
- **Checks:**
  - `hook-text`, `first-frame`, `first-second-motion`
  - `length`, `pacing`
  - `drop-on-beat`, `drop-on-motion`
  - `titles-clear` (no transition while a title enters or leaves), `glitch-cap` (one per 2 beats)
  - `text-safe`, `loop-seam`
  - `loudness` (−14 ± 1 LUFS, ≤ −1 dBTP), `music-licence`
- **Severity:** a fail blocks `final`; a warning is recorded in `check.json`.
- **Origin:** the thresholds are studio practice from §1 and from Grok's reviews (2026-12-05), not YouTube rules.

## 5. Taste and honesty
- **Titles:** a question or an instruction ("ركّز في الحركة", "تعرف تعمل كده؟"), never a claim the footage does not prove. A training-range clip is not a "clutch". No fake stats, no fake follower counts.
- **Third-party material:** the owner's own gameplay is fine for the channel. No game logos added, no other creators' clips, no ripped trending audio.
- **Effects follow the music:** one big hit on the drop, slow motion only on real hits, a single glitch.

## 6. Next (not active)
- **Subject-tracking reframe** (Resolve Smart Reframe): a full-bleed crop that follows motion from `motionmap`.
- **Formats beyond `hype` and `reel`:** split-screen (story + satisfying gameplay), countdown (top 3), before/after, reaction with a facecam.
- **Text behind the subject** (needs a person matte).
- **Spoken Shorts:** auto captions in the Shorts line for clips with speech.
