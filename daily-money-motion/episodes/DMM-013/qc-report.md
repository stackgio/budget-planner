# DMM-013 — quality-control report

**File:** `video/renders/daily/DMM-013/DMM-013_v02.mp4` · sha256 `ee1fbabffb14c13c70e5f9e36b97f72379dccbbc1edf2ec13400f56b0b13ae42`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.5.** **Average creative score 9.0.**
**Renders:** v01 → v02 (2 of max 4), plus 2 still rounds. Only v02 is committed. **Run:** scheduled firing for 2026-12-11.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** only about 1 in 3 adults not yet retired feel on track, so feeling behind is normal; one small step ($50 a month = $600 a year) gets you moving.
- **Narration only:** 38 words, five short sentences, explicit turn word "But". ✅
- **Sound off:** "ON RETIREMENT / FEEL BEHIND?" on frame 0 over a track with one runner up and two sitting; "ON TRACK" tag + "1 IN 3 FEEL ON TRACK"; "FEEL BEHIND" tags; the gold "YOU" stands and steps; counter "MONTH n · +$50/MO = $X" → "1 YEAR · $600". ✅
- **Takeaway in words:** "BEHIND IS NOT THE END. / ONE STEP: +$600 A YEAR." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (4 words):** "Feel behind on retirement?" Frame 0: "FEEL BEHIND?" + the track and runners.
- **Spoken CTA:** "Take one step and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "TAKE YOUR FIRST STEP THIS WEEK".
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source):** Federal Reserve, *Economic Well-Being of U.S. Households in 2025* (May 2026), executive summary: "Thirty-five percent of non-retirees thought their retirement savings plan was on track." 35% ≈ "about one in three" (asserted in `facts.ts`, within 3 points of 33.3%).
- "Adults not yet retired" = the report's "non-retirees". The track shows 1 of 3 runners as a picture of "about 1 in 3", not an exact count.
- **EXAMPLE (on screen):** $50 a month × 12 = $600 in a year, **no growth or returns shown**.

## Automated QC on the final (`qc_episode.py DMM-013 DMM-013_v02.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.3 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.2 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -16.7 dBFS RMS vs everything else -56.2 dBFS → 39.5 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 87 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-15.7 1s:-17.4 2s:-15.6 3s:-18.2 4s:-17.5 5s:-18.4 6s:-15.7 7s:-18.0 8s:-16.4 9s:-17.5 10s:-50.6 11s:-240.0 12s:-240.0 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.100 s over 36 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 32 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Feel behind on retirement?" (4 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Take one step and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · TAKE YOUR FIRST STEP THIS WEEK |
| picture | frame 0 not blank | PASS | 5.88% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.88 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.1 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.728, 'DMM-002': 0.747, 'DMM-003': 0.777, 'DMM-004': 0.794, 'DMM-005': 0.732, 'DMM-006': 0.783, 'DMM-007': 0.786, 'DMM-008': 0.756, 'DMM-009': 0.781, 'DMM-010': 0.783, 'DMM-011': 0.786} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | One picture: who's on track, who's behind, YOU stepping; every element labelled |
| Hook | 9.0 | Short relatable question + gold stamp on frame 0 |
| CTA | 9.0 | Spoken + button + matching action "TAKE YOUR FIRST STEP THIS WEEK" |
| Script and accuracy | 9.5 | Fed primary source; example labelled; no growth claimed |
| Voice clarity and timing | 9.0 | 36/36 words recognised; 9.7 s read, a little brisk |
| SFX levels | 9.0 | No music; soft footstep ticks and chimes |
| Captions | 9.0 | ≤ 2 lines per page |
| Visual quality | 9.0 | Bold red track, simple stick runners (flat style) |
| Transitions and camera | 8.5 | Rise + drift; no cuts |
| Layout and safe zones | 8.5 | Passes; area under the track is empty in the first 6 s |
| Payoff | 9.0 | Footprint run + $600 counter + headline; motion continues to the end |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (running track); best-match similarity 0.802 |
| Likely retention | 8.5 | Emotional hook; the payoff number is small, the message carries it |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Still round 1: runners too small and set too high (the ON TRACK runner stood on the top line); "FEEL BEHIND" labels cut at the left edge; lane numbers cluttered the lanes.** → Runners scaled ×1.22 with feet on each lane's floor; start line moved right so the sitting runners and their labels fit; lane numbers removed; "1 IN 3" pill moved up to clear the ON TRACK tag.
2. **v01: the source footnote wrapped to 3 lines (layout rule: 2 lines max).** → Shorter footnote ("Federal Reserve, SHED 2025") → v02.
3. **Cover:** the render script's fixed frame 372 is mid-animation; the cover is taken at frame 420 (headline in, $600 complete), as for DMM-012.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT reported one chime as "[ding]".
- The SHED figure is self-reported ("thought their plan was on track"), and the screen says "FEEL ON TRACK" to match.
- No viral reference adapted; topic demand is an ASSUMPTION (no counts fetched).
- ElevenLabs plan must allow commercial use (open item since DMM-003).
- The render script's cover frame (372) is fixed; worth making it per-episode.
