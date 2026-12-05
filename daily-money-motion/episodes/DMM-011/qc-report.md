# DMM-011 — quality-control report

**File:** `video/renders/daily/DMM-011/DMM-011_v02.mp4` · sha256 `8f62e5a22ead24cca940cf5c991fb440cca13179bb1f68b3c8f2d2c472b84fab`
**Automated QC:** 0 FAIL / 0 WARN (with speech-to-text). **Clarity 9.5.** **Average creative score 9.0.**
**Renders:** v01 → v02 (2 of max 4), plus 3 still rounds. Only v02 is committed. **Run:** scheduled firing for 2026-12-05.

## Clarity check (CHECKLIST B2)
- **One-sentence message:** two coworkers earn the same $50,000; the one who saves 6% gets $1,500 a year from the company (the most common match), the one who saves nothing gets $0.
- **Narration only:** 45 words, short sentences, "Two coworkers … One … The other …". ✅
- **Sound off:** frame 0 "FREE MONEY?" with two gold "+$1,500" blocks; briefcases labelled COMPANY and "COMPANY ADDS $0.50 PER $1 · UP TO 6% OF PAY"; A's block "A SAVES $3,000" + gold block lands; B's slot "B SAVES $0", B's gold block turns "UNCLAIMED" and falls away; scoreboard "FREE MONEY FROM COMPANY $1,500 / $0"; YEAR 2–10 tower to $15,000. ✅
- **Takeaway in words:** "SAME JOB. SAME PAY. / +$15,000 FREE IN 10 YEARS." ✅

## Hook and CTA (CHECKLIST B3)
- **Spoken hook (8 words):** "Your job may offer free money you're skipping." Frame 0: "FREE MONEY?" + two gold $1,500 blocks.
- **Spoken CTA:** "Check your match and follow for more." On screen: "+ FOLLOW STACK WITH GIO" / "CHECK YOUR MATCH THIS WEEK".
- Automated: hook PASS, CTA PASS, on-screen CTA declared PASS.

## Accuracy
- **Verified (primary source):** Vanguard, *How America Saves 2026* (2025 data), Figures 5–6: "The most common match formula in Vanguard plans—and the one affecting the most Vanguard participants—is $0.50 per dollar on the first 6% of pay" (12% of plans with a match use exactly this formula; the median promised match is 4.0% of pay, the average 4.7%).
- **EXAMPLE (on screen):** $50,000 pay; A saves 6% = $3,000 → match $1,500/yr; B saves $0 → $0; 10 years at the same pay → $15,000 of company money, **no investment growth shown**. All in `facts.ts`.
- Caveats on screen: "Matches may vest over time. Not advice." Formulas differ by employer ("Check your match").

## Automated QC on the final (`qc_episode.py DMM-011 DMM-011_v02.mp4 --stt`)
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

Hard export checks (`render.sh`): 1080×1920 · 30 fps · 450 frames · 15.0 s · H.264 yuv420p · AAC · decode clean · no black/frozen frames · no clipping. **PASS.**

## Human-judgment scores (1–10)
| Area | Score | Why |
|---|---|---|
| **Clarity** (gate ≥ 9) | **9.5** | Blocks you put in vs blocks the company adds; UNCLAIMED block falling away; every element labelled |
| Hook | 9.0 | "Free money" + money visible on frame 0 |
| CTA | 9.0 | Spoken + button + topic action "CHECK YOUR MATCH THIS WEEK" |
| Script and accuracy | 9.5 | Vanguard primary source; example labelled; no growth claimed |
| Voice clarity and timing | 9.0 | 40/40 tokens; 11.75 s read (long end of the range) |
| SFX levels | 9.0 | No music; one swell for years 2–10 (no ticks) |
| Captions | 9.0 | ≤ 2 lines per page after the still-round fix |
| Visual quality | 8.5 | Clean blocks and briefcases; simple flat style, some empty space mid-frame early on |
| Transitions and camera | 8.5 | One setup (rise + drift) |
| Layout and safe zones | 8.5 | Passes; bottom area dense in the CTA phase |
| Payoff | 9.0 | Gold tower YEAR 2→10, counter to $15,000, headline |
| Technical | 9.5 | All checks pass |
| Originality | 9.0 | New metaphor (blocks + company briefcase); similarity ≤ 0.796 |
| Likely retention | 9.0 | Free-money hook; constant falling-block motion |
| **Average (all 14)** | **9.0** | (126 / 14) |

## Corrections made (root cause → fix)
1. **Three caption pages wrapped to 3 lines (still round 1).** → Shorter pages (10 page breaks).
2. **Match-rule text collided with the caption area; COMPANY labels sat on the briefcases (still round 1).** → Rule moved between the briefcases, labels under them.
3. **First 5 s were mostly empty and had no money on frame 0 (v01 review).** → Two gold "+$1,500" blocks hover from frame 0; A's drops onto A's stack, B's turns UNCLAIMED and falls away (v02).
4. **Briefcases overlapped the fading hook stamp (still round 3).** → They appear 0.5 s later.
5. **False STT WARN 38/43 (QC-tool bug).** "six percent" came back as "6%", "four oh one k" as "401" + an audio event "[k]". → `qc_episode.py` now maps "%" → "percent", joins digit-by-digit numbers ("four oh one" → 401) and drops a lone "k" after a number, on both sides. Re-verified offline on DMM-005…011 transcripts: all full match.

## Remaining concerns / NOT verified
- **Audio measured, not listened to.** STT tags one chime as "[ding]" and the spoken "k" of "401(k)" as an audio event "[k]": the "k" may sound clipped; worth a listen.
- Match formulas vary; many plans vest the match over years. The video shows the most common formula as an EXAMPLE.
- No viral reference adapted; topic demand is an ASSUMPTION (401(k) match reels are common; counts not fetched).
- ElevenLabs plan must allow commercial use (open item since DMM-003).
