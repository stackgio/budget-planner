# Automated QC — DMM-010 — DMM-010_v01.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -18.3 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -5.2 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.7 dBFS RMS vs everything else -57.8 dBFS → 40.0 dB below (min 20) |
| audio | SFX peak | PASS | -32.8 dBFS (max -24) |
| audio | no background music | PASS | 77 SFX-silent 100 ms windows; 1 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-19.0 1s:-18.1 2s:-19.9 3s:-15.8 4s:-19.0 5s:-15.8 6s:-17.8 7s:-18.1 8s:-20.1 9s:-16.1 10s:-27.5 11s:-54.4 12s:-48.8 13s:-61.1 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 40/40 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.095 s over 39 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 34 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "These gifts could take almost six years to pay off." (10 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Pay in full and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS BEFORE YOU SHOP |
| picture | frame 0 not blank | PASS | 5.42% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.65 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.2 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.742, 'DMM-002': 0.765, 'DMM-003': 0.788, 'DMM-004': 0.807, 'DMM-005': 0.731, 'DMM-006': 0.793, 'DMM-007': 0.789, 'DMM-008': 0.748, 'DMM-009': 0.815} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**
