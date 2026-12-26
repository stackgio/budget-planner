# DMM-018 — quality-control report

**File:** `video/renders/daily/DMM-018/DMM-018_v02.mp4` · sha256 `818c2cb581ae1cfa3f59d46e87f59def7e2ade53f699198fc974a74e7a44f991`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.5.** **Average creative score 9.04.**
**Renders:** v01 → v02 (2 of max 4), plus 2 still rounds. Only v02 is committed. **Run:** scheduled firing for 2026-12-26.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** people who have unused gift cards hold $244 on average; use them instead of cash on things you need.
- **Narration only:** 38 words, short sentences, the comparison word said ("instead of cash"). ✅
- **Sound off:** "YOUR DRAWER $244?" stamp → a drawer opens, GIFT CARD cards fan out, the drawer front counts to $244, "AVERAGE LEFT ON UNUSED GIFT CARDS · U.S., 2024" → side by side: "YOUR CASH — STAYS ✓" vs "GIFT CARD — PAYS INSTEAD" with the terminal showing "GROCERIES · EXAMPLE $40" → "PAID ✓". ✅
- **Takeaway in words:** "GIFT CARDS ARE REAL MONEY. / SPEND THEM BEFORE CASH." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (9 words):** "Your drawer might hold two hundred forty four dollars." Frame 0: "YOUR DRAWER $244?" plus a dresser.
- **Spoken CTA:** "Check your drawer today and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "CHECK YOUR DRAWER TODAY" (the action matches the spoken line).
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source):** Bankrate press release, 23 Sep 2024 (YouGov for Bankrate, n = 2,373 U.S. adults, fieldwork 19–21 Aug 2024): 43% have at least one unused gift card, voucher or store credit; **among them the average amount is $244 per person**. The narration says "for people who have one"; the footnote says the same.
- This is the newest edition I could find (searched for 2025/2026 editions: none found). The date is on screen ("U.S., 2024").
- $40 grocery bill = labelled EXAMPLE. No return or saving is promised.

