# DMM-009 — quality-control report

**File:** `video/renders/daily/DMM-009/DMM-009_v03.mp4` · sha256 `568d7e4ba76039c855dca82f3b344f7a00d0273287132d725166555a13fea4f2`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.0.** **Average creative score 9.0.**
**Renders:** v01 → v02 → v03 (3 of max 4), plus 4 still rounds and 3 narration takes (length). Only v03 is committed.
**Run:** scheduled firing for 2026-11-29 (production day; rolling 72 h from 2026-11-17).

## Clarity check (CHECKLIST B2)
- **One-sentence message:** two people put the same $10,000 in the S&P 500 for 20 years; the one who missed just the 10 best days ended with less than half ($35,866 vs $80,619), so staying in mattered.
- **Narration only:** 39 words, five sentences of 6–10 words, no jargon ("S&P 500" only in the footnote). Explicit comparison: "Two people … One stays in … One misses …". ✅
- **Sound off:** two labelled balloons A and B; "BOTH START WITH $10,000"; "↑ HEIGHT = MONEY"; storms labelled "WORST DAYS"; golden gusts labelled "BEST DAY ↑" under A and "✕ MISSED" under B; year 2006→2025; scoreboard "A · STAYED IN $80,619" / "B · MISSED 10 BEST DAYS $35,866"; landing bracket "10 DAYS = $44,753". ✅
- **Takeaway in words:** "10 MISSED DAYS = 56% LESS. / STAYING IN ENDED 2.2× HIGHER." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (0–1.9 s, 8 words):** "Miss ten days and lose more than half." Frame 0: the two balloons + "MISS JUST / 10 DAYS?" stamp under the caption.
- **Spoken CTA:** "Stay in and follow for more." On screen from "follow" to the last frame: "+ FOLLOW STACK WITH GIO" / "SAVE THIS FOR THE NEXT SCARY DAY".
- Automated: hook 8 words PASS; CTA verb "follow" PASS; on-screen CTA declared PASS.

## Accuracy
- Verified from the primary source PDF (J.P. Morgan Asset Management, *Guide to Retirement* 2026, "Impact of being out of the market"; data as of Dec 31, 2025): hypothetical $10,000 in the S&P 500 Total Return Index over 20 years, dividends reinvested, gross of fees: fully invested **$80,619** (11.0%/yr); missed the 10 best days **$35,866**. "Six of the 10 best days occurred within two weeks of the 10 worst days."
- Computed in `facts.ts`: 56% less (1 − 35,866/80,619), 2.2× (80,619/35,866 = 2.25, rounded down), gap $44,753; "more than half", "eighty thousand", "thirty-six thousand" asserted in code.
- **The flight path between 2006 and 2025 is an ILLUSTRATION** (labelled in the footnote): a simplified shape with the known crashes; gust times are approximate (2008-09, 2020, April 2025); no intermediate dollar values are shown.
- Not advice; past results don't guarantee future ones (footnote, 0–15 s).

## Automated QC on the final (`qc_episode.py DMM-009 DMM-009_v03.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -18.2 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.8 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.9 dBFS RMS vs everything else -57.2 dBFS → 39.3 dB below (min 20) |
| audio | SFX peak | PASS | -29.7 dBFS (max -24) |
| audio | no background music | PASS | 62 SFX-silent 100 ms windows; 3 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-18.2 1s:-16.2 2s:-17.3 3s:-17.6 4s:-19.0 5s:-19.4 6s:-18.6 7s:-17.3 8s:-20.0 9s:-17.4 10s:-20.1 11s:-45.8 12s:-88.4 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.079 s over 30 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 27 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Miss ten days and lose more than half." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Stay in and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS FOR THE NEXT SCARY DAY |
| picture | frame 0 not blank | PASS | 5.46% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.62 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.5 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.721, 'DMM-002': 0.779, 'DMM-003': 0.805, 'DMM-004': 0.835, 'DMM-005': 0.754, 'DMM-006': 0.816, 'DMM-007': 0.8, 'DMM-008': 0.78} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames decoded · 15.0 s · H.264 yuv420p · AAC · decode clean · no black frames · no frozen stretch · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.0** | Two labelled balloons, "HEIGHT = MONEY", labelled storms/gusts, scoreboard and a gap bracket; the *why* (best days sit next to the worst) is only shown, not said |
| Hook | 9.5 | 8-word loss hook + "10 DAYS?" stamp + both balloons on frame 0 |
| CTA | 9.0 | Spoken "Stay in and follow for more" + FOLLOW button + topic action "SAVE THIS FOR THE NEXT SCARY DAY" |
| Script and accuracy | 9.5 | Primary-source numbers, all in `facts.ts`; illustrative path labelled |
| Voice clarity and timing | 9.0 | 36/36 tokens recognised; max sync error 0.08 s; 10.5 s read |
| SFX levels | 9.0 | No music; one soft whoosh per gust cluster (no ticks); ducked under the voice |
| Captions | 9.0 | ≤ 2 lines per page |
| Visual quality | 8.5 | Clean, but simple flat balloons and a lot of empty sky in the first half |
| Transitions and camera | 8.5 | One setup by design (rise + constant drift) |
| Layout and safe zones | 8.5 | Auto safe-zone check passes; the bottom (scoreboard, CTA, footnote) is dense |
| Payoff | 9.0 | Landing flash + gold bracket "10 DAYS = $44,753" + takeaway headline |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (balloons/gusts) and a new topic for the channel; similarity 0.835 to DMM-004 (same dark style; under the 0.85 limit) |
| Likely retention | 9.0 | Loss hook; voice to 10.7 s; flight + payoff + CTA moving to the end |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Narration too long (14.6 s, then 14.0 s).** Commas and colons made ElevenLabs pause. → Rewrote with fewer clauses and no colons: 10.5 s (3 takes, same voice).
2. **Frame 0 and 2 s had no subject (still round 1).** The balloons faded in on "Two people". → Both balloons visible from frame 0 (the hook visual), the "0,000" label pulses on "Two people".
3. **"MISS JUST" collided with the 2-line caption (still round 1).** → Hook stamp moved down to y 392.
4. **Balloon A touched the headline at landing (still round 1).** → Top altitude lowered (TOP 600 → 700).
5. **"✕ MISSED" tag sat in the right UI band (still round 2).** → Moved under B's basket.
6. **The metaphor wasn't labelled (v01 review).** → "↑ HEIGHT = MONEY" (fades before it can overlap B late in the flight).
7. **Landing revealed nothing new (v02 review).** → Gold gap bracket "10 DAYS = $44,753".
8. **QC tool bugs (v01: 1 FAIL, 2 WARN, all false):** "thirty-six" lost its hyphen (spelling FAIL, STT miss); number collapsing ran across sentence ends ("eighty thousand. One" → 80001); the sync check required 80% exact matches although 9/39 words were numbers. → Split hyphenated words, mark sentence ends, measure sync over non-number words. Checked offline on DMM-005…009 transcripts: all full match.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tags one chime as "[ding]".
- The flight path is illustrative; a viewer might read the mid-flight heights as data (footnote says "Flight path is an illustration").
- Visual similarity 0.835 to DMM-004 (limit 0.85): same dark style family; the next episode should use a lighter or different palette/layout to stay clear of the limit.
- Reference performance: the counts found are modest (best 34,541 plays); no reference was adapted.
- ElevenLabs plan must allow commercial use (open item since DMM-003).
