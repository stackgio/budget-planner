---
description: Stack With Gio — faceless "money in jars" explainer (1080x1920 MP4). Labelled jars, dye drops, pours, a mystery jar, Stack voice, verified facts
argument-hint: [topic] [--own-voice path/to/take.mp3]   e.g. "bank accounts explained in jars"
---

# /jars — faceless jar explainer

**Request:** $ARGUMENTS

Go from topic to a finished, checked MP4 without asking for editing instructions. If no topic is given, pick a personal-finance one not already in `jars/projects/` and say why.

**Faceless always:** no people, faces, hands or avatars. The jars are the characters.
**Original always:** the format is inspired by a creator's reel. Never copy another creator's script, footage, username or personal claims ("millionaire", etc.).

## The format
1. **Open on a close-up:** jar 1 gets its dye in the first second, with the title on screen. No spoken intro.
2. **3–6 jars** (5 is best), each one idea. The final jar is labelled `?` in every shot until it is revealed. That is why people stay.
3. **The jar must show the point.** Drop = put money in. Pour two into one = a combination. Clear water = nothing happened. Same dye = same holdings. If the picture doesn't explain the line, rewrite the line.
4. Link jars with BUT / SO, never "and then" (see the `stackgio-storytelling` skill).
5. The last jar is the twist, then a short question for the comments. 35–50s in total, about 110–140 words.

## Facts
Verify every number with a primary source from this month (fund company, IRS, FDIC, bank). Log it in `spec.facts` with source and date. Can't verify it? Remove it. The footer names the sources and says "Not financial advice."

## `jars/projects/<slug>/spec.json`
Copy `jars/projects/etf-jars/spec.json` and change it. Never overwrite another project.

| field | meaning |
|---|---|
| `title`, `subtitle` | white title card (first 4.2s and outro). Set `titleSeconds` to change |
| `items[].label` | note text. 1–4 characters looks best, two words wrap |
| `items[].note` | `pink` `yellow` `blue` `green` `orange` `purple` |
| `items[].start` | `water` or `empty` (use `empty` for a jar that gets poured into) |
| `items[].say` | spoken line. Space out tickers: `V T I` |
| `actions` | `{"do":"drop","at":"…","color":"#hex"}` or `{"do":"pour","at":"…","from":["A","B"]}` (1–2 earlier jars) |
| `reveal` | `{"at":"…","label":"…"}` flips the note |
| `cards` | `{"at","big","small"}` for a number, `{"at","icon","text"}` for an emoji card |
| `circle` | `{"at","jar"}` hand-drawn red circle, in wide shots |
| `shots` | optional `{"at","view":"close"\|"wide"}` override. Otherwise the camera is automatic |
| `outro`, `cta`, `footer`, `facts` | closing line, closing card, sources, fact log |

Every `at` is a phrase from that jar's `say`, with tickers joined (`VTI`, not `V T I`). `build.py` stops with an error if it isn't found.
Allow about 2.6s of speech after a pour cue, and 1.5s after a drop.

## Make it
```bash
cd jars
python3 voice.py projects/<slug>/spec.json                  # Stack voice, or: --audio take.mp3 (used untouched)
python3 build.py projects/<slug>
node render.cjs projects/<slug> --stills 0,1.5,<each card>,<reveal>,<end>   # open these PNGs, fix, repeat, then delete them
node render.cjs projects/<slug>                             # jars.mp4 + final.png
```
Open `jars.html` in a browser for a silent live preview.

## Check before delivering
- Open frames for every drop, pour, card, the reveal and the outro. The label is readable, nothing overflows, cards don't cover the labels.
- The `?` is never revealed early. On-screen numbers match `facts`.
- 1080×1920, 30fps, audio present. Transcribe the final audio and compare it with the script.

Deliver with `SendUserFile` (render), then list the facts with sources and which voice was used.
