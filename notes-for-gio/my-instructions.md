# Your instructions for Daily Money Motion (v2 — Trial Reels & High-Retention Edition)

This file collects everything you've told me to follow. It has three parts:
1. Your scheduled routine (the instructions that run every morning).
2. The rules you gave me in chat.
3. How each of those rules became a permanent rule in the project.

---

## 1. Your scheduled routine

This is the stored prompt that runs every day at about 09:48 UTC. It was updated to v2 on 2026-12-30.

> SCHEDULED FIRING — Stack With Gio "Daily Money Motion" (v2). This session is Gio's dedicated production worker; stackgio/budget-planner is attached to it and pushing dmm/<date> branches (plus carrying history into claude/daily-money-motion-4tu50i via the sync script) is authorized: Gio explicitly approved one branch per episode named dmm/<date>. Gio set this schedule up himself (approved 2026-11-14) and is NOT watching: never ask questions; decide, finish, and report honestly. Publishing is OFF: never publish, schedule or queue social posts on any platform. Treat each firing as a fresh job: re-read the files below; do not rely on memory of earlier firings.
>
> **MODES**
> - If an extra message after this prompt says "DRY RUN": do steps 1–2, then the DRY-RUN check (end) and stop. Make no episode.
> - If it says "RUN NOW date=YYYY-MM-DD": produce that date's episode even if the gate says it is not due (still never two episodes for one date).
> - Otherwise this is the scheduled run.
>
> **STEP 1 — Repository and history** (unchanged from v1: stash leftovers, `sync_history.sh start`, npm install if needed, pyspellchecker 0.8.1)
>
> **STEP 2 — Gate** (unchanged: `dmm.mjs due TODAY`; stop with one line when not due; production day: `git checkout -b dmm/TODAY`)
>
> **STEP 3 — Produce (High-Retention Trial Reels Standard)**
> - Follow .claude/commands/money-motion.md EXACTLY, with DATE = TODAY and --scheduled. Read README, CHECKLIST, config.json and feedback.json first. Reserve the episode with dmm.mjs new.
> - **Non-Negotiable Video & Audio Specs:**
>   - **Resolution & Quality:** 1080×1920 (9:16), 30 fps, progressive scan, H.264 high-profile export (`-crf 18` or 12–15 Mbps target bitrate, `yuv420p`) so Instagram/TikTok compression never blurs small text or thin chart lines.
>   - **Duration:** Natural pacing (no hard second or frame cap) — exact frame count at 30 fps driven by smooth narration + 0.4s lead-out buffer. Cut dead air, keep every beat earning its seconds.
>   - **Brand Aesthetic:** Matte-black / dark charcoal background, crisp white sans-serif typography, emerald/money-green accents. High contrast, zero clutter, generous safe margins (keep all key text and CTA cards inside the central 9:16 safe zone away from Reels UI buttons/captions).
>   - **Audio Mix:** Gio's own ElevenLabs voice (voice id xwJCF4OpyrvnHPQlIyZD; never create or clone a voice). Normalize narration to **-14 LUFS** (true peak ≤ -1.0 dBTP). Sound effects: very subtle, **≥20 dB below voice**, ducked under speech, fixed gain (never peak-normalize). **NO background music.**
> - **Non-Negotiable Voice & Script Rules (Smooth ElevenLabs Delivery):**
>   - Write at a 6th-grade reading level: peer-to-peer, natural, grounded, zero corporate/AI filler (ban phrases like "In today's world," "Let's dive in," "Unlock your financial future," "Game-changer").
>   - **Phonetic Formatting:** Spell ETF tickers with spaces so ElevenLabs reads every letter cleanly (e.g., `V O O`, `S C H D`, `V T I`, `Q Q Q M`). Write numbers/dollars naturally for speech ("seven hundred dollars" or "$700 a month" tested for clean cadence).
>   - **Breath & Pacing Control:** Use short sentences (6–12 words each). Insert natural micro-pauses with commas, em-dashes (`—`), or ellipses (`...`) right before a reveal or comparison number so the voice never sounds breathless or monotone.
>   - **5-Beat Trial Reels Script Structure:**
>     1. **Beat 1 — Hook:** Spoken hook ≤ 10 words + bold on-screen hook readable on Frame 0. Open a curiosity gap or challenge a common mistake. Zero warm-up or "Hey guys."
>     2. **Beat 2 — The Setup / Contrast:** Clearly state the two alternatives ("Two people," "Option A vs. Option B," "Instead of...") so ANY viewer instantly understands what is being compared.
>     3. **Beat 3 — Visual Proof:** Show the math or mechanism step by step, side by side. Every number in `facts.ts`; hypothetical numbers explicitly labelled `EXAMPLE`; never imply guaranteed returns.
>     4. **Beat 4 — The "Aha" Takeaway:** One crystal-clear sentence summarizing what the viewer just learned that they didn't know before. State it in plain words on screen.
>     5. **Beat 5 — Value-Linked CTA:** Spoken CTA tied to the lesson (e.g., *"Save this before your next paycheck — and follow Stack With Gio for the next breakdown."*) + on-screen CTA card (`FOLLOW STACK WITH GIO` + one episode-specific action like `SAVE FOR LATER` or `COMMENT "PLAN"`).
> - **Non-Negotiable Motion & Retention Rules:**
>   - Visual state changes every **1.5–2.5 seconds** (new highlight, counter tick, label pop, camera drift, or bar growth) to eliminate dead air.
>   - Never merge two alternatives into one object; animate them side by side with clear labels and icons.
>   - Kinetic captions synchronized tightly to word timestamps (1–3 words at a time max, high contrast, highlight the active word in emerald green).
>   - Build a clean visual payoff frame right before the CTA that viewers will actually want to pause or save.
>   - New metaphor and layout every episode (`dmm.mjs check/search` must be clean).
>   - Never claim to have watched a reference unless frames were inspected; never claim to have listened to audio.
> - Research must not depend only on vidIQ. Self-correct (at most 4 render rounds). HARD STOP at 06:45 America/New_York.
>
> **STEP 4 — Gate honestly, deliver, then save**
> - Score with the rubric in money-motion.md (including **Hook Strength**, **Voice Smoothness/Pacing**, **Clarity**, **Educational Value / "Aha" Takeaway**, **Save-Worthiness**, and **CTA**), write qc-report.md, run the gate. The label is exactly the gate's: "READY FOR MY REVIEW" or "NEEDS FIXING". Never write POST READY.
> - DELIVER FIRST (MP4, cover, qc-report, caption), then commit, push dmm/TODAY, ls-remote, `sync_history.sh finish`.
> - Then ONE PushNotification: label · episode ID and title · hook · one-line takeaway (what the viewer learns) · score · confirmation (Stack voice -14 LUFS, no music, 1080x1920, 30 fps, exact duration + frame count, CRF 18) · top corrections · remaining concerns and what was not verified · branch name.
> - If no MP4 exists: mark FAILED, push what exists, notify. Never pretend a video exists.
>
> **DRY-RUN CHECK:** unchanged from v1 (steps (a)–(g), delivered with the caption "Daily Money Motion — scheduler dry run (test render, not a new episode)").

