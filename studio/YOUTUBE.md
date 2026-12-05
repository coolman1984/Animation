# YOUTUBE — code-made videos and Shorts at a professional channel's level

Owner order 2026-12-04: "videos and Shorts on YouTube made as code in the browser, then turned into professional uploads".
This is the YouTube layer on top of the house method (`QUALITY_PLAYBOOK.md` §0 wins on taste). It adds what is specific to YouTube:
the two shapes, the retention craft and the upload pack. Craft rules here are studio practice, not YouTube facts; platform facts carry a source.

## 1. Two shapes, two engines of attention
| | Short | Video |
|---|---|---|
| Canvas | 1080×1920, Studio Engine `--format=shorts` | 1920×1080, `--format=youtube` |
| Length | ≤ 180 s uploads as a Short (vertical or square) | anything; chapters from 10 s each |
| Job of the first second | stop the thumb: motion and the promise are already on screen at frame 0 | confirm the title/thumbnail promise within ~5 s, then open a question |
| Text | inside the Shorts band x 48–888, y 288–1248 (right side = buttons, bottom = channel + caption) | 5 % margins |
| Ending | loops: the last frame leads back into the first (no "thanks for watching") | payoff, then one next step; end screen space in the last 5–20 s |
| Captions | burned in, ≤ 5 words a chunk (story shorts already do this) | uploaded `.srt` (Arabic + English), burned only for stylised titles |

## 2. Retention craft for code-made films (what top explainer channels do)
1. **Promise → proof → payoff.** Line one names the viewer's question; every scene answers part of it; the payoff is a visual, not a sentence.
2. **One visual idea per beat, a change every 2–4 s.** A new shape, camera move, colour world or reveal — a "pattern change", never a random effect. The critic's `edit-pace` already measures holds.
3. **Show the mechanism.** Code's advantage over stock footage is that things can *transform*: morph the problem into the answer (`shape`/`path` morph, `cards` before/after, exploded/ghosted views from `VISION_3D_AND_MOTION.md`).
4. **One hero object across the film** (QUALITY_PLAYBOOK §1): the thing that moves from scene to scene gives the eye a thread to follow.
5. **Open loops.** Ask before you answer ("why does this fail?" … two scenes later … the answer). For videos, the chapter title is the loop.
6. **Sound sells the cut.** One hook that returns, a hit on every visual event (the engine does this per element), −14 LUFS master.
7. **Read hold.** Keep each line ≥ 1.8 s; for Shorts a viewer reads on a phone at arm's length: Arabic ≥ 34 px at 1080 wide (critic `type-size`).
8. **Series, not singles.** One look per channel (`styles/` cards, one brand.json), one recurring opening grammar, one end grammar — channels are recognised by consistency.

## 2a. Trend Shorts from footage + music
Gameplay, sport or action clips with real music: THE SHORTS LINE (`SHORTS.md`, `node studio.mjs shorts …`), with its own gate (hook, pacing, drop, loop, safe text, loudness, licence).

## 2b. Cartoon story Shorts
For a story Short with characters (history, science, "how did this happen"), use skill `claude-animated-shorts` (`toolkit/claude-animated-shorts/`):
its script formula, camera numbers and look reports are summarised in `TECHNIQUES.md` (2026-12-04).
First one made: `engines/remotion/src/videos/bridge-ar/` (Arabic narration on a finished picture, 2026-12-05; LEDGER there).

