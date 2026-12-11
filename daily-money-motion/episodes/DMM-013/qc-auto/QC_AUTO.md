# Automated QC — DMM-013 — DMM-013_v02.mp4

Objective measurements only. They do not judge creativity, retention or taste.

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
