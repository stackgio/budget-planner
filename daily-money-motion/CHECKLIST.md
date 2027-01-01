# Daily Money Motion — production checklist (living document)

Every episode follows this list. **When a problem shows up twice, it gets a line here and, where possible, an automated check in `video/scripts/daily/qc_episode.py`.**

## A. Research (before any design)
- [ ] Use at least two sources. vidIQ is optional because its credits can run out. Free or alternative sources: Firecrawl web search, influencers-club play counts via Firecrawl, YouTube metadata via Firecrawl's youtube-com provider, and the verified library in `research/viral-references.json`.
- [ ] Label every observation **VERIFIED_FRAME / VERIFIED_COUNTS / AI_DESCRIPTION / ASSUMPTION**. Never write "watched" unless actual frames were inspected.
- [ ] Reject references whose success depends on real footage, physical action, a personal identity or third-party clips (DMM-002 lesson).
- [ ] `dmm.mjs check <ID>` and `dmm.mjs search <words>`: no repeated topic, hook, layout, metaphor or visual tag in the last 30 days.

## B. Script and hook
- [ ] One message. About 25–35 words, narration ≤ 12 s, leaving 2–3 s for a designed payoff.
- [ ] The hook is readable on frame 0 **and** there's meaningful motion in the first second.
- [ ] Every number lives in `facts.ts`, computed in code. Hypotheticals are labelled EXAMPLE. Returns are never guaranteed.

## B2. Clarity: anybody can get it (creator rule, 2026-11-18)
- [ ] **The 5-second test:** someone who knows nothing about money gets the point from the narration ALONE, and again from the pictures ALONE (sound off). Write the one-sentence message in `script-storyboard.md` before building.
- [ ] **Plain words.** Short sentences (≤ 10 words each), everyday words, no jargon ("compound", "index fund", "net worth") unless it's explained on screen in the same breath.
- [ ] **Comparisons are explicit.** If two options are compared, SAY the comparison word ("instead", "or", "versus", "two people") and SHOW them as two separate things side by side, labelled. Never merge two alternatives into one object (DMM-005 v03 lesson: the car payment and the investing were drawn as one iceberg and read as one person doing both).
- [ ] **Every symbol is labelled** the first time it appears (what is the iceberg/ring/tray?). No unexplained metaphor.
- [ ] **The ending states the takeaway in words** on screen (a 2-line headline), not only as a picture.
- [ ] Score **Clarity** in qc-report.md; below 9 means NEEDS FIXING, whatever the average.

## B3. Hook and CTA on every video (creator rule, 2026-11-26)
- [ ] **Hook (0–2 s):** the first spoken sentence is ≤ 10 words and creates curiosity or tension (a surprising number, a "you" statement, or a question). Don't open with a setup line.
- [ ] **Hook on screen from frame 0:** `HookStamp` (`components/Hook.tsx`): one big number or claim (e.g. "10× MORE?") that reads with sound off, then lifts away. It must not cover the hero object.
- [ ] **Spoken CTA:** the last sentence carries the CTA (e.g. "…, and follow for more."). Verbs: follow / save / share / comment / send.
- [ ] **On-screen CTA:** `CTACard` (`components/CTA.tsx`) appears on the spoken CTA and stays to the last frame: "FOLLOW STACK WITH GIO" + ONE episode-specific action tied to the topic ("COMMENT YOUR SAVINGS RATE BELOW", "SAVE THIS FOR PAYDAY", "SEND THIS TO SOMEONE WHO…"). It replaces the plain signature. Record it in `metadata.json → cta`.
- [ ] Keep it honest: no "link in bio", giveaway or bait the creator hasn't set up; never promise results.
- [ ] **Automated:** `qc_episode.py` WARNs on a hook over 10 words and FAILs without a CTA.

## B4. v2 Trial Reels standard (creator brief, 2026-12-30). Full spec in `.claude/commands/money-motion.md`.
- [ ] **What the viewer learns:** they leave with ONE thing they didn't know. It is written in `script-storyboard.md` and shown on screen as the "aha" frame before the CTA.
- [ ] **5 beats:** hook ≤ 10 words → setup/contrast (two named alternatives) → visual proof side by side → "aha" takeaway on screen → value-linked CTA plus `CTACard`.
- [ ] **Smooth voice:**
  - sentences of 6–12 words, 6th-grade words, no AI/corporate filler;
  - a comma, "—" or "..." before each reveal number;
  - tickers spaced (`V O O`);
  - check the word timings for rushed or breathless spots (gaps < 0.15 s across a sentence end).
- [ ] **Natural length:** `FRAMES = v2Frames(WORDS, VO_OFFSET)` (0.4 s lead-out); `metadata.duration_frames` and `spec: "v2"` set; no padding.
- [ ] **Audio:** `<Narration>` plays `voice_norm.wav` (−14 LUFS, TP ≤ −1 dBTP); SFX ≥ 20 dB under; no music.
- [ ] **Captions:** `ChunkCaptions`, 1–3 words, one line, the active word emerald; `merge` for numbers and tickers.
- [ ] **Retention:** a visual change every 1.5–2.5 s; a pause-worthy payoff frame just before the CTA.
- [ ] **Look:** `CharcoalStage`, white type, emerald accents; everything in the safe zone.

