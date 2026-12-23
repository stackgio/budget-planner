# Automated QC — DMM-017 — DMM-017_v02.mp4

Objective measurements only. They do not judge creativity, retention or taste.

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
