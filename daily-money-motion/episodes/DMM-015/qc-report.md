# DMM-015 — quality-control report

**File:** `video/renders/daily/DMM-015/DMM-015_v01.mp4` · sha256 `bc7f18d65de7833f851bdc228036fe5c45fa67f2d7a46ead98cec1990f394188`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.0.** **Average creative score 9.0.**
**Renders:** v01 (1 of max 4), plus 2 still rounds. **Run:** scheduled firing for 2026-12-17.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** one bad year can drop stocks 37%, but since 1950 even the worst 20-year stretch still grew about 6% a year: give your money time.
- **Narration only:** 36 words, short sentences, turn word "But", "Even the worst one". ✅
- **Sound off:** "STOCKS IN ONE BAD YEAR −37%" on frame 0; two labelled shafts "1 YEAR · WORST SINGLE YEAR" and "20 YEARS · WORST 20-YEAR STRETCH"; floors in %, START floor; the red car shows "−37% IN 1 YEAR", the green car "+6% A YEAR"; "S&P 500 RETURNS SINCE 1950". ✅
- **Takeaway in words:** "1 YEAR CAN HURT. / WORST 20 YEARS: +6% A YEAR." ✅
- Why 9.0, not 9.5: "+6% a year" over 20 years (an average yearly rate) is a slightly harder idea than a single number; the car says "A YEAR" and the EXAMPLE shows what it means in dollars.

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (8 words):** "In one bad year stocks fell thirty-seven percent." Frame 0: "−37%" in red over the building.
- **Spoken CTA:** "Give it time and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "GIVE YOUR MONEY TIME".
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Source:** J.P. Morgan Asset Management, *Guide to the Markets – U.S.* (4Q 2026), "Range of stock, bond and blended total returns", S&P 500 calendar-year total returns 1950–2025.
  - Worst 20-year rolling (annualized): **+6%** — read from J.P. Morgan's own PDF (search excerpt of am.jpmorgan.com).
  - Worst single year: **−37%** — read from a one-page reprint of the same J.P. Morgan chart (advisor-hosted PDF, data as of 12/31/2025); it matches the S&P 500's 2008 total return (−37.0%). Not read directly from am.jpmorgan.com.
- **EXAMPLE:** $10,000 × 1.06^20 = $32,071 (in `facts.ts`, asserted). Labelled EXAMPLE; "Past results don't guarantee future returns" is on screen.
- Nothing implies a guaranteed return; the message is "give it time", not a promise.

## Automated QC on the final (`qc_episode.py DMM-015 DMM-015_v01.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -18.5 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -5.7 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.9 dBFS RMS vs everything else -57.8 dBFS → 39.9 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 85 SFX-silent 100 ms windows; 1 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.8 1s:-17.2 2s:-20.1 3s:-18.8 4s:-18.8 5s:-20.4 6s:-16.0 7s:-19.5 8s:-18.1 9s:-18.6 10s:-50.5 11s:-52.0 12s:-240.0 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.065 s over 29 aligned words |
| speech | STT audio events | PASS | ['[bell rings]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 34 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "In one bad year stocks fell thirty-seven percent." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Give it time and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · GIVE YOUR MONEY TIME |
| picture | frame 0 not blank | PASS | 2.20% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.64 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 1.5 s (max 1.5); stretches ≥1 s: [(11.133333333333333, 12.6), (13.866666666666667, 14.966666666666667)] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.729, 'DMM-002': 0.78, 'DMM-003': 0.805, 'DMM-004': 0.805, 'DMM-005': 0.76, 'DMM-006': 0.82, 'DMM-007': 0.81, 'DMM-008': 0.773, 'DMM-009': 0.775, 'DMM-010': 0.791, 'DMM-011': 0.77} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.0** | Two labelled shafts and cars; the "a year" average needs the EXAMPLE to land |
| Hook | 9.5 | A scary, true number in red on frame 0 and a plunge in the first 2 s |
| CTA | 9.0 | Spoken + button + "GIVE YOUR MONEY TIME" |
| Script and accuracy | 9.0 | J.P. Morgan data; −37% via a reprint of their chart (noted); example labelled; past-results caveat |
| Voice clarity and timing | 9.0 | 36/36 words; 9.4 s |
| SFX levels | 9.0 | No music; a falling swell, a rising swell, chimes; no ticks |
| Captions | 9.0 | ≤ 2 lines per page after the fix |
| Visual quality | 9.0 | Clean building section, red/green read instantly |
| Transitions and camera | 8.5 | Rise + drift, a short shake on "Scary"; no cuts |
| Layout and safe zones | 9.0 | Passes; balanced after round 2 |
| Payoff | 9.0 | +6% climb, $10,000 → $32,071 counter, headline |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (elevators); best-match similarity 0.82 |
| Likely retention | 9.0 | Fear-then-relief arc in 10 s |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Still round 1: elevator cables ran up through the hook and captions; the +6% car rose out of the building into its title; "STOCKS FELL THIRTY-SEVEN PERCENT. SCARY." made a 3-line caption page.** → Cables end at the roof; building raised to +22% with 8 px per %; "Scary." gets its own page.
2. **Still round 2: the "S&P 500…" line and the green headline line reached the right UI band.** → Shorter label ("S&P 500 RETURNS SINCE 1950"), headline line at 52 px.
3. **v01 QC: STT WARN 35/36, transcript fully correct** ("nineteen fifty" heard as "1950"). Same family as DMM-014's "one sixty" → 160, so it is now fixed in the tool: `qc_episode.py` reads a spoken pair ("nineteen fifty", "one sixty") as one number on both sides. Re-verified offline on every saved transcript (DMM-005…015): all full match. QC re-run: 36/36 PASS.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tagged a chime as "[bell rings]".
- The −37% was read from a reprint of J.P. Morgan's chart, not from am.jpmorgan.com directly (the official PDF excerpt confirmed the 20-year figures). Worth a glance at the Guide before posting.
- No viral reference adapted; topic demand is an ASSUMPTION.
- ElevenLabs plan must allow commercial use (open item since DMM-003).
