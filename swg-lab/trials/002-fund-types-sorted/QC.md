# QC: Trial #2 (2026-12-29)

## Specs (ffprobe)
- 1080×1920, 30 fps, H.264 High, yuv420p. AAC LC 48 kHz, 192 kb/s. faststart.
- 31.51 s, 2.75 MB.
- blackdetect: none. silencedetect (−45 dB, 0.5 s): only the 0.66 s end tail (the end-card hold).
- Loudness −14.5 LUFS integrated (target −14). True peak under −1.5 dBTP (loudnorm).

## Voice
- One take (ElevenLabs Stack voice, multilingual v2, speed 1.03, no SSML). No retakes needed.
- 19 pauses inserted in post (0.08–0.32 s) at energy minima, with 6 ms fades. Final pace is about 3.1 words/s.
- Whisper (final MP4) vs script: no missing or extra words. Differences are only normalization (ETF/VOO/500 spelled vs. said).
- One gap flag: 0.60 s after "VOO?". This is the deliberate quiz beat and sits exactly at the limit, so it was kept.
- Whisper on the raw take had invented a duplicate "V-F-I-A-X priced once a day" after the last word, inside 0.3 s of trailing audio. It isn't in the audio: it's gone from the paused/mastered transcripts and the raw take's own duration doesn't allow it.

## Visual QC
- Contact sheet (1 fps) plus first/last frames inspected.
- **Round 1 fixes:**
  - Grid sat too high, leaving a big gap above the captions. Enlarged rows to 300 px and moved the grid down.
  - VLXVX chip covered the holdings list. Chip moved to the top of the cell.
  - Mutual fund header overflowed with its subtitle. Header height 140.
  - "THE RECIPE" label wrapped under the grid. Moved to the empty corner cell.
  - Frame-0 bins were too dim. Opacity raised to 0.5.
- **Round 2 fix:** the bar caption under VLXVX wrapped outside the cell. Shortened to "→ more bonds over time".
- Checked: no text over the captions area. Right 140 px kept clear (grid ends at x 940). Top band clear except the brand line and title. Captions inside the safe zone (top 1410).
- Brief title crossfade dip (~0.15 s) between beats: same as Trial #1, acceptable.

## Facts
- All checked against Investor.gov and Vanguard pages on 2026-12-29 (SOURCES.md).
- **Simplifications that are honest:**
  - "Priced once a day" = NAV calculated each business day.
  - "Copies a list" = tracks an index.
  - "ETF versions exist too" for target-date funds (Investor.gov: target-date funds are often mutual funds or ETFs).
- **Shift bar:** it animates toward bonds without a number and is labelled "over time". Vanguard says its target-date funds keep adjusting for about 7 years after the target date. The bar doesn't claim an end mix.
- **Not claimed:** performance, recommendations, or "best". Tickers are shown as examples of each cell, not picks.

## Reviewer passes
- **Beginner:** gets "wrapper vs recipe" from the grid, with no jargon left unexplained.
- **Sound-off:** titles plus the grid tell the whole story.
- **Fast scroller:** the frame-0 quiz is readable.
- **Experienced investor:**
  - Point that could be raised: "index fund" vs "ETF" are not mutually exclusive. That's exactly the video's point.
  - Point that could be raised: active ETFs exist. Not stated in the voice. The grid's ETF column isn't labelled index-only, so nothing is wrong.
- **Sharer:** the end card is a clean cheat sheet.

Unresolved: none.