## C. Voice and audio (permanent default)
- [ ] Stack voice from `config.json → narrator`, via `voice_tts.py` (cached; never regenerate just to fix a mix).
- [ ] **No music.** SFX only, fixed gain, at least 20 dB below the voice during speech, ducked 6 dB. No impacts, no repetitive ticks.

## D. Picture
- [ ] A new metaphor and layout every episode: no reused trays, columns, split dashboards or pipes as the hero.
- [ ] Caption pages are 2 lines or fewer and never overlap the hero object at any camera zoom.
- [ ] No object draws on top of text (z-order). No graphic crosses another label.
- [ ] **The ending is designed:** after the voice ends there's a payoff with motion (a count, a reveal or a loop) and no near-static hold over 1.5 s.

## E. QC gate (run on the exported file)
- [ ] `render.sh` passes the hard export checks.
- [ ] `qc_episode.py <ID> <mp4> --stt` gives 0 FAIL. Each WARN is either fixed or explained.
- [ ] Look at: frame 0, 1 s, 2 s, every transition, the payoff, the last frame, the 4 motion strips and the contact sheet.
- [ ] Write the human-judgment scores honestly. **≥ 9.0 and 0 FAIL → READY FOR MY REVIEW; otherwise → NEEDS FIXING.**

## Recurring problems already seen (and what prevents them now)
| Problem | Seen in | Prevention |
|---|---|---|
| A label shows a final number before the animation reaches it | DMM-001 v01 | Values derive from the same model as the animation; QC beat frames at the payoff |
| Camera push moves text out of the safe area | DMM-001, DMM-002 | Push the scene layer only; **auto: safe-zone band check** |
| Hook phrasing too close to the reference | DMM-001 | Adaptation notes include a "phrases NOT used" line |
| A frame has nothing moving | DMM-002 v1 | **Auto: motion in the first 2 s** |
| Footnote or text crossing a graphic | DMM-002, DMM-003 | The z-order rule; check the payoff frame at full resolution |
| A static end hold | DMM-001, DMM-003 | **Auto: static-hold check (>1.5 s → WARN)** |
| Claimed to have "watched" a reference | DMM-001/002 research | Evidence levels in the library; wording rule above |
| Music and SFX competing with the voice | DMM-003 v02 | **Auto: SFX-under-voice ratio, no-music residual test, voice-untouched test** |
| A 3-line caption hits the hero object | DMM-003 v01 | Caption page breaks are set by hand; review at the narrowest moment |
| Two alternatives drawn as one object; viewer confused ("is everyone paying $700 but not investing?") | DMM-005 v03 (creator feedback) | Section B2: say the comparison word, show the options side by side, labelled; Clarity score ≥ 9 |
| STT/spelling false alarms on spoken numbers ("twenty" vs "20", "thirty-six", "eighty thousand. One") | DMM-005, 007, 008, 009 | `qc_episode.py`: numbers collapsed on both sides, hyphens split, sentence ends respected, sync measured over non-number words; re-verify old transcripts offline after any change |
| Long narration from punctuation pauses (colons/commas) | DMM-009 (14.6 s) | Write the TTS script with few commas and no colons; check the `voice_tts.py` duration before building |
| Cover grabbed mid-animation (headline half in, counter not finished) | DMM-012, 013, 014 | `render.sh` now takes `metadata.json → cover_frame` (default 420); still look at the cover before delivery |
| Spelling FAIL on a proper noun ("Americans") | DMM-014 | Add real words to `config.json → qc_thresholds.allowed_words`, never to hide a typo |
| STT WARN on spoken number pairs ("one sixty" → 160, "nineteen fifty" → 1950) | DMM-014, 015 | `qc_episode.py` `collapse()` joins a 10+ number word after a small number with no hundred/thousand; re-verified on all saved transcripts |
| Visual similarity near the 0.85 limit (template dominates the dHash: caption band, CTA, footnote, dark flat areas) | DMM-012 (0.847), DMM-017 (0.849) | Open: needs a template change or a QC change (hash only the scene area). Recolouring the background alone did not help (DMM-017 v02) |
| Similarity check silently skipped recent episodes (`production-log.json` had no `final_render` for DMM-012…017; nothing writes it) | DMM-012…017 (found on DMM-018) | Fixed: `qc_episode.py` falls back to `episodes/<ID>/metadata.json → final_render`; log backfilled. Also run `dmm.mjs set <ID> final_render <mp4>` at the gate |
| Spelling FAIL on proper nouns ("Americans", "American") | DMM-014, DMM-017 | Add real words to `allowed_words`; consider a proper-noun list |
| v2 "no background music" FAIL with no music in the project: AAC encode noise on the louder −14 LUFS voice sits 28–34 dB under it | V2CHECK v01, DMM-020 v02 | Proved with a PCM render (residual −98 dBFS). QC now flags speech windows only if the residual is < 25 dB under the voice (music sits 12–20 dB under); pauses keep the −55 dBFS absolute check |
| STT writes "Geo" for the brand "Gio"; proper nouns (Gio, months) unknown to the offline spellchecker | DMM-020 | `stt_aliases` {"geo": "gio"}; brand and month names in `allowed_words` |
