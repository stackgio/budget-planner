# DMM-019 — quality-control report

**File:** `video/renders/daily/DMM-019/DMM-019_v02.mp4` · sha256 `049ab49928e1edcae716670715fb87256a0963446c36c677a71c6398ebd21828`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.0.** **Average creative score 9.04.**
**Renders:** v01 → v02 (2 of max 4), plus 2 still rounds. Only v02 is committed. **Run:** scheduled firing for 2026-12-29.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** more than half of U.S. adults feel overwhelmed by money, so you're not alone; for 2027, don't try to fix everything, pick one goal and take one step.
- **Narration only:** 36 words, short sentences, no jargon, no numbers to work out. ✅
- **Sound off:** "OVERWHELMED BY MONEY? 53% ARE" → "53% OF U.S. ADULTS FEEL OVERWHELMED BY THEIR FINANCES", "YOU'RE NOT ALONE" → a knot labelled MONEY WORRIES with tags BILLS / PRICES / DEBT / RENT / SURPRISES / SAVINGS → "FIX EVERYTHING?" struck out → one green thread pulls straight to "ONE GOAL", "STEP 1 ✓". ✅
- **Takeaway in words:** "DON'T FIX EVERYTHING. / ONE GOAL. ONE STEP. 2027." ✅
- Why 9.0, not higher: the knot is a metaphor (labelled, but still a metaphor), and "one goal" is left open for the viewer to fill in. That is deliberate (the CTA asks for it).

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (9 words):** "More than half of Americans feel overwhelmed by money." Frame 0: "OVERWHELMED BY MONEY? 53% ARE" above the knot.
- **Spoken CTA:** "Comment your goal and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "COMMENT YOUR ONE GOAL FOR 2027".
- Automated: hook PASS, CTA PASS (follow + comment), on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source, newsroom.fidelity.com, released 30 Nov 2026):** Fidelity's 18th annual Financial Resolutions study: "More than half (53%) say they feel overwhelmed by their personal finances." Method: national online CARAVAN survey of 3,009 U.S. adults, 8–15 Oct 2026, by Big Village; max margin of error ±1.8%.
- "More than half" = 53% (asserted in `facts.ts`). No dollar figures, no promised outcome.

## Automated QC on the final (`qc_episode.py DMM-019 DMM-019_v02.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -16.9 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.5 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -16.4 dBFS RMS vs everything else -57.5 dBFS → 41.0 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 99 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.0 1s:-14.9 2s:-16.8 3s:-18.5 4s:-17.1 5s:-16.1 6s:-17.5 7s:-16.3 8s:-16.1 9s:-19.5 10s:-14.7 11s:-21.4 12s:-65.9 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.096 s over 36 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 30 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "More than half of Americans feel overwhelmed by money." (9 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Comment your goal and follow for more." → ['follow', 'comment'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · COMMENT YOUR ONE GOAL FOR 2027 |
| picture | frame 0 not blank | PASS | 5.99% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.94 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.5 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.739, 'DMM-002': 0.783, 'DMM-003': 0.828, 'DMM-004': 0.829, 'DMM-005': 0.739, 'DMM-006': 0.825, 'DMM-007': 0.813, 'DMM-008': 0.761, 'DMM-009': 0.808, 'DMM-010': 0.786, 'DMM-011': 0.789, 'DMM-012': 0.83, 'DMM-013': 0.798, 'DMM-014': 0.795, 'DMM-015': 0.813, 'DMM-016': 0.827, 'DMM-017': 0.825, 'DMM-018': 0.83} (mean best-match; max 0.85) |

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.0** | Every symbol labelled; the knot is still a metaphor |
| Hook | 9.0 | Relatable feeling + a big, current number on frame 0 |
| CTA | 9.5 | Comment prompt tied to the message + follow |
| Script and accuracy | 9.5 | Fresh primary source (Nov 2026), exact wording kept |
| Voice clarity and timing | 9.0 | 36/36 STT words; 11.16 s |
| SFX levels | 9.0 | No music; one swell for the pull, soft chimes; 41 dB under the voice |
| Captions | 9.0 | ≤ 2 lines per page; "2027." kept with "in" |
| Visual quality | 9.0 | Coloured round tangle, clean tags, glowing goal line |
| Transitions and camera | 8.5 | Rise + drift, the thread morph; no cuts |
| Layout and safe zones | 9.0 | Fixed after 2 still rounds + v02 |
| Payoff | 8.5 | The thread straightens and a light runs along it; calm rather than big |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (thread knot); similarity max 0.830 (DMM-012/018) vs all 18 past episodes |
| Likely retention | 9.0 | Timely (New Year), emotional, constant motion |
| **Average (all 14)** | **9.04** | (126.5 / 14) |

## Corrections made (root cause → fix)
1. **Still round 1: the knot read as a boxy scribble, mostly green.** Root cause: Lissajous curves fill a rectangle, and the goal thread was the largest and drawn on top. → Polar tangle (wandering radius), smaller goal thread at 75% opacity until it pulls free.
2. **Still round 1: "YOU'RE NOT ALONE" collided with the MONEY WORRIES label; ONE GOAL sat too close to the right band.** Root cause: the stat block was outside the drifting scene layer, so the drift closed the gap. → Stat + pill moved into the scene layer, the knot moved down 25 px, the line shortened.
3. **v01: thread lines showed through the dimmed worry tags, and the final headline repeated the "YOU'RE NOT ALONE" pill.** → Tags keep an opaque background (only their colour dims); the headline is now "DON'T FIX EVERYTHING. / ONE GOAL. ONE STEP. 2027." → v02.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tagged a chime as "[ding]".
- The survey is online and opt-in ("may not be representative", per Fidelity).
- No viral reference adapted; topic demand (New Year money goals) is an ASSUMPTION.
- Similarity is creeping up again (0.830 vs the 0.85 limit) because of the shared template; still an open decision.
- ElevenLabs plan must allow commercial use (open item since DMM-003).
