---
description: Stack With Gio — S-to-F tier-list ranking video (1080x1920 MP4) in the personal-finance niche, with Stack voice, verified facts and a progressive reveal
argument-hint: [topic] [--own-voice path/to/take.mp3]   e.g. "where to keep your emergency fund"  (empty = pick a topic)
---

# /rankings — Stack With Gio tier-list video

**Request:** $ARGUMENTS

You take this from topic to a **finished, QC'd vertical MP4**: script, verified facts, voiceover, animated S–F tier board, render, check, deliver. Don't ask for editing instructions. Pick sensible defaults, disclose them, and finish.

If the request is empty, **pick the topic yourself** (see step 1) and say which one you chose and why.

## Why this format works (follow all of it)
Source: the "S-tier ranking videos" breakdown the creator sent.
1. **Progressive reveal.** The S row stays empty, showing a pulsing "?", until the **last** item. Never reveal S early; A should also come late.
2. **Open with a popular item and give it a controversial low score.** Item 1 is something most viewers use or love, placed in D or F (for example, your big bank savings account gets F). That's what drives the comments.
3. **The commentary carries it.** Each item gets one sharp, specific, true reason, ideally with a number. The first two or three reasons must be the most interesting or entertaining.
4. **The category must be specific.** "Where to keep your emergency fund" beats "ranking banks". "Credit cards for someone with a 650 score" beats "ranking credit cards".
5. End with a **comment CTA** ("Which one would you move? Tell me in the comments.").

## Non-negotiables
- **Never invent** a rate, fee, return, price or rule. Every number or factual claim spoken or shown must be verified with a web source (Firecrawl / WebSearch) from **this month** for anything that changes (rates, fees, yields, prices). Stable rules (FDIC $250K, I bond 12-month lock, IRS limits for the current year) still need a primary source. Log each one in `spec.facts` with its source. If a fact can't be verified, rewrite the line without it.
- **Historical returns** come from real price data, as in `/battle` (Firecrawl `finance-yahoo-com/equities/history`, summarised in the workspace). Never estimate them.
- Opinions (the tier itself) are fine. Present them as Gio's take, not as fact. The footer always says "Not financial advice."
- Never say you checked a frame you didn't open.

## Files (`rankings/`)
| file | job |
|---|---|
| `voice.py` | `spec.json` → `voice.mp3` + `timeline.json` (word timestamps, item segments, the second each chip lands). Default is ElevenLabs TTS in **"Stack voice"** (`xwJCF4OpyrvnHPQlIyZD`), with 0.35s beats between items. `--audio take.mp3` uses the creator's own recording untouched and transcribes it for timing. Cached unless `--force`. |
| `template.html` | the look: title pill · spotlight card (emoji, name, tier stamp, stat chip) · word-by-word captions · S–F board · comment-CTA card · sources footer |
| `build.py` | `projects/<slug>` → `ranking.html` |
| `render.cjs` | `ranking.html` → `ranking.mp4` (30fps, voice + SFX: whoosh intro, soft whoosh per card, thud per landing, chime on S) + `final.png`; `--stills 1,5,20` renders quick PNGs only |

## 1. Topic
Personal-finance niche only: saving, banking, budgeting, debt, credit cards, investing accounts, ETFs and index funds, brokerages, retirement accounts, side hustles, money habits, insurance, big purchases. If the user gave a topic, sharpen it to be specific (rule 4) and keep their intent. If they didn't, pick one not already in `rankings/projects/` and prefer evergreen topics that have one surprising number.

Slug: `rankings/projects/<kebab-topic>`. If it exists, append `-v2`. Never overwrite another project.

## 2. Items and tiers
- **6–9 items.** Fewer feels thin and more gets slow. Aim for 50–75s of voice (about 150–210 words in total).
- Spread the tiers. Use at least four different tiers, exactly **one S**, and at most three items in any one row.
- **Reveal order** (the order of `items[]`): item 1 is popular with a low score (rule 2). Then mix the tiers so the board doesn't fill top-down. The last one or two are A, then S. Never put S anywhere but last.
- Research every claim (see Non-negotiables) and write `spec.facts` as you go.

