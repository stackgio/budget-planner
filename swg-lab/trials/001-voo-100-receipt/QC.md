# QC — Trial #1 "The receipt for $100 of VOO" (2026-12-22)

**Final file:** `swg-trial-001-voo-100-receipt.mp4`
- 27.8 s, 1080×1920, 30 fps
- H.264 High, yuv420p, CRF 16; AAC LC 48 kHz, 192k; faststart; 3.8 MB

## Automated checks
- **Black frames:** none.
- **Silence:** only the end hold (27.16 → 27.78 s). No dead air inside the VO.
- **Loudness:** −14.2 LUFS integrated, peak −4.4 dBFS. No clipping.
- **Whisper on the final MP4 vs the script:** no gaps over 0.6 s and no missing lines.
  - Every diff is spoken numbers turned into digits ("$8 .15", "490", "VOO").
  - Low confidence: "you" (0.45, first word, clear) and "three" (0.34, heard correctly).
  - Whisper's full-file pass drops the short "is" in "fifteen cents is in Apple". A focused pass on that clip hears it at p 0.98, so it is spoken, just quick.
- **Frames inspected:** `qc/contact_sheet.png` (1 per second) plus 12 beat stills.

## Round 1 → fixes (all applied)
1. The title band overlapped the paper as the receipt scrolled up (white text on paper). Fixed with a solid top mask down to y 352 and the receipt top limit set to 350.
2. Titles crossfaded on top of each other, so 2 titles showed at once. Now one fades out before the next fades in.
3. The receipt was small at 780 px wide. Base zoom is now ×1.1 (858 px, inside the right safe zone).
4. The risk beat showed only the red tail. The camera now zooms out so the whole receipt (every line) visibly turns red.
5. The lone caption "it." became "receipt drops with it."
6. "drops" was green in the captions. It is now red, matching the risk meaning.
7. The end tail went from 0.78 s to 0.47 s.

## Five-viewer review
- **Beginner:** follows it. The receipt metaphor needs no jargon, and "expense ratio" appears only as small print under "yearly cost to hold".
- **Fast scroller:** frame 0 already reads "$100 of VOO" + RECEIPT + "YOU PUT IN $100.00". A green line lights up on every spoken number, so the pacing never stalls.
- **Sound-off viewer:** the receipt lines, the per-beat titles and the captions carry the whole story without audio.
- **Experienced investor:**
  - The numbers match Vanguard's holding details as of 11/30/2026.
  - Alphabet's two share classes are combined and labeled "(GOOGLE)".
  - "~490 more" is hedged ("roughly"), and the fee is shown as a yearly cost, not part of the $100.
  - Possible nitpick: you own fund shares, not the stocks directly. Covered by "Illustration" + "is in".
- **Would-be sharer:** "your $100 receipt" is easy to send to a friend who is new to investing. The risk line keeps it honest.

## Known limits (honest)
- Holding weights change daily. The video is dated (11/30/2026) on screen twice.
- Not checked by ear by a human: Whisper confirms the words, not how natural the delivery sounds.
- Voice: take 1 was used, with pauses added in post. Take 2 (with SSML break tags) produced garbled sounds and was rejected.
- The hook frame's lower half is empty for about 3 s while the header prints. That was a deliberate choice (the receipt grows into it) but it is worth watching in the analytics.
