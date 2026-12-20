# DMM-016 — quality-control report

**File:** `video/renders/daily/DMM-016/DMM-016_v01.mp4` · sha256 `2ec3a8ea92096fd04f8eb6c5b32ab1236c2de4b7838e8f9f5660a0033aa4f724`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.5.** **Average creative score 9.04.**
**Renders:** v01 (1 of max 4), plus 3 still rounds. **Run:** scheduled firing for 2026-12-20.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** the average new car payment is $787 a month; when the loan is paid off, keep paying that $787 to yourself: two years is $18,888.
- **Narration only:** 37 words, short sentences, the turn "Pay yourself instead". ✅
- **Sound off:** "AVERAGE NEW CAR PAYMENT $787"; CAR LOAN bar 80% → 100% "PAID OFF"; a "$787" cart rolls to the "LENDER" ("EVERY MONTH · TRIP n"); "SWITCH THE TRACK" lever flips; the cart now rolls into the gold "YOU" vault; "EXAMPLE · 24 MONTHS · TO YOU $18,888". ✅
- **Takeaway in words:** "LOAN PAID OFF? / KEEP PAYING YOU: $18,888." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (8 words):** "The average new car payment is seven eighty-seven." Frame 0: "$787" in orange + the cash cart moving.
- **Spoken CTA:** "Keep paying yourself and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "SEND THIS TO SOMEONE WITH A CAR LOAN".
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source):** Edmunds press release (Q3 2026): average monthly payment on financed new vehicles $787 (Q2 2026 $777, Q3 2025 $756). Cross-checked in CNBC (2026-10-06), Forbes Advisor and Yahoo Autos.
- **EXAMPLE:** $787 × 24 = $18,888, no interest (asserted in `facts.ts`); "almost nineteen thousand" checked in code.
- The narration says "new car payment" and the footnote says "financed new vehicles", matching Edmunds' definition.

## Automated QC on the final (`qc_episode.py DMM-016 DMM-016_v01.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.6 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.7 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 1.0000, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.2 dBFS RMS vs everything else -57.3 dBFS → 40.0 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 91 SFX-silent 100 ms windows; 3 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.8 1s:-17.5 2s:-17.7 3s:-17.0 4s:-16.1 5s:-17.2 6s:-19.4 7s:-16.3 8s:-17.5 9s:-22.5 10s:-16.1 11s:-17.8 12s:-50.5 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 35/35 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.076 s over 33 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 33 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "The average new car payment is seven eighty-seven." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Keep paying yourself and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SEND THIS TO SOMEONE WITH A CAR LOAN |
| picture | frame 0 not blank | PASS | 4.47% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 1.03 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.6 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.738, 'DMM-002': 0.772, 'DMM-003': 0.804, 'DMM-004': 0.794, 'DMM-005': 0.736, 'DMM-006': 0.802, 'DMM-007': 0.784, 'DMM-008': 0.756, 'DMM-009': 0.785, 'DMM-010': 0.781, 'DMM-011': 0.756} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · no clipping. **PASS.**
The new spoken-pair rule in `qc_episode.py` (added on DMM-015) worked here: "seven eighty-seven" vs the transcript's "787" matched (35/35).

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | One cart, one switch, two labelled destinations; the action is the message |
| Hook | 9.0 | Big relatable number on frame 0 with motion |
| CTA | 9.5 | Share action that fits the topic ("send this to someone with a car loan") |
| Script and accuracy | 9.5 | Edmunds primary + three cross-checks; example labelled; no growth claimed |
| Voice clarity and timing | 9.0 | 35/35 words; 11.6 s (long end) |
| SFX levels | 9.0 | No music; one swell for the 24 carts (no ticks) |
| Captions | 9.0 | ≤ 2 lines per page after the fix |
| Visual quality | 8.5 | Clear flat drawings; the scene is a little small for the frame |
| Transitions and camera | 8.5 | Rise + drift; no cuts |
| Layout and safe zones | 8.5 | Passes; empty space below the track for the first 7 s |
| Payoff | 9.0 | Carts into the vault, counter to $18,888, headline |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (track switch); best-match similarity 0.804 |
| Likely retention | 9.0 | Everyone with a car loan relates; continuous motion |
| **Average (all 14)** | **9.04** | (126.5 / 14) |

## Corrections made (root cause → fix)
1. **Duplicate check: hook "$787 A MONTH?" too close to DMM-006.** → Hook changed to "THE $787 CAR PAYMENT"; check clean.
2. **Still round 1: the first caption page wrapped to 3 lines and ran into the hook stamp, the hook stamp repeated the caption, and the scene was small with a large empty lower half.** → Shorter caption pages (8 breaks), shorter hook line, a bigger cart (×1.4) and buildings (×1.3), and the branches spread further apart.
3. **Still round 2: the EXAMPLE counter covered the LENDER building, and the cart's left edge crossed the left safe margin.** → The counter moved to the empty space under the track, and the start point moved right. Round 3 fixed the counter text wrapping.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tagged a chime as "[ding]".
- REF-0013 is a topic signal only; it was not watched (no frames inspected).
- ElevenLabs plan must allow commercial use (open item since DMM-003).
