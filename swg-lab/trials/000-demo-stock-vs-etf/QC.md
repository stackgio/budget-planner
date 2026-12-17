# QC — Trial #0 (demo)
- Specs: 1080×1920 · 30 fps · H.264 yuv420p (CRF 16) · AAC 48 kHz · faststart · 29.1 s
- Black frames: none · Dead air: only the intentional ~0.5 s end hold
- Loudness: −14.6 LUFS integrated, voice peak −1.5 dBTP before encode
- Whisper (final MP4 vs script): no missing/repeated words, no gaps > 0.6 s. Diffs are only spelling normalization (VOO, S&P, 500, U.S.)
- Round 1 fixes: dim hook on frame 0, thin hook basket, squares spilling over the risk line, "1 companies" on the end card
- Round 2 fixes: stray "0" counter during "VOO, for example", red "stumble" square too small, caption wrap, end tail 0.9 → 0.5 s
- Not checked by ear: Whisper confirms the words, not delivery nuance. Gio should give the voice a listen.
