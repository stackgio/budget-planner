# Stack With Gio — Weekly Trial Reel Playbook

This is the standing brief. Every scheduled run reads this file first, then
does only its own day's job. It is the operating version of Gio's original
assignment (given in the conversation that created the schedule, 2026-12-17).

**Deliverable:** ONE finished, research-backed, ready-to-post MP4 every
**Wednesday 8:00 AM America/New_York**, plus a short report. Never downgrade
to an ideas list. Never publish to any social account: Gio posts manually.

---

## 0. Start of every run (containers are fresh)

```bash
cd "$(git rev-parse --show-toplevel)"
git fetch origin claude/friendly-ramanujan-ov1hn0 && git merge --ff-only FETCH_HEAD || true
bash swg-lab/scripts/setup.sh          # faster-whisper + video/node_modules
```
- Remotion cannot download its own browser here. Always pass
  `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
  (or export `REMOTION_BROWSER_EXECUTABLE` to that path).
- End of every run: `git add swg-lab && git commit` and
  `git push -u origin claude/friendly-ramanujan-ov1hn0` (retry with backoff).
  The repo is the only memory that survives between runs.
- Append one line to `swg-lab/RUNLOG.md`: date, run type, what was done, what failed.

## 1. Brand (non-negotiable)

- Beginner-first personal finance, investing, wealth building. Audience: young
  adults, everyday workers, paycheck-to-paycheck, people who find investing confusing.
- Voice: educational, relatable, straightforward, trustworthy, modern, confident
  not arrogant, "learning alongside you." Not a guru.
- Visuals: **matte black, bright green, white**. Premium motion graphics, realistic
  objects, clean financial visuals, modern type. **Faceless. No Marcus or any
  recurring character** unless Gio asks. (The `/motion` skill defaults to cream +
  Marcus: override it; use its `cinematic` look or a custom black/green scene set.)
- Do not reuse the exact same template two weeks in a row.

## 2. Tools and known limits (verified 2026-12-17)

| Need | Tool | Notes |
|---|---|---|
| My analytics | Windsor MCP: `instagram` acct `17841435438181264` (@stackingwithgio), `facebook_organic` acct `805982039254497` ("Stacking with me") | **Trial plan = last 30 days only.** IG field `media_reposts` errors (Instagram Login account); `media_follows`/profile visits unsupported for Reels. FB Reels give `post_video_followers`, replays, avg watch, length. Field lists: see `scripts/windsor_fields.md`. |
| Benchmarks | `python3 swg-lab/scripts/benchmarks.py` | Reads `analytics/snapshots/{ig,fb}_<date>.csv`, writes `analytics/benchmarks.md`. |
| External research | Firecrawl: `alexandria_library_read` with `scrapecreators tiktok/user-videos` (1 credit/creator, real play/share/save counts), `instagram/user-reels`, `virlo-ai short-form-videos/*`; skill `cat /library/skills/firecrawl/creator-outlier-research/SKILL.md` | Keep spend modest (≈10–25 credits/run). Plain web search is thin for Reels. |
| vidIQ | — | **Out of credits** as of 2026-12-17. Do not call paid vidIQ tools unless Gio says he added credits. |
| Voice | ElevenLabs REST (proxy injects key; send `xi-api-key: dummy`). **"Stack voice" = `xwJCF4OpyrvnHPQlIyZD`** | Gio explicitly asked for TTS in this voice (overrides the /motion "never generate a voice" default). `/v1/text-to-speech/{id}/with-timestamps` for alignment. Use the default output format: `mp3_44100_192` returns 403 on this plan. Reference build: `video/src/videos/swg-demo-stock-vs-etf/`. Budget: one full take + ≤3 partial re-takes per video. Never buy credits. |
| Whisper | `python3 swg-lab/scripts/transcribe.py voice.mp3 script.txt` | Local faster-whisper (free). Reports diff vs script, gaps > 0.6 s, low-confidence words. |
| Video | Remotion in `video/` (`/motion`, `/graph`, `/battle`, `/rankings` pipelines), FFmpeg | 1080×1920, 30/60 fps, H.264 + AAC, yuv420p. |
| Delivery | `SendUserFile` (status `proactive`, display `render`) + MP4 committed to `swg-lab/trials/NNN-slug/` | |

If a tool fails, find a supported alternative, and record the limitation in
`RUNLOG.md`. Never pretend to monitor or verify something you did not.

## 3. Weekly schedule (America/New_York)

| When | Run | Job |
|---|---|---|
| Thu–Sun ~11:17 | **Research** | §4. Also do any due performance check-ins (§9). |
| Mon ~10:23 | **Analytics + selection** | §5 then §6: fresh Windsor pull, benchmarks, evaluate past trials, 10+ concepts, score, pick one. Write `trials/NNN-slug/BRIEF.md`. |
| Tue ~9:07 | **Production** | §7–§8: fact-check, script, voice, storyboard, build, render, full QC, fix, final render. Commit MP4. |
| Wed ~7:41 | **Delivery** | Re-verify final MP4 exists and passes QC (finish it if Tuesday didn't). Send it with the §10 report before 8:00. |

If a run finds the previous day's step missing, it does that step first.

## 4. Research run (Thu–Sun)

1. Pull latest 10–30 videos for 4–6 creators from `research/creators.md`
   (rotate; always include 1–2 creators **outside** finance with transferable formats).
   Add newly discovered creators to the watchlist.
2. Compute each video's **outlier score = views ÷ that creator's median of the
   same pull**. Only log videos ≥ 3× or with standout saves/shares ratios.
   Prefer last 7–14 days; note durable 30–90-day patterns separately.
3. For each logged video, append an entry to `research/database.md`: link, date,
   creator, verified metrics (exactly as returned, with source), outlier score,
   format, hook (first line / first frame if known from caption/transcript),
   why it likely worked (curiosity, payoff, share/save/rewatch reason), and the
   transferable lesson for Stack With Gio. Mark anything not observed as
   "not verified". Never invent retention, saves or shares.
4. Note recurring audience questions (from comments on Gio's posts via Windsor
   `comment_text`, and creators' comment counts/topics) in `research/questions.md`.
5. Keep it to one focused pass. Commit.

## 5. Monday analytics

1. Windsor pull, last 30 days (the trial maximum), both platforms, every field in
   `scripts/windsor_fields.md`. Save as `analytics/snapshots/{ig,fb}_<today>.csv`
   (same columns as existing snapshots; assign topic + format labels by reading captions).
2. `python3 swg-lab/scripts/benchmarks.py` → `analytics/benchmarks.md`.
3. Update `analytics/insights.md`: what's working on IG vs FB (separately), what to
   keep, stop, and try. Compare with last week's version. Account for post age.
4. Evaluate delivered trials (§9).

## 6. Idea selection (Monday)

Develop **≥ 10 concepts**, each with a hook, format, lesson, and evidence links.
Score /100: hook & stopping power 15 · my-analytics evidence 15 · external evidence 15 ·
educational value 15 · simplicity 10 · shareability 10 · rewatch 5 · save 5 ·
visual storytelling 5 · originality 5. Starting mix: 40% my data / 35% external /
25% experiment; adjust with evidence and note why. Pick the best overall, not the
most popular topic. Write all scores to `trials/NNN-slug/CONCEPTS.md` (not sent to
Gio) and the winner's plan to `trials/NNN-slug/BRIEF.md`: hypothesis, what's being
tested, format, target length, key facts to verify, visual approach.

## 7. Production (Tuesday)

**Fact-check first.** Every number in `trials/NNN-slug/SOURCES.md` with an
authoritative source (IRS, SEC/Investor.gov, FINRA, Fed, BLS, fund providers:
Vanguard, Fidelity, Schwab, BlackRock/iShares, State Street, Invesco) and the date
checked. Historical returns: consistent date ranges, total return with dividends
reinvested when relevant, computed with `video/scripts/fetch_prices.py` +
`compute.py`. Hypotheticals labelled "Example" / "Hypothetical" on screen.
No guarantees. Include the key risk in one plain sentence.

**Script.** Write ≥ 5 hooks, pick the strongest. Frame 0 must communicate value
before audio. No "hey guys / welcome back / in today's video / did you know".
Every line earns its place; zero-knowledge viewer must follow it. Answer only the
relevant of: what is it, how it works, why it matters, how to apply it.
Spoken-delivery formatting: spell numbers and tickers for TTS (e.g. "V-O-O",
"zero point zero three percent"), short sentences, deliberate pauses with
punctuation/line breaks. Loop the ending to the opening where natural. CTA only
if natural. Length = what the lesson needs.

**Voice.** ElevenLabs Stack voice, model `eleven_multilingual_v2` (or the newest
expressive model the account offers), start: stability ~0.40, similarity 0.80,
style ~0.25, speed 1.0–1.05. Generate with timestamps. Run `transcribe.py`; listen
via Whisper diff + gaps + low-confidence words; regenerate only the bad lines
(stitch at natural pauses with short crossfades). Master with FFmpeg: high-pass
80 Hz, gentle de-ess, light compression, `loudnorm=I=-14:TP=-1.5:LRA=7`, trim
dead air > 0.5 s. **Don't use SSML `<break>` tags with the Stack voice:** they produced garbled sounds in Trial #1. If a take is clean but rushed, add 0.15–0.3 s pauses between sentences in post (cut at word-gap midpoints with 6 ms fades, then shift words.json). Background music only if properly licensed and ≥ 18 dB under voice.

**Visuals.** Storyboard in `trials/NNN-slug/STORYBOARD.md` (scene, line, visual,
on-screen text ≤ 6 words, cue word, transition reason). Visuals must explain the
narration and work on mute. Real logos only from official sources; accurate
charts only from verified data. Avoid tiny text, overlaps, gratuitous motion,
glow overload, cheap stock. Build in `video/src/videos/<slug>/` (or the right
pipeline), animations keyed to word timestamps.

**Captions.** Burned in from Whisper/ElevenLabs word timings, phrase-sized chunks,
key numbers/terms in green, inside safe zones (keep clear: top ~220 px, bottom
~380 px, right ~140 px on 1080×1920), never covering the demo.

**Export.** 1080×1920, 30 or 60 fps, H.264 high, yuv420p, AAC 48 kHz,
`-movflags +faststart`, no watermark, no padding intro/outro.

## 8. QC (must pass before delivery)

Render the real file. `ffprobe` specs; `ffmpeg -vf blackdetect` and `silencedetect`;
extract a frame every ~1 s into a contact sheet and **open it** plus every beat
frame; Whisper transcript of the final MP4 vs script. Check spelling, facts, math,
pronunciation, robotic delivery, missing/repeated words, caption sync, clipping,
overlaps, logos, contrast, transitions, pauses, audio peaks, readable numbers,
weak first frame/ending, visuals contradicting narration. Review as: beginner,
fast scroller, sound-off viewer, experienced investor, would-be sharer. Fix and
re-render (up to 3 rounds). Record results in `trials/NNN-slug/QC.md`. Report any
unresolved issue honestly.

## 9. Performance tracking

`tracker/experiments.csv` is the permanent record (one row per trial; update in
place). Each research/Monday run: search Windsor (last 30 days) for posted trials,
matched by caption keywords, posting date ≥ delivery date, and duration. Never
assume a trial was posted. Record check-ins at ~24 h, 72 h, 7 d, 14 d, 30 d in
`tracker/checkins.csv`. Compare with the benchmarks at similar age. Classify:
Breakout (≥ 5× median views or ≥ 90th pct on saves/shares per 1K) · Strong (≥ 2×
or ≥ 75th pct) · Average · Under (< 0.5× and below median ratios) · Insufficient
data (not found / < 72 h / Trial Reel analytics not exposed — say which). Write
lessons + recommended next experiment. One result is a signal, not a conclusion.
Windsor only holds 30 days: the 30-day check must happen before day 30 rolls off.

## 10. Wednesday delivery message

Send the MP4 first (SendUserFile, proactive, render), then:

```
STACK WITH GIO — WEEKLY TRIAL REEL #N
1. Final video: (attached) · duration · file path in repo
2. Title
3. What we're testing (1–2 lines)
4. Why this idea (3–5 bullets: Windsor findings + external evidence with links)
5. Final voiceover script (exact)
6. Instagram caption (search-friendly keywords in sentences + 3–5 hashtags)
7. Facebook caption (clear, shareable, one natural question)
8. Cover text (≤ 5 words)
9. Performance targets (vs. actual medians/percentiles from benchmarks.md, IG and FB separately)
10. Sources
```
Concise. No research paper. Then update tracker row (delivered date, etc.).
