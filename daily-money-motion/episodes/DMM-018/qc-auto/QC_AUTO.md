# Automated QC — DMM-018 — DMM-018_v02.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.6 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -5.1 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.4 dBFS RMS vs everything else -57.7 dBFS → 40.3 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 100 SFX-silent 100 ms windows; 3 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-15.4 1s:-16.3 2s:-17.3 3s:-17.3 4s:-18.6 5s:-21.1 6s:-17.4 7s:-18.2 8s:-17.7 9s:-17.5 10s:-21.9 11s:-67.6 12s:-240.0 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 34/34 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.081 s over 34 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 35 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Your drawer might hold two hundred forty four dollars." (9 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Check your drawer today and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · CHECK YOUR DRAWER TODAY |
| picture | frame 0 not blank | PASS | 2.89% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.95 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.4 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.735, 'DMM-002': 0.799, 'DMM-003': 0.82, 'DMM-004': 0.826, 'DMM-005': 0.755, 'DMM-006': 0.815, 'DMM-007': 0.813, 'DMM-008': 0.778, 'DMM-009': 0.784, 'DMM-010': 0.784, 'DMM-011': 0.788, 'DMM-012': 0.82, 'DMM-013': 0.808, 'DMM-014': 0.783, 'DMM-015': 0.801, 'DMM-016': 0.803, 'DMM-017': 0.819} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**