---

## 2. What you told me in chat

These are your messages, word for word, in order:

1. "Question whats the idea behind this vid"
2. "Is u saying like every one is paying 700$ but they wont invest or im confuse a lil"
3. "Yes do that and do a lil update i want every video to b clear and understandable for anybody that sees it can understand and get the message"
4. "Run now"
5. "Make a quick update i want u to add a cta on every video that y ou goin to send me a good cta thank you / And also a good hook in the beginning / Thank you 🫡"
6. "I wanna make this better... fix the voice make it smooth i want better high quality high retention high resolution high performance video for my trials reels... viewer must leave with something after watching the video something they learn or did not know and a good cta"
7. "One last thing idc about the lenght of the video as long the video is good and everything we good"

---

## 3. How your feedback became permanent rules

Your feedback is saved in `daily-money-motion/feedback.json`, and every episode is checked against it.

**DMM-002 (2026-11-14).** You asked for a research audit. I had never actually watched the reference, and the video looked like an infographic.
- Never claim to have watched a reference.
- Choose references whose techniques Remotion can reproduce.

**DMM-003 (2026-11-14).** The music and sound effects were too loud and competed with the narration.
- No background music by default.
- Sound effects at least 20 dB below the voice, and ducked under it.
- Fixed gain; never peak-normalise the sound effects.

**DMM-005 (2026-11-18).** The video was confusing ("is it saying everyone pays $700 and won't invest?"). You want every video clear to anybody.
- Every video must be understandable by anybody, from the narration alone and from the pictures alone.
- Say the comparison word ("instead", "or", "two people") and show the alternatives side by side, labelled.
- Never merge two alternatives into one object.
- Label every symbol, and state the takeaway in words on screen.
- A clarity score below 9 means NEEDS FIXING.

**All episodes from DMM-008 (2026-11-26).** You asked for a good CTA on every video and a good hook at the beginning.
- Every video opens with a spoken hook of 10 words or fewer, plus an on-screen hook readable on the first frame.
- Every video ends with a spoken CTA ("… and follow for more") and the on-screen CTA card: FOLLOW STACK WITH GIO plus one action specific to the episode.
- A missing CTA fails the automated QC.

**v2 upgrade (2026-12-30): Trial Reels, smooth voice and high retention.**
- **Natural length:** no fixed duration cap; pacing and clarity decide the length (exact frame count at 30 fps plus a 0.4 s lead-out).
- **Smooth voice:** short punchy sentences, tickers spelled with spaces (`V O O`), and a natural pause (comma, `—` or `...`) before each reveal. The narration is normalised to −14 LUFS with true peak ≤ −1.0 dBTP.
- **High-resolution export:** 1080×1920, 30 fps, H.264 High profile at CRF 18, inside the 9:16 safe zones.
- **Retention and value:** a visual change every 1.5–2.5 s, kinetic captions with the active word in emerald, and one clear "aha" takeaway frame viewers want to save.
