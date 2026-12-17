# Automated QC — DMM-015 — DMM-015_v01.mp4

Objective measurements only. They do not judge creativity, retention or taste.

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