## 3. Production path
1. Plan: `node studio.mjs director plan` (or `story.mjs` for a narrated painted short) → `films/<film>/spec.json`.
2. Add `"chapter": "<title>"` to the scenes that start a chapter (videos only).
3. For a Short: `--format=shorts`; reuse a reel cut's overrides automatically (`reel: {}` applies first, then `shorts: {}`).
4. `run.mjs <film> --format=shorts --stage=stills` until the text gate passes, then the one final render (`STUDIO.md`).
5. **Upload pack:** `node studio.mjs youtube <share.mp4> --spec=studio-engine/films/<film>/spec.json --title="…" --fix`
   → `<video>.youtube/`: `REPORT.md` (codec, colour, audio, fps, loudness, Short or video, chapter rules), `chapters.txt`,
   `description.txt` (skeleton: the owner's words only), three thumbnail candidate frames, captions copied if `<video>.srt` exists,
   and with `--fix` a copy mastered to −14 LUFS / ≤ −1 dBTP with the picture stream untouched.
6. Thumbnail for videos: skill `thumbnail-poster` + `node studio.mjs cover` (≤ 4 words, one face/object, high contrast). Shorts pick a frame in the app.

## 4. Facts and their sources (check again at delivery)
- Upload settings: MP4, H.264, yuv420p, BT.709 for SDR, AAC — YouTube Help "Recommended upload encoding settings" (support.google.com/youtube/answer/1722171).
- Chapters: first at 0:00, at least three, each at least 10 s — YouTube Help "Video chapters".
- Shorts length: vertical or square up to 3 minutes (YouTube, October 2024 change).
- Loudness: YouTube does not publish a target; −14 LUFS integrated is the common working value (studio target, not a mandate).
- Shorts text band [48, 288, 888, 1248]: third-party measurements disagree (≈ 888×1500 to 900×1160 centred); this is the strictest one.
  Always check one frame in the real YouTube app before posting.

## 5. Proof (2026-12-04)
`aixhr` (a reel built for Meta's band) re-run with `--format=shorts --stage=stills`: the gate refused it — the CTA pill, the host
names and the comparison cards sit under the Shorts buttons/caption. A reel is not automatically a Short: recompose with `shorts: {}` overrides.

## 6. Upload to the channel and fetch for study (2026-12-04)
**Upload** (`lib/ytupload.mjs`, YouTube Data API v3, no packages):
1. One time, on the PC that will upload (owner, ~10 minutes): in Google Cloud Console create a project → enable "YouTube Data API v3" →
   OAuth consent screen (External, add your own Google account as a test user) → Credentials → OAuth client ID → "Desktop app" → download the JSON
   to `~/.config/animation-studio/youtube-client.json` (or set `STUDIO_YT_CLIENT`). Never put it in a repo.
2. `node studio.mjs youtube login` — opens Google sign-in; the refresh token is saved beside the client file (mode 600).
3. `node studio.mjs youtube upload <share.mp4> --title="…"` — takes `description.txt` and `captions.srt` from the pack (`youtube <video>`),
   refuses unfilled `<placeholders>`, uploads **private** in resumable 8 MiB chunks, then sets `--thumbnail` and captions.
   `--privacy=unlisted|public` or `--publish-at=<ISO>` (scheduled, stays private until then) only on the owner's word for that video.
   `--dry-run` prints exactly what would be sent. `--synthetic` sets YouTube's altered/synthetic-content disclosure (realistic AI people or places);
   `--kids` only for content made for children. Custom thumbnails need a verified channel.
- Quota: each upload costs about 1,600 of the default 10,000 daily API units (about six uploads a day).
- Cloud sessions: Google's sign-in needs a browser on the same machine, so log in on the owner's PC.

**Fetch for study** (`lib/ytfetch.mjs`, yt-dlp via `node studio.mjs setup youtube`):
`node studio.mjs fetch <url>` → `takes/fetch/<id>/<id>.mp4` + `source.json` (title, channel, licence, rule), ≤ 300 s and ≤ 720p by default,
public/unlisted only, no live streams, no logins or cookies. Then `node reference.mjs analyze <file>` (skill `reference-ingest`).
Standard-licence videos are **study only** (measure timing, motion, structure; never reuse frames, sound or words); Creative Commons videos
may be reused with attribution in CREDITS.md. The cloud session's network blocks YouTube: run it on the owner's PC.
