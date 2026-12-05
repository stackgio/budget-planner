# Automated QC — DMM-011 — DMM-011_v02.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -16.5 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -4.8 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 1.0000, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -15.9 dBFS RMS vs everything else -57.6 dBFS → 41.7 dB below (min 20) |
| audio | SFX peak | PASS | -32.7 dBFS (max -24) |
| audio | no background music | PASS | 91 SFX-silent 100 ms windows; 4 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-14.5 1s:-16.5 2s:-16.4 3s:-16.4 4s:-16.9 5s:-14.3 6s:-15.9 7s:-15.8 8s:-16.1 9s:-16.0 10s:-19.7 11s:-15.1 12s:-50.1 13s:-52.5 14s:-50.4 |
| speech | intelligibility (STT) | PASS | 40/40 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.086 s over 35 aligned words |
| speech | STT audio events | PASS | ['[k]', '[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 37 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Your job may offer free money you're skipping." (8 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Check your match and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · CHECK YOUR MATCH THIS WEEK |
| picture | frame 0 not blank | PASS | 4.01% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.61 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.3 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.724, 'DMM-002': 0.776, 'DMM-003': 0.784, 'DMM-004': 0.796, 'DMM-005': 0.729, 'DMM-006': 0.793, 'DMM-007': 0.779, 'DMM-008': 0.793, 'DMM-009': 0.793, 'DMM-010': 0.755} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**
