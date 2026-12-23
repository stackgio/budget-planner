# DMM-017 — quality-control report

**File:** `video/renders/daily/DMM-017/DMM-017_v02.mp4` · sha256 `2d68108eaaeb20b8f5709a47cc7d6bf66b19029d0208239ab7a8c3692737e817`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.0.** **Average creative score 9.0.**
**Renders:** v01 → v02 (2 of max 4), plus 4 still rounds. Only v02 is committed. **Run:** scheduled firing for 2026-12-23.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** your paycheck isn't your wealth; wealth is what you own minus what you owe (typical U.S. family ≈ $216,000); grow what you own, shrink what you owe.
- **Narration only:** 39 words, short sentences, the definition said plainly ("what you own minus what you owe"). ✅
- **Sound off:** "YOUR PAYCHECK ≠ WEALTH"; a scale with labelled "OWN" (house, savings jar, 401(k)) and "OWE" (LOAN, CARD) pans; "OWN − OWE = NET WORTH"; "TYPICAL U.S. FAMILY, 2025 $215,900"; "+ SAVE" drops on OWN, CARD lifts off OWE, "YOUR NUMBER ↑". ✅
- **Takeaway in words:** "WEALTH = OWN − OWE. / GROW ONE. SHRINK THE OTHER." ✅
- Why 9.0: net worth is a slightly abstract idea, and the grow/shrink steps show direction (the beam and dial), not dollars.

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (5 words):** "Your paycheck isn't your wealth." Frame 0: "YOUR PAYCHECK ≠ WEALTH" + a swaying scale.
- **Spoken CTA:** "Check your number and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "WORK OUT YOUR NUMBER TONIGHT".
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source):** Federal Reserve Board, *Changes in U.S. Family Finances from 2022 to 2025* (SCF bulletin, scf26.pdf): real median family net worth $215,900 in 2025. "About two hundred sixteen thousand" = rounded (asserted in `facts.ts`).
- The scale is an illustration: no dollar values are shown for the grow/shrink steps (footnote: "Scale is an illustration").

## Automated QC on the final (`qc_episode.py DMM-017 DMM-017_v02.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -18.0 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.3 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.6 dBFS RMS vs everything else -57.9 dBFS → 40.3 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 89 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-18.3 1s:-19.5 2s:-15.7 3s:-19.6 4s:-16.1 5s:-18.0 6s:-20.2 7s:-14.6 8s:-19.5 9s:-19.0 10s:-17.9 11s:-50.5 12s:-86.2 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.065 s over 35 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 27 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Your paycheck isn't your wealth." (5 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Check your number and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · WORK OUT YOUR NUMBER TONIGHT |
| picture | frame 0 not blank | PASS | 5.72% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.79 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 1.4 s (max 1.5); stretches ≥1 s: [(12.333333333333334, 13.666666666666666)] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.729, 'DMM-002': 0.793, 'DMM-003': 0.833, 'DMM-004': 0.849, 'DMM-005': 0.767, 'DMM-006': 0.836, 'DMM-007': 0.816, 'DMM-008': 0.762, 'DMM-009': 0.849, 'DMM-010': 0.827, 'DMM-011': 0.795} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.0** | Labelled pans, formula on screen; net worth stays a little abstract |
| Hook | 9.5 | Corrects a common belief in 5 words, readable on frame 0 |
| CTA | 9.0 | Spoken + button + "WORK OUT YOUR NUMBER TONIGHT" |
| Script and accuracy | 9.5 | Fed primary source; rounding asserted; no invented values |
| Voice clarity and timing | 9.0 | 36/36 words; 10.8 s |
| SFX levels | 9.0 | No music; chimes and two swells, no ticks |
| Captions | 9.0 | ≤ 2 lines per page |
| Visual quality | 9.0 | Brass scale on a warm back wall; clear icons |
| Transitions and camera | 8.5 | Rise + drift, beam motion; no cuts |
| Layout and safe zones | 9.0 | Passes after 4 still rounds |
| Payoff | 8.5 | The beam tips and the dial climbs, but there is no final number for "your" side |
| Technical | 9.5 | All checks pass |
| Originality | 8.5 | New metaphor (balance scale), but similarity is 0.849 vs DMM-004/009 (limit 0.85) |
| Likely retention | 9.0 | Relatable hook; constant motion |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Still round 1: the OWE pan crossed the right UI band; small items; empty space under the hook.** → Beam half-length 268 px, pans 210 px, items ×1.2, pivot moved up.
2. **Still rounds 2–3: "YOUR NUMBER ↑" collided first with the OWE label, then with the OWN label as the pans moved.** → Now a dark pill above the dial, clear of both pans.
3. **v01 QC: spelling FAIL on "American".** Same root cause as DMM-014's "Americans" (no proper nouns in the offline dictionary). → "american" added to `allowed_words`; QC re-run on the same file: PASS.
4. **v01 similarity 0.847 vs DMM-004.** → v02 adds a warm back wall and floor (new palette); the metric moved to 0.849 (still under 0.85).

## Remaining concerns / NOT verified
- **Visual similarity is creeping toward the 0.85 limit across episodes (DMM-012 0.847, DMM-017 0.849).** Root cause: the QC hash (brightness edges at 1 fps) is dominated by the shared template, with captions at the top, the CTA and footnote at the bottom, and dark flat areas. Recolouring the background barely moves it. Worth a decision: change the template layout or have the QC skip the template bands.
- **Audio measured, not listened to.** STT tagged a chime as "[ding]".
- No viral reference adapted; topic demand is an ASSUMPTION.
- ElevenLabs plan must allow commercial use (open item since DMM-003).
