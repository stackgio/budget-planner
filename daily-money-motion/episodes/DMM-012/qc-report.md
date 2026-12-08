# DMM-012 — quality-control report

**File:** `video/renders/daily/DMM-012/DMM-012_v01.mp4` · sha256 `b92b3ba5efb258423e15e958ae0b8abd2ccddeceb9d562edd96335d1c73613cd`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.5.** **Average creative score 9.0.**
**Renders:** v01 (1 of max 4), plus 2 still rounds. **Run:** scheduled firing for 2026-12-08.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** the average household spent $4,142 eating out; swap one $25 takeout night a week for an $8 home meal and you keep about $884 a year.
- **Narration only:** 42 words, six short sentences, no jargon. ✅
- **Sound off:** frame 0 "EATING OUT, AVERAGE HOME / $4,142?" over a takeout bag; "$4,142 A YEAR" tag; "≈ $80 A WEEK"; TAKEOUT NIGHT $25 → SWAP → HOME MEAL $8; "SAVES $17 EVERY WEEK"; plate ring WEEK n OF 52 → "$884 IN ONE YEAR". ✅
- **Takeaway in words:** "SAME DINNERS. ONE SWAP. / +$884 A YEAR." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (10 words):** "The average home spent over four thousand dollars eating out." Frame 0: "$4,142?" + a steaming takeout bag.
- **Spoken CTA:** "Swap one night and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "SAVE THIS FOR YOUR NEXT TAKEOUT NIGHT".
- Automated: hook PASS (10 words, at the limit), CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source):** BLS Consumer Expenditure Surveys 2025, all consumer units: food $10,633.35 − food at home $6,491.49 = food away from home $4,141.86 → $4,142. Cross-checked: FRED CXUFOODAWAYLB0101M 2025 = $4,142.
- **Computed:** $4,142 ÷ 52 = $79.65 ("about eighty dollars a week", "≈ $80").
- **EXAMPLE (on screen):** $25 takeout vs $8 home meal, once a week: $17 × 52 = $884 ("almost nine hundred"). All numbers in `facts.ts` with runtime assertions on the spoken roundings.
- "Average home" = BLS "consumer unit" (roughly a household); the footnote says "household".

## Automated QC on the final (`qc_episode.py DMM-012 DMM-012_v01.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.5 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -5.3 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 1.0000, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -16.9 dBFS RMS vs everything else -57.1 dBFS → 40.2 dB below (min 20) |
| audio | SFX peak | PASS | -31.8 dBFS (max -24) |
| audio | no background music | PASS | 76 SFX-silent 100 ms windows; 2 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.4 1s:-15.9 2s:-17.6 3s:-16.5 4s:-17.4 5s:-17.9 6s:-17.4 7s:-16.1 8s:-18.3 9s:-18.0 10s:-16.9 11s:-17.2 12s:-46.6 13s:-53.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 37/37 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.079 s over 35 aligned words |
| speech | STT audio events | PASS | ['[beep]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 33 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "The average home spent over four thousand dollars eating out." (10 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Swap one night and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS FOR YOUR NEXT TAKEOUT NIGHT |
| picture | frame 0 not blank | PASS | 7.17% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.61 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.6 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.728, 'DMM-002': 0.789, 'DMM-003': 0.82, 'DMM-004': 0.826, 'DMM-005': 0.745, 'DMM-006': 0.847, 'DMM-007': 0.796, 'DMM-008': 0.79, 'DMM-009': 0.836, 'DMM-010': 0.783, 'DMM-011': 0.804} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | One everyday object, one swap, one counter; every element labelled |
| Hook | 9.0 | Big verified number + question + takeout bag on frame 0 (hook is exactly 10 words) |
| CTA | 9.0 | Spoken + button + topic action "SAVE THIS FOR YOUR NEXT TAKEOUT NIGHT" |
| Script and accuracy | 9.5 | BLS primary source + FRED cross-check; example labelled; roundings asserted in code |
| Voice clarity and timing | 9.0 | 37/37 words recognised; 11.6 s read |
| SFX levels | 9.0 | No music; chimes on each number, one swell under the ring |
| Captions | 9.0 | ≤ 2 lines per page |
| Visual quality | 9.0 | Bright kraft bag, plate with food, plate ring; flat style |
| Transitions and camera | 8.5 | Rise + drift and object moves; no cuts |
| Layout and safe zones | 8.5 | Passes; lower half is empty for ~2 s during the swap (5–8 s) |
| Payoff | 9.0 | 52-slice ring counting to $884 + headline |
| Technical | 9.5 | All checks pass |
| Originality | 8.5 | New metaphor (takeout bag → plate ring), but similarity to DMM-006 is 0.847, just under the 0.85 limit |
| Likely retention | 9.0 | Relatable spending hook; constant motion |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Still round 1: the lower half was empty in the hook, steam ran into the hook stamp, the "SAVES" pill overlapped the ring while it moved, and labels were small in the ring phase.** → Bag made bigger and lower; steam starts after the hook lifts and stops at the swap; the ring appears only after the move; ring bigger; minimum label size.
2. **The render script's fixed cover frame (372) caught the headline mid-animation and the counter at $867.** → Cover re-grabbed at frame 420 (headline in, $884 complete).

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT reported one audio event "[beep]" (a chime).
- **Visual similarity 0.847 vs DMM-006** is close to the 0.85 limit: the next episode should use a lighter or different-colour background.
- $25 / $8 meal prices are an illustrative EXAMPLE, not sourced averages.
- No viral reference adapted; topic demand is an ASSUMPTION (no counts fetched).
- ElevenLabs plan must allow commercial use (open item since DMM-003).
