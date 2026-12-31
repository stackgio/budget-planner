# 2026 Recap: storyboard, sync map, export presets

Composition `Recap2026` · 1080x1920 · 60 fps · 63.3 s · obsidian + emerald, Outfit type.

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
| 00:03.91 | 235-344 | 1 Hook | board | L1 "everything" | down |
| 00:05.73 | 344-462 | 1 Hook | creator | L2 | zoom |
| 00:07.70 | 462-605 | 2 Money stack | invested | L3 | left |
| 00:10.08 | 605-796 | 2 Money stack | roth | L4 | left |
| 00:13.26 | 796-935 | 2 Money stack | control | L5 | up |
| 00:15.58 | 935-1024 | 2 Money stack | fund | L5 "built" | up |
| 00:17.06 | 1024-1220 | 2 Money stack | dividends | L6 | left |
| 00:20.33 | 1220-1396 | 2 Money stack | compounding | L7 | zoom |
| 00:23.27 | 1396-1492 | 3 Milestone shift | cruise | L8 | split |
| 00:24.87 | 1492-1583 | 3 Milestone shift | passport | L8 "visited" | up |
| 00:26.39 | 1583-1859 | 3 Milestone shift | smallwins | L9 | zoom |
| 00:30.98 | 1859-2086 | 4 Reflection | compare | L10 | left |
| 00:34.76 | 2086-2189 | 4 Reflection | proud | L11 | zoom |
| 00:36.48 | 2189-2440 | 4 Reflection | zone | L12 | down |
| 00:40.66 | 2440-2773 | 5 2027 carryover | rail | L13 | left |
| 00:46.21 | 2773-3133 | 6 Comment CTA | bubbles | L14 | up |
| 00:52.21 | 3133-3241 | 6 Comment CTA | comments | L15 | zoom |
| 00:54.02 | 3241-3583 | 6 Comment CTA | cta | L16 | up |
| 00:59.71 | 3583-3684 | 7 Outro | seeyou | L17 | zoom |
| 01:01.39 | 3684-3796 | 7 Outro | lockup | L17 "for an" | up |

Motion: springs use damping 0.6 (about 9.5% overshoot). Camera moves last 0.34 s with directional blur, and cuts land 0.1 s before the trigger word.

## Layout and captions
- Hero text sits between y=290 and y=1340. Captions are centred at y=1428. The top 14% and bottom 22% hold no text.
- Captions: Outfit 800, 68 px, up to 4 words, active word `#34D399`, dark pill behind so they stay readable on the emerald and white shots.

## Missing take 42
"First, I finally started creating content" was not in the uploaded takes. That moment is a 2.0 s beat with sound effects and on-screen text, and no voice.
To add it, save the recording as `public/voice/recap-2026/takes/take_42.m4a`, then from `video/`:
```
python3 src/videos/recap-2026/build_voice.py && bash src/videos/recap-2026/render.sh
```
Every cut, caption and sound re-times itself.
The raw takes are not in git because this repository is public. In a fresh checkout, put takes 41 and 43-49 back in that folder first.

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
