# Automated QC — DMM-012 — DMM-012_v01.mp4

Objective measurements only. They do not judge creativity, retention or taste.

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