## Automated QC on the final (`qc_episode.py DMM-018 DMM-018_v02.mp4 --stt`)
| Category | Check | Status | Detail |
|---|---|---|---|
| export | resolution | PASS | 1080x1920 |
| export | frame rate | PASS | 30/1 |
| export | duration | PASS | 450 frames = 15.00 s |
| export | codec | PASS | h264 yuv420p |
| export | audio stream | PASS | aac |
| audio | integrated loudness | PASS | -17.6 LUFS (target -20..-14) |
| audio | true peak / clipping | PASS | -5.1 dBFS (max -1.0) |
| audio | voice untouched | PASS | correlation 0.9999, gain -0.01 dB vs the ElevenLabs file |
| audio | SFX under voice | PASS | voice -17.4 dBFS RMS vs everything else -57.7 dBFS → 40.3 dB below (min 20) |
| audio | SFX peak | PASS | -33.9 dBFS (max -24) |
| audio | no background music | PASS | 100 SFX-silent 100 ms windows; 3 contain non-voice energy above -55 dBFS |
| audio | per-second level | INFO | 0s:-15.4 1s:-16.3 2s:-17.3 3s:-17.3 4s:-18.6 5s:-21.1 6s:-17.4 7s:-18.2 8s:-17.7 9s:-17.5 10s:-21.9 11s:-67.6 12s:-240.0 13s:-240.0 14s:-240.0 |
| speech | intelligibility (STT) | PASS | 34/34 words recognised in the final mix |
| speech | sync vs plan | PASS | max /error/ 0.081 s over 34 aligned words |
| speech | STT audio events | PASS | ['[ding]'] |
| captions | captions = narration | PASS | caption tokens come from the TTS alignment of the script |
| captions | spelling | PASS | 35 distinct words OK |
| hook | spoken hook (first sentence) | PASS | "Your drawer might hold two hundred forty four dollars." (9 words; max 10) |
| hook | spoken CTA (last sentence) | PASS | "Check your drawer today and follow for more." → ['follow'] |
| hook | on-screen CTA declared | PASS | FOLLOW STACK WITH GIO · CHECK YOUR DRAWER TODAY |
| picture | frame 0 not blank | PASS | 2.89% bright (text) pixels on frame 0 |
| picture | motion in first 2 s | PASS | mean motion 0.95 (min 0.4; calibrated: static ≈0.08, active ≥0.3) |
| picture | abrupt jumps | PASS | none |
| picture | static holds | PASS | longest near-static stretch 0.4 s (max 1.5); stretches ≥1 s: [] |
| picture | safe zones (bright content in UI bands) | PASS | no bright content in top/bottom/right UI bands |
| original | visual similarity to past episodes | PASS | {'DMM-001': 0.735, 'DMM-002': 0.799, 'DMM-003': 0.82, 'DMM-004': 0.826, 'DMM-005': 0.755, 'DMM-006': 0.815, 'DMM-007': 0.813, 'DMM-008': 0.778, 'DMM-009': 0.784, 'DMM-010': 0.784, 'DMM-011': 0.788, 'DMM-012': 0.82, 'DMM-013': 0.808, 'DMM-014': 0.783, 'DMM-015': 0.801, 'DMM-016': 0.803, 'DMM-017': 0.819} (mean best-match; max 0.85) |

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | Concrete everyday object; "instead" shown side by side and labelled |
| Hook | 9.0 | Specific number + "your drawer", readable on frame 0 |
| CTA | 9.5 | Spoken action = on-screen action ("check your drawer today") |
| Script and accuracy | 9.0 | Primary source; "among holders" said; but the survey is from Aug 2024 (newest found) |
| Voice clarity and timing | 9.0 | 34/34 STT words; 10.15 s |
| SFX levels | 9.0 | No music; one swell for the count, chimes; 40 dB under the voice |
| Captions | 9.0 | ≤ 2 lines per page; the number is never split |
| Visual quality | 9.0 | Wooden dresser, coloured cards, wallet and terminal; clean icons |
| Transitions and camera | 8.5 | Rise + drift, card flight; no cuts |
| Layout and safe zones | 9.0 | Fixed after 2 still rounds + v02 |
| Payoff | 8.5 | PAID ✓ / STAYS ✓ and the headline; the post-voice motion is modest (glow, bills fanning) |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor; similarity max 0.826 (DMM-004), now measured against all 17 past episodes |
| Likely retention | 9.0 | Timely (day after Christmas); constant motion |
| **Average (all 14)** | **9.04** | (126.5 / 14) |

## Corrections made (root cause → fix)
1. **Still round 1: the checkout labels collided with the CTA card, and the paying card covered the terminal's PAID screen.** → The dresser and checkout row moved up 40 px; the card now lands over the keypad, scaled 0.62.
2. **v01 frames: the lower drawer's handle showed through "AVERAGE LEFT ON UNUSED"; "GROCERIES · EXAMPLE" was wider than the terminal screen; "STAYS ✓" touched the CTA card.** → The handle fades out as the label fades in; the screen text is 16 px; the labels moved up 14 px. → v02.
3. **QC tool: the similarity check had silently skipped DMM-012…017.** Root cause: `production-log.json` had no `final_render` for them (nothing writes it automatically). → `qc_episode.py` now falls back to each episode's `metadata.json → final_render`, and the log was backfilled. **This means the similarity values reported for DMM-012…017 only covered DMM-001…011.** DMM-018 is now compared with all 17 (max 0.826).

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tagged a chime as "[ding]".
- The statistic is from Aug 2024, the newest edition found; Bankrate may have a newer one I could not locate.
- No viral reference adapted. Topic demand: search results show Instagram reels built on the same $244 stat (excerpts only, not watched, no counts) → ASSUMPTION.
- ElevenLabs plan must allow commercial use (open item since DMM-003).
