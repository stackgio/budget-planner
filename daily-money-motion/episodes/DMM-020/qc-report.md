# DMM-020 — quality-control report (first v2 episode)

**File:** `video/renders/daily/DMM-020/DMM-020_v02.mp4` · sha256 `f8188649ad23b937e65599f97eb6eaf0f4a4367c2228ef476ffd7901962a0b9f`
**Spec:** v2, Trial Reels. **632 frames = 21.07 s** at 30 fps (narration 20.46 s + 0.2 s lead-in + 0.4 s lead-out) · 1080×1920 · H.264 High, CRF 18 (3.9 Mbps) · narration −14.5 LUFS integrated.
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text, 61/61 words). **Clarity 9.5.** **Average creative score 9.10** (15 rows).
**Renders:** v01 → v02 (2 of max 4), plus 3 still rounds. Only v02 is committed. **Run:** scheduled firing for 2027-01-01.

## What the viewer learns (the "aha")
The classic 52-week challenge and its reverse save the **same $1,378**. Doing the big weeks first gives you **$1,027 by the halfway mark instead of $351**, and the hard weeks land in January, while you're motivated, not in December. On screen: "DO THE BIG WEEKS FIRST. / $1,027 BY HALFWAY, NOT $351."

## 5 beats (v2)
1. **Hook (7 words):** "The fifty-two week savings challenge is backwards." Frame 0: "THE 52-WEEK CHALLENGE / IS BACKWARDS" over two ghost staircases.
2. **Setup / contrast:** "Two people save the same… $1,378." → A · CLASSIC ($1 → $52) and B · REVERSE ($52 → $1), side by side; "BOTH SAVE $1,378 IN A YEAR".
3. **Visual proof:** a light climbs A and steps down B; the week scrubber fills weeks 1–26: A $351, B $1,027 (halfway line); then weeks 27–52: both reach "SAME TOTAL $1,378".
4. **Aha:** "HARD · DEC" under A's last weeks vs "HARD · JAN" + "✓ WHILE MOTIVATED" under B's first; the takeaway headline lands on "the hard weeks come first".
5. **Value-linked CTA:** "Save this for January, and follow Stack With Gio for more." On screen: "+ FOLLOW STACK WITH GIO" / "SAVE THIS FOR YOUR JANUARY RESET".

## Clarity check (CHECKLIST B2)
- **Narration only:** short sentences, no jargon, the comparison said ("Two people… One… The other…"). ✅
- **Sound off:** every element labelled (A/B, $/week ranges, SAVED, WEEK n OF 52, HALFWAY, HARD · DEC/JAN, SAME TOTAL). ✅
- **Takeaway in words on screen.** ✅

## Voice (v2)
- Pauses are written in the script: "same…" (0.17 s gap before the number), "The other?", "—".
- Sentences are 4–11 words.
- The voice is loudness-normalised (`voice_norm.wav`: source −18.7 LUFS / −1.9 dBTP → −14.5 LUFS / −1.5 dBTP) and played unchanged (correlation 1.0000).

## Accuracy
- Pure arithmetic, asserted in `facts.ts`: 1+…+52 = 1,378; 1+…+26 = 351; 27+…+52 = 1,027.
- Labelled EXAMPLE: "Simple sums, before any interest. Not advice." No returns are implied.
- The challenge and its reverse variant are widely published (sources in metadata.json).

## Automated QC on the final (`qc_episode.py DMM-020 DMM-020_v02.mp4 --stt`)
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

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | Two labelled staircases, same total, one scrubber |
| Hook strength | 9.0 | Challenges a popular New Year habit on Jan 1; frame 0 readable |
| CTA (value-linked) | 9.0 | "Save this for January" fits the lesson; + follow |
| Script and accuracy | 9.5 | Exact sums, asserted; EXAMPLE label |
| Voice smoothness and pacing | 9.0 | Written pauses before reveals; 61/61 STT; measured, not listened |
| SFX levels | 9.0 | No music; swells for the fills, soft chimes; 42 dB under the voice |
| Captions | 9.0 | 1–3 words, one line, active word emerald, numbers merged ($1,378 / $351) |
| Visual quality | 9.0 | Clean charcoal, 104 thin bars, strong colour coding |
| Transitions and camera | 8.5 | Rise + drift, sweeps and fills; no cuts |
| Layout and safe zones | 9.0 | Fixed after 3 still rounds |
| Educational value / "aha" | 9.5 | A genuinely useful, non-obvious reframe |
| Save-worthiness | 9.0 | The payoff frame is a complete, printable comparison |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (twin staircases); similarity max 0.820 |
| Likely retention | 9.0 | A new state every ~1.5–2 s; timely |
| **Average (all 15)** | **9.10** | (136.5 / 15) |

## Corrections made (root cause → fix)
1. **Still rounds 1–2: the HARD WEEKS brackets and labels collided with the $1,378 counters, and the "SAME" pill covered both values.** → Brackets moved under the baseline with short "HARD · DEC / HARD · JAN" tags; "SAME TOTAL" now replaces "SAVED" in each counter; the pill was removed.
2. **v01: the cover caught a mid-sentence caption ("WITH GIO FOR"), and the setup pill ghosted over the counters at the halfway start.** → The aha frame now lands on "the hard weeks come first" and the cover is frame 520 (the takeaway + "STILL MOTIVATED."); the pill fades out before the counters appear. → v02.
3. **QC tool, v2 false alarms (new pipeline):**
   - "no background music" FAILED on v02 with no music in the project. A lossless (PCM) render of the same mix left −98 dBFS after removing the voice, so the leftover is AAC encode noise on the louder −14 LUFS voice (28–34 dB under it). → Speech windows are now flagged only if the residual is < 25 dB under the voice (music sits 12–20 dB under); pauses keep the −55 dBFS absolute check. DMM-019 (v1) still 0/0.
   - STT wrote "Geo"/"StackWithGeo" for "Gio" → `stt_aliases`.
   - Spelling: "Gio"/"January" added to allowed words (brand and month names).

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** The v2 loudnorm applies gentle true-peak control (a plain gain couldn't reach −14 LUFS at TP ≤ −1); smoothness is inferred from timings and STT, not heard.
- The video bitrate at CRF 18 is 3.9 Mbps (flat graphics). The brief allows "CRF 18 or 12–15 Mbps"; Gio may prefer a fixed 12–15 Mbps.
- No viral reference adapted; topic demand (52-week challenge in January) is an ASSUMPTION backed by many 2027 printables in search.
- ElevenLabs plan must allow commercial use (open item since DMM-003).
