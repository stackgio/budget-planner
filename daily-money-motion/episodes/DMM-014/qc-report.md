# DMM-014 — quality-control report

**File:** `video/renders/daily/DMM-014/DMM-014_v01.mp4` · sha256 `7d1aec00019140a1eb1203b8c9ccc1a6138423408d64094df1f65179caadba04`
**Automated QC:** 0 FAIL / 1 WARN (explained below; with speech-to-text). **Clarity 9.5.** **Average creative score 9.0.**
**Renders:** v01 (1 of max 4), plus 2 still rounds. **Run:** scheduled firing for 2026-12-14.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** Americans save about 4 cents of every dollar; saving 10 cents instead turns $4,000 a month into $400 saved a month, $4,800 a year.
- **Narration only:** 39 words, short sentences, explicit comparison words "instead" and "versus". ✅
- **Sound off:** two labelled grids "AVERAGE · SAVES 4¢ OF $1" vs "YOU · SAVE 10¢ OF $1", legend "$1 = 100 PENNIES · SAVED · SPENT", "$160 /MONTH" vs "$400 /MONTH", "EXAMPLE · PAY $4,000 A MONTH", 12 stacks J–D with "SAVED IN 1 YEAR $4,800". ✅
- **Takeaway in words:** "SAVE 10¢ OF EVERY $1. / = $4,800 A YEAR." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (8 words):** "Americans save about four cents of every dollar." Frame 0: "AMERICANS SAVE ABOUT / 4¢ PER $1?" + the two penny grids.
- **Spoken CTA:** "Save this and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "SAVE THIS FOR YOUR NEXT PAYDAY".
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary data):** BEA personal saving rate, October 2026 = 4.1% of disposable personal income (FRED PSAVERT, vintage 2026-11-26). "About four cents" = 4.1% rounded (asserted in `facts.ts`).
- **EXAMPLE (on screen):** $4,000 a month pay; 4% = $160, 10% = $400 a month; $400 × 12 = $4,800 a year, no growth. At exactly 4.1% the average would be $164; the video uses the rounded 4¢ consistently.
- The saving rate is an economy-wide average of disposable income, not a typical household's rate; the caption says "Americans save about", matching how the statistic is commonly reported.

## Automated QC on the final (`qc_episode.py DMM-014 DMM-014_v01.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.3 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.7 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -16.8 dBFS RMS vs everything else -56.4 dBFS → 39.6 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 92 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.9 1s:-16.8 2s:-16.6 3s:-16.8 4s:-17.1 5s:-18.2 6s:-16.2 7s:-16.9 8s:-17.5 9s:-16.9 10s:-50.5 11s:-240.0 12s:-240.0 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | WARN | 33/34 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.057 s over 27 aligned words |
| speech | STT audio events | PASS | ['[bell dings]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 28 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Americans save about four cents of every dollar." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Save this and follow for more." → ['follow', 'save'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS FOR YOUR NEXT PAYDAY |
| picture | frame 0 not blank | PASS | 4.05% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.96 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.2 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.739, 'DMM-002': 0.771, 'DMM-003': 0.764, 'DMM-004': 0.78, 'DMM-005': 0.773, 'DMM-006': 0.816, 'DMM-007': 0.78, 'DMM-008': 0.75, 'DMM-009': 0.776, 'DMM-010': 0.769, 'DMM-011': 0.778} (mean best-match; max 0.85) |

**0 FAIL · 1 WARN**

**The WARN, explained:** STT intelligibility 33/34. The transcript is word-for-word correct ("…that's 160 versus 400…"); the speech-to-text wrote the spoken "one sixty" as "160", and the QC normalizer turns the planned words "one sixty" into 1 and 60, so one token does not match. This is a measuring gap for "one sixty"-style numbers, not a speech problem.

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | Two labelled dollars side by side; saved pennies are gold; amounts under each |
| Hook | 9.0 | Surprising small number on frame 0 |
| CTA | 9.0 | Spoken + button + "SAVE THIS FOR YOUR NEXT PAYDAY" |
| Script and accuracy | 9.0 | BEA data; example labelled; 4.1% rounded to 4¢ (noted) |
| Voice clarity and timing | 9.0 | Transcript fully correct; 9.6 s read |
| SFX levels | 9.0 | No music; chimes on each reveal, one swell under the stacks (no ticks) |
| Captions | 9.0 | ≤ 2 lines per page, no split numbers after the fix |
| Visual quality | 8.5 | Clear but dense: 200 small pennies |
| Transitions and camera | 8.5 | Rise + drift; no cuts |
| Layout and safe zones | 9.0 | Passes; balanced after round 2 |
| Payoff | 9.0 | 12 stacks + counter to $4,800 + headline |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (penny grids); best-match similarity 0.816 |
| Likely retention | 9.0 | Relatable payday comparison |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Narration ran 7.9 s (first take), leaving 7 s with nothing said, and gave only the $400.** → Script rewritten with an explicit comparison ("one sixty versus four hundred"); 9.6 s.
2. **Still round 1: the YOU grid sat close to the right UI band, the grid titles crowded the fading hook stamp, and a caption page split "four | cents".** → Smaller spacing (36 px) and grids moved down; page breaks moved to sentence and number boundaries.
3. **v01 QC: spelling FAIL on "Americans".** Root cause: the offline dictionary has no proper nouns. → Added "americans" to `config.json → qc_thresholds.allowed_words` (a correct word, not a typo), QC re-run on the same file: PASS.
4. **Cover:** taken at frame 420 (headline in, $4,800 complete), not the render script's fixed frame 372.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tagged a chime as "[bell dings]".
- The penny grids are detailed; on a small phone screen the 4 vs 10 gold pennies should still read, but this is judged from stills only.
- No viral reference adapted; topic demand is an ASSUMPTION (no counts fetched).
- ElevenLabs plan must allow commercial use (open item since DMM-003).
