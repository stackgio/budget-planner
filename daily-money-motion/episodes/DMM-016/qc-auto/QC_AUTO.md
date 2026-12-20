# Automated QC — DMM-016 — DMM-016_v01.mp4

Objective measurements only. They do not judge creativity, retention or taste.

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
