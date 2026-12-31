# 2026 Accomplishments: storyboard, sync map, export presets

Composition `Recap2026` · 1080x1920 · 60 fps · 64.3 s · obsidian + emerald, Outfit type.

## Files
| Part | Path |
|---|---|
| Scenes (one file per storyboard scene) | `src/videos/recap-2026/scenes/01-Hook … 07-Outro` |
| Look, springs, motion blur, captions, counter | `src/videos/recap-2026/kit.tsx` |
| Cut list: which word triggers each shot | `src/videos/recap-2026/timeline.ts` |
| Sound cues | `src/videos/recap-2026/sfx.ts` (sounds made by `make_sfx.py`) |
| Cleaned voice, -14 LUFS | `public/voice/recap-2026/clean_2026.wav` (made by `build_voice.py`) |
| Every cut, sound and word with seconds + frames | `projects/recap-2026/markers.json` |
| Subtitle file for upload | `projects/recap-2026/captions.srt` |

## Keyframe timings (60 fps)
| In | Frames | Scene | Shot | Trigger word | Transition |
|---|---|---|---|---|---|
| 00:00.00 | 0-116 | 1 Hook | hook | L1 | none |
| 00:01.93 | 116-235 | 1 Hook | rewind | L1 "I want" | zoom |
| 00:03.91 | 235-342 | 1 Hook | board | L1 "everything" | down |
| 00:05.70 | 342-526 | 1 Hook | creator | L2 | zoom |
| 00:08.77 | 526-669 | 2 Money stack | invested | L3 | left |
| 00:11.15 | 669-860 | 2 Money stack | roth | L4 | left |
| 00:14.33 | 860-999 | 2 Money stack | control | L5 | up |
| 00:16.65 | 999-1088 | 2 Money stack | fund | L5 "built" | up |
| 00:18.13 | 1088-1284 | 2 Money stack | dividends | L6 | left |
| 00:21.40 | 1284-1460 | 2 Money stack | compounding | L7 | zoom |
| 00:24.34 | 1460-1556 | 3 Milestone shift | cruise | L8 | split |
| 00:25.94 | 1556-1648 | 3 Milestone shift | passport | L8 "visited" | up |
| 00:27.46 | 1648-1923 | 3 Milestone shift | smallwins | L9 | zoom |
| 00:32.05 | 1923-2150 | 4 Reflection | compare | L10 | left |
| 00:35.83 | 2150-2253 | 4 Reflection | proud | L11 | zoom |
| 00:37.55 | 2253-2504 | 4 Reflection | zone | L12 | down |
| 00:41.73 | 2504-2837 | 5 2027 carryover | rail | L13 | left |
| 00:47.28 | 2837-3197 | 6 Comment CTA | bubbles | L14 | up |
| 00:53.28 | 3197-3306 | 6 Comment CTA | comments | L15 | zoom |
| 00:55.09 | 3306-3647 | 6 Comment CTA | cta | L16 | up |
| 01:00.78 | 3647-3748 | 7 Outro | seeyou | L17 | zoom |
| 01:02.46 | 3748-3860 | 7 Outro | lockup | L17 "for an" | up |

Motion: springs use damping 0.6 (about 9.5% overshoot). Camera moves last 0.34 s with directional blur, and cuts land 0.1 s before the trigger word.

## Layout and captions
- Hero text sits between y=290 and y=1340. Captions are centred at y=1428. The top 14% and bottom 22% hold no text.
- Captions: Outfit 800, 68 px, up to 4 words, active word `#34D399`, dark pill behind so they stay readable on the emerald and white shots.

## Rebuild the voice
All nine takes (41-49) are used. The raw takes are not in git because this repository is public: put them back in `public/voice/recap-2026/takes/` as `take_41.m4a` ... `take_49.m4a`, then from `video/`:
```
python3 src/videos/recap-2026/build_voice.py && bash src/videos/recap-2026/render.sh
```

## If you ever use a synthetic voice
Spell these so they are read correctly: Roth IRA = "Roth eye-ar-ay" · ETF = "ee-tee-eff" · $10,000 = "ten thousand dollars" · 2026 = "twenty twenty-six". The current video uses the real voice and shows no ticker.

## Export presets
Starting points from general practice, not checked against each platform's current spec page. The rendered master already suits all four.

| | Codec | Size / fps | Video bitrate | Audio |
|---|---|---|---|---|
| Master (rendered) | H.264 High, CRF 15, bt709, yuv420p | 1080x1920 / 60 | variable | AAC 320k, 48 kHz |
| TikTok | H.264 | 1080x1920 / 60 | 12-20 Mbps | AAC 256-320k, 48 kHz |
| YouTube Shorts | H.264 or HEVC | 1080x1920 / 60 | 12-20 Mbps | AAC 320k, 48 kHz |
| Instagram Reels | H.264 | 1080x1920 / 30 or 60 | 10-15 Mbps | AAC 256k, 48 kHz |
| Facebook Reels | H.264 | 1080x1920 / 30 or 60 | 10-15 Mbps | AAC 256k, 48 kHz |

Turn on "upload in high quality" in the app. Instagram and Facebook may convert 60 fps to 30. If that looks rough, export 30 fps first:
```
ffmpeg -i master.mp4 -vf fps=30 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a copy reels_30.mp4
ffmpeg -i master.mp4 -c:v libx265 -crf 18 -preset slow -tag:v hvc1 -pix_fmt yuv420p -c:a copy hevc.mp4
```
There is no music in the file. If you add a sound in the app, keep it around 5-10% under the voice.