## 3. Script (`spec.json`)
Write `rankings/projects/<slug>/spec.json`:
```json
{
  "title": "Ranking where to keep your emergency fund",
  "voice": {"id": "xwJCF4OpyrvnHPQlIyZD", "model": "eleven_multilingual_v2", "speed": 1.05},
  "intro": "Ranking where to keep your emergency fund. Number one is not where most people keep it.",
  "hook": "Where does <b>yours</b> rank?",
  "items": [
    {"name": "Big bank savings", "short": "Big bank", "icon": "🏦", "tier": "F",
     "stat": "0.01% APY", "sub": "Chase Savings · $1 a year on $10K",
     "say": "Your big bank savings account. F tier. Chase pays zero point zero one percent. On ten thousand dollars, that's one dollar a year. One."}
  ],
  "outro": "Which one would you move? Tell me in the comments.",
  "cta": "Which one would you move?",
  "footer": "Rates as of <Mon YYYY>: <short source list>. Not financial advice.",
  "facts": [{"claim": "...", "source": "..."}]
}
```
Writing rules:
- `say` pattern: **"<Name>. <T> tier. <reason>."** It must contain "<T> tier" (that word triggers the landing). Keep it to 1–3 short sentences, natural first person, no guru clichés.
- Spell numbers the way they should be spoken ("zero point zero one percent", "ten thousand dollars"). The card's `stat` / `sub` show the digits.
- `intro`: one or two lines, under 4s. Say the title and add a curiosity gap.
- `name` ≤ 18 chars, `short` (the chip on the board) ≤ 10 chars, `stat` ≤ 20 chars, `sub` ≤ 44 chars. `icon` is one emoji, never a brand logo.
- `footer`: the "as of" date plus the main sources, and "Not financial advice." Keep it under 2 lines.

## 4. Voice
```bash
python3 rankings/voice.py rankings/projects/<slug>/spec.json                 # Stack voice (default)
python3 rankings/voice.py rankings/projects/<slug>/spec.json --audio take.mp3 # creator's own take
```
It prints each segment's time and the second each chip lands. Check that every item has a landing time and the total is 45–80s. If you edit any `say` line, rerun the command (the cache key changes automatically).

## 5. Preview, render
```bash
cd rankings
python3 build.py projects/<slug>
node render.cjs projects/<slug> --stills 0,<land1+0.6>,<mid>,<S land+0.8>,<outro+0.5>   # read the PNGs, fix, repeat
node render.cjs projects/<slug>                                                          # ~3 min for 60s
```

## 6. QC (required)
```bash
cd rankings/projects/<slug>
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact ranking.mp4
# 6–8 frames: 0, each of the first two landings +0.2, the middle, the S landing, the CTA → hstack into one strip, then Read it
```
Check:
- Frame 0 already reads: title pill, "?" hook card and board are visible.
- No text overflows: title ≤ 2 lines, item names fit the card, captions fit, chips fit their rows.
- The S row shows "?" until the S item lands, and the S chip lands last.
- Each stat on screen matches `spec.facts`.
- 1080×1920, 30fps, audio stream present, duration = voice + about 1.8s.
- **Sync:** transcribe the final audio (`curl … /v1/speech-to-text` with `model_id=scribe_v1`) and confirm each heard "<T> tier" is within 0.15s of `timeline.json` `lands`.

Fix anything you find and re-render. Delete `still_*.png` when done.

## 7. Deliver
- `SendUserFile` with `ranking.mp4` (display `render`) and a one-line caption.
- Reply briefly with the final ranking (S→F), the facts table with sources, the voice used, and what you'd test next (for example, a different item to open with).
- Commit `rankings/projects/<slug>/` (spec, timeline, voice, html, mp4, final.png) and push to the working branch.
