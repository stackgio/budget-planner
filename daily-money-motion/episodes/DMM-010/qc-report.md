# DMM-010 — quality-control report

**File:** `video/renders/daily/DMM-010/DMM-010_v01.mp4` · sha256 `20f6756dc20d5237458cb20d351ae9c7fe945d39d03ad11e2ee2064ae07eb5c5`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.5.** **Average creative score 9.0.**
**Renders:** v01 (1 of max 4), plus 3 still rounds. **Run:** scheduled firing for 2026-12-02.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** two people put the same $1,000 of gifts on a credit card; the one who pays the full bill pays $1,000, the one who pays only the minimum pays $1,787.87 over 71 months.
- **Narration only:** 43 words, five short sentences (max 10 words), plain words, explicit "Two people … One … One …". ✅
- **Sound off:** two labelled gifts (A green, B red); a tear-off calendar DEC 2026 → JAN 2027 → … → NOV 2032 ("GIFTS BOUGHT", "FIRST BILL", "MONTH n OF PAYING"); tags "A · PAYS THE FULL BILL / PAID IN FULL · JAN 2027 / $1,000 / $0 INTEREST" and "B · PAYS THE MINIMUM / PAID SO FAR / STILL OWES …"; stamps "PAID ✓" and "PAID OFF"; "+$787.87 INTEREST". ✅
- **Takeaway in words:** "SAME $1,000 OF GIFTS. / MINIMUM: +$788 & 71 MONTHS." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (10 words):** "These gifts could take almost six years to pay off." Frame 0: both gifts + "ALMOST / 6 YEARS?" stamp.
- **Spoken CTA:** "Pay in full and follow for more." On screen from "follow": "+ FOLLOW STACK WITH GIO" / "SAVE THIS BEFORE YOU SHOP".
- Automated: hook 10 words PASS, CTA verb "follow" PASS, on-screen CTA declared PASS.

## Accuracy
- **22.36% APR** verified from the primary source: Federal Reserve G.19 Consumer Credit (released Nov 6, 2026), commercial bank credit card plans, *accounts assessed interest*, 2026 Q3 (preliminary). (All accounts: 21.19%.)
- **EXAMPLE assumptions, on screen:** $1,000 of gifts in Dec 2026; minimum payment = 1% of balance + that month's interest, at least $25 (a common issuer formula); no new charges; APR constant. "Your card may differ."
- Computed month by month in `facts.ts`: **71 months** (Jan 2027 → Nov 2032), total paid **$1,787.87**, interest **$787.87**. A pays the first statement in full: $0 interest (grace period). "Almost six years" and "almost eighteen hundred" are asserted in code.

## Automated QC on the final (`qc_episode.py DMM-010 DMM-010_v01.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -18.3 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -5.2 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.7 dBFS RMS vs everything else -57.8 dBFS → 40.0 dB below (min 20) |
| audio | SFX peak | PASS | -32.8 dBFS (max -24) |
| audio | no background music | PASS | 77 SFX-silent 100 ms windows; 1 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-19.0 1s:-18.1 2s:-19.9 3s:-15.8 4s:-19.0 5s:-15.8 6s:-17.8 7s:-18.1 8s:-20.1 9s:-16.1 10s:-27.5 11s:-54.4 12s:-48.8 13s:-61.1 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 40/40 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.095 s over 39 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 34 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "These gifts could take almost six years to pay off." (10 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Pay in full and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS BEFORE YOU SHOP |
| picture | frame 0 not blank | PASS | 5.42% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.65 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.2 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.742, 'DMM-002': 0.765, 'DMM-003': 0.788, 'DMM-004': 0.807, 'DMM-005': 0.731, 'DMM-006': 0.793, 'DMM-007': 0.789, 'DMM-008': 0.748, 'DMM-009': 0.815} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames decoded · 15.0 s · H.264 yuv420p · AAC · decode clean · no black frames · no frozen stretch · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | Very literal objects (gifts, calendar, price tags, PAID stamps); the gap is a number and a stamp |
| Hook | 9.0 | Seasonal + time shock, gifts on frame 0; the stamp repeats "ALMOST" from the caption |
| CTA | 9.0 | Spoken + FOLLOW button + topic action "SAVE THIS BEFORE YOU SHOP" |
| Script and accuracy | 9.5 | Fed primary source; month-by-month schedule in code; assumptions labelled EXAMPLE |
| Voice clarity and timing | 9.0 | 40/40 tokens recognised; 10.15 s read |
| SFX levels | 9.0 | No music; one soft rustle for 70 calendar pages (no ticks) |
| Captions | 9.0 | All pages ≤ 2 lines after the still-round fix |
| Visual quality | 9.0 | Colourful gifts, falling snow, a real tear-off animation |
| Transitions and camera | 8.5 | One setup (rise + drift) |
| Layout and safe zones | 8.5 | Passes; empty band between tags and CTA in the first half |
| Payoff | 9.0 | Calendar lands on NOV 2032, PAID OFF stamp, "+$787.87 INTEREST" pill, headline |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor and colour scheme; similarity ≤ 0.815 (lower than DMM-009's 0.835) |
| Likely retention | 9.0 | Seasonal hook; the calendar races for 6 s |
| **Average (all 14)** | **9.0** | (126.5 / 14 = 9.04) |

## Corrections made (root cause → fix)
1. **Three caption pages wrapped to 3 lines; the first collided with the hook stamp (still round 1).** Page breaks were too long. → New breaks (≤ 2 lines each) and caption size 68.
2. **PAID / PAID OFF stamps overlapped the A/B badges and their own sub-lines (still round 1).** → One-line stamps; dates moved into the tags; A/B badges moved to the top-left of each box.
3. **"+$788" payoff too small (still round 1).** → A red pill under B's total.
4. **"B · PAYS THE MINIMUM" label close to the right UI band (still round 2).** → Gift B moved 10 px left, label 21 px.
5. **Lighter, more colourful frames** (red/green gifts, cream calendar) to move away from the dark look flagged on DMM-009 (similarity now ≤ 0.815).

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tags one chime as "[ding]".
- The minimum-payment rule varies by issuer; the result is an EXAMPLE (labelled). Many cards also add new purchases, which would make it longer.
- No viral reference adapted; topic demand is an ASSUMPTION (several recent reels on the same idea, counts not fetched).
- ElevenLabs plan must allow commercial use (open item since DMM-003).
