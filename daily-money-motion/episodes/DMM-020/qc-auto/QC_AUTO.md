# Automated QC — DMM-020 — DMM-020_v02.mp4

Objective measurements only. They do not judge creativity, retention or taste.

| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 632 frames = 21.07 s (expected 632) |
| export | codec | PASS | h264 yuv420p |
| export | H.264 profile | PASS | High |
| export | video bitrate | PASS | 3.9 Mbps (CRF 18; min 3) |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -14.5 LUFS (target -15.0..-13.0) |
| audio | true peak / clipping | PASS | -4.4 dBFS (max -1.0) |
| audio | voice played unchanged (normalised file) | PASS | correlation 1.0000, gain -0.01 dB vs the ElevenLabs file (expected +0.00) |
| audio | lead-out after last word | PASS | 0.41 s (target 0.4) |
| audio | SFX under voice | PASS | voice -14.0 dBFS RMS vs everything else -56.2 dBFS → 42.2 dB below (min 20) |
| audio | SFX peak | PASS | -39.9 dBFS (max -24) |
| audio | no background music | PASS | 138 SFX-silent 100 ms windows; 0 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-16.2 1s:-13.4 2s:-16.2 3s:-13.8 4s:-13.7 5s:-14.7 6s:-12.8 7s:-14.4 8s:-13.7 9s:-15.5 10s:-14.0 11s:-12.6 12s:-14.5 13s:-12.0 14s:-16.2 15s:-14.5 16s:-13.2 17s:-15.0 18s:-13.8 19s:-13.0 20s:-17.5 |
| speech | intelligibility (STT) | PASS | 61/61 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.079 s over 59 aligned words |
| speech | STT audio events | PASS | none |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 47 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "The fifty-two week savings challenge is backwards." (7 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Save this for January, and follow Stack With Gio for more." → ['follow', 'save'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · SAVE THIS FOR YOUR JANUARY RESET |
| picture | frame 0 not blank | PASS | 3.31% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.43 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 1.1 s (max 1.5); stretches ≥1 s: [(4.466666666666667, 5.533333333333333)] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.737, 'DMM-002': 0.793, 'DMM-003': 0.803, 'DMM-004': 0.791, 'DMM-005': 0.756, 'DMM-006': 0.82, 'DMM-007': 0.794, 'DMM-008': 0.782, 'DMM-009': 0.797, 'DMM-010': 0.773, 'DMM-011': 0.8, 'DMM-012': 0.817, 'DMM-013': 0.778, 'DMM-014': 0.806, 'DMM-015': 0.819, 'DMM-016': 0.793, 'DMM-017': 0.807, 'DMM-018': 0.812, 'DMM-019': 0.791} (mean best-match; max 0.85) |

**0 FAIL · 0 WARN**
