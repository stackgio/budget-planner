# Automated QC — DMM-009 — DMM-009_v03.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -18.2 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.8 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.9 dBFS RMS vs everything else -57.2 dBFS → 39.3 dB below (min 20) |
| audio | SFX peak | PASS | -29.7 dBFS (max -24) |
| audio | no background music | PASS | 62 SFX-silent 100 ms windows; 3 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-18.2 1s:-16.2 2s:-17.3 3s:-17.6 4s:-19.0 5s:-19.4 6s:-18.6 7s:-17.3 8s:-20.0 9s:-17.4 10s:-20.1 11s:-45.8 12s:-88.4 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.079 s over 30 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 27 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Miss ten days and lose more than half." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Stay in and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS FOR THE NEXT SCARY DAY |
| picture | frame 0 not blank | PASS | 5.46% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.62 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.5 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.721, 'DMM-002': 0.779, 'DMM-003': 0.805, 'DMM-004': 0.835, 'DMM-005': 0.754, 'DMM-006': 0.816, 'DMM-007': 0.8, 'DMM-008': 0.78} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**
