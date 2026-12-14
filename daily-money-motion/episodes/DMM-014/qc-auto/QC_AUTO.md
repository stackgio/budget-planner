# Automated QC — DMM-014 — DMM-014_v01.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.3 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.7 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -16.8 dBFS RMS vs everything else -56.4 dBFS → 39.6 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 92 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.9 1s:-16.8 2s:-16.6 3s:-16.8 4s:-17.1 5s:-18.2 6s:-16.2 7s:-16.9 8s:-17.5 9s:-16.9 10s:-50.5 11s:-240.0 12s:-240.0 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | WARN | 33/34 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.057 s over 27 aligned words |
| speech | STT audio events | PASS | ['[bell dings]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 28 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Americans save about four cents of every dollar." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Save this and follow for more." → ['follow', 'save'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS FOR YOUR NEXT PAYDAY |
| picture | frame 0 not blank | PASS | 4.05% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.96 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.2 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.739, 'DMM-002': 0.771, 'DMM-003': 0.764, 'DMM-004': 0.78, 'DMM-005': 0.773, 'DMM-006': 0.816, 'DMM-007': 0.78, 'DMM-008': 0.75, 'DMM-009': 0.776, 'DMM-010': 0.769, 'DMM-011': 0.778} (mean best-match; max 0.85) |

**0 FAIL · 1 WARN**
