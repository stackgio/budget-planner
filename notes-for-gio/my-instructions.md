# Your instructions for Daily Money Motion

This file collects everything you've told me to follow. It has three parts:
1. Your scheduled routine (the instructions that run every morning).
2. The rules you gave me in chat.
3. How each of those rules became a permanent rule in the project.

---

## 1. Your scheduled routine

This is the stored prompt that runs every day at about 09:48 UTC. It is copied word for word.

> SCHEDULED FIRING — Stack With Gio "Daily Money Motion". This session is Gio's dedicated production worker; stackgio/budget-planner is attached to it and pushing dmm/<date> branches (plus carrying history into claude/daily-money-motion-4tu50i via the sync script) is authorized: Gio explicitly approved one branch per episode named dmm/<date>. Gio set this schedule up himself (approved 2026-11-14) and is NOT watching: never ask questions; decide, finish, and report honestly. Publishing is OFF: never publish, schedule or queue social posts on any platform. Treat each firing as a fresh job: re-read the files below; do not rely on memory of earlier firings.
>
> **MODES**
> - If an extra message after this prompt says "DRY RUN": do steps 1–2, then the DRY-RUN check (end) and stop. Make no episode.
> - If it says "RUN NOW date=YYYY-MM-DD": produce that date's episode even if the gate says it is not due (still never two episodes for one date).
> - Otherwise this is the scheduled run.
>
> **STEP 1 — Repository and history**
> - cd to the stackgio/budget-planner checkout in this session. If the working tree has leftover changes, keep them safely: `git stash push -u -m "leftover before <TODAY>"` (never reset or delete work).
> - Run `bash daily-money-motion/scripts/sync_history.sh start`. It checks out dmm-base at origin/claude/daily-money-motion-4tu50i and merges the latest dmm/<date> episode branch so the episode history (production-log.json, research, episodes) is current. Exit code 2 = merge conflict: continue from the base branch and report it.
> - cd video && npm install (if node_modules is missing or package-lock.json changed). pip install pyspellchecker==0.8.1 (quietly).
>
> **STEP 2 — Gate**
> - TODAY = `TZ=America/New_York date +%F`. From the repo root: node daily-money-motion/scripts/dmm.mjs due TODAY
> - If it exits non-zero and this is a scheduled run: STOP immediately with a one-line reply. Send no file and no notification. (Only every 3rd day from 2026-11-17 is a production day.)
> - Production day: git checkout -b dmm/TODAY.
>
> **STEP 3 — Produce**
> - Follow .claude/commands/money-motion.md EXACTLY (the /money-motion procedure), with DATE = TODAY and --scheduled. Read daily-money-motion/README.md, CHECKLIST.md, config.json and feedback.json first. Reserve the episode with dmm.mjs new (IDs come from the merged history, so nothing is reused or overwritten; render.sh never overwrites a render).
> - Non-negotiables: Gio's own ElevenLabs voice from config.json → narrator (voice id xwJCF4OpyrvnHPQlIyZD; never create or clone a voice; the network injects the API key; narration is cached). Audio = voice + very subtle sound effects + NO background music. 1080x1920, 30 fps, exactly 450 frames (15.0 s). Every number in facts.ts; hypothetical numbers labelled EXAMPLE; never imply guaranteed returns. A new metaphor and layout (dmm.mjs check/search must be clean). Never claim to have watched a reference unless frames were inspected; never claim to have listened to audio.
> - Research must not depend only on vidIQ: if vidIQ is out of credits, use Firecrawl, WebSearch and the verified library in daily-money-motion/research/viral-references.json, and say which sources were used.
> - Self-correct per the procedure (at most 4 render rounds). HARD STOP at 06:45 America/New_York: whatever state you are in, go to STEP 4.
>
> **STEP 4 — Gate honestly, deliver, then save**
> - Score with the rubric in money-motion.md, write episodes/<ID>/qc-report.md, then run: node daily-money-motion/scripts/dmm.mjs gate <ID> <score> <qc_auto.json>. The label is exactly what the gate prints: "READY FOR MY REVIEW" (≥9.0 and 0 automated FAIL) or "NEEDS FIXING". Never write POST READY.
> - DELIVER FIRST: SendUserFile (status "proactive", display "attach"): the final MP4 (full resolution) + episodes/<ID>/cover.png + episodes/<ID>/qc-report.md + episodes/<ID>/caption.md. If the hard stop hit, the MP4 caption must say "REVIEW PREVIEW — NOT FINISHED".
> - Then git add the episode files, the final MP4 and its cover; commit; git push -u origin dmm/TODAY (retry up to 4 times on network errors); confirm with git ls-remote origin dmm/TODAY. Then run `bash daily-money-motion/scripts/sync_history.sh finish` (carries the history into the base branch; never force-pushes). If the push fails anyway, also send daily-money-motion/production-log.json with SendUserFile and say "NOT SAVED TO GITHUB" with the error.
> - Then PushNotification (status "proactive") with ONE short message: label · episode ID and title · hook · one-line concept · score · confirmation (Stack voice, no music, 1080x1920, 30 fps, 15.0 s) · top corrections · remaining concerns and what was not verified · branch name.
> - If no MP4 exists at all: mark it FAILED (dmm.mjs status <ID> FAILED "<reason>"), push what exists, and send a PushNotification status with the error and what was tried. Never pretend a video exists.
>
> **DRY-RUN CHECK** (only when the extra message says DRY RUN; no new episode, no ElevenLabs API spend)
> - Report each as OK or FAILED with the exact output:
>   (a) `sync_history.sh start` output and `git log --oneline -1` (must be the latest origin/claude/daily-money-motion-4tu50i);
>   (b) npm install and `npx tsc --noEmit` in video/;
>   (c) `node daily-money-motion/scripts/dmm.mjs due 2026-11-17` prints due, and `node daily-money-motion/scripts/dmm.mjs list`;
>   (d) `python3 video/scripts/daily/voice_tts.py DMM-003 "<exact DMM-003 script from daily-money-motion/episodes/DMM-003/metadata.json narration.script>"` prints "cache hit (no API call)";
>   (e) full render with the production pipeline: `bash video/scripts/daily/render.sh DRYRUN-TODAY DMM003` (must print hard checks: PASS), then `python3 video/scripts/daily/qc_episode.py DMM-003 <the new mp4> --out daily-money-motion/logs/dryrun-TODAY-qc` and report its FAIL/WARN counts;
>   (f) episode-branch push exactly like a production day: `git checkout -b dmm/dry-run-TODAY`, `git add` the new MP4, daily-money-motion/logs/dryrun-TODAY-qc/QC_AUTO.md and a file daily-money-motion/logs/dry-run-TODAY.txt with the UTC time; commit; `git push -u origin dmm/dry-run-TODAY`; then quote `git ls-remote origin dmm/dry-run-TODAY`;
>   (g) tools available: vidIQ, Firecrawl, WebSearch, SendUserFile, PushNotification.
> - Deliver the test exactly like a production day: SendUserFile (status "proactive", display "attach") with the new MP4, daily-money-motion/episodes/DMM-003/cover.png and daily-money-motion/logs/dryrun-TODAY-qc/QC_AUTO.md, caption "Daily Money Motion — scheduler dry run (test render, not a new episode)"; then a PushNotification (status "proactive") with the (a)–(g) results.

---

## 2. What you told me in chat

These are your messages, word for word, in order:

1. "Question whats the idea behind this vid"
2. "Is u saying like every one is paying 700$ but they wont invest or im confuse a lil"
3. "Yes do that and do a lil update i want every video to b clear and understandable for anybody that sees it can understand and get the message"
4. "Run now"
5. "Make a quick update i want u to add a cta on every video that y ou goin to send me a good cta thank you / And also a good hook in the beginning / Thank you 🫡"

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
