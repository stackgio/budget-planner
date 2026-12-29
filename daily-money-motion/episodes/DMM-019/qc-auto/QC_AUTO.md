# Automated QC — DMM-019 — DMM-019_v02.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -16.9 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.5 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -16.4 dBFS RMS vs everything else -57.5 dBFS → 41.0 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 99 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.0 1s:-14.9 2s:-16.8 3s:-18.5 4s:-17.1 5s:-16.1 6s:-17.5 7s:-16.3 8s:-16.1 9s:-19.5 10s:-14.7 11s:-21.4 12s:-65.9 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 36/36 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.096 s over 36 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 30 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "More than half of Americans feel overwhelmed by money." (9 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Comment your goal and follow for more." → ['follow', 'comment'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · COMMENT YOUR ONE GOAL FOR 2027 |
| picture | frame 0 not blank | PASS | 5.99% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.94 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.5 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.739, 'DMM-002': 0.783, 'DMM-003': 0.828, 'DMM-004': 0.829, 'DMM-005': 0.739, 'DMM-006': 0.825, 'DMM-007': 0.813, 'DMM-008': 0.761, 'DMM-009': 0.808, 'DMM-010': 0.786, 'DMM-011': 0.789, 'DMM-012': 0.83, 'DMM-013': 0.798, 'DMM-014': 0.795, 'DMM-015': 0.813, 'DMM-016': 0.827, 'DMM-017': 0.825, 'DMM-018': 0.83} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**
