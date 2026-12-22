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
2. **3–6 jars**, each one idea. Keep one question open until the end: an unrevealed `?` jar, or a problem jar that only gets fixed last.
3. **The jar must show the point.** Drop = put money in. Pour two into one = a combination. Clear water = nothing happened. Same dye = same holdings. If the picture doesn't explain the line, rewrite the line.
4. Link jars with BUT / SO, never "and then" (see the `stackgio-storytelling` skill).
5. Use the `?` jar or the return-to-jar-one payoff, not both. End on the twist, then a short question for the comments. 35–50s in total, about 110–140 words.

## Facts
Verify every number with a primary source from this month (fund company, IRS, FDIC, bank). Log it in `spec.facts` with source and date. Can't verify it? Remove it. The footer names the sources and says "Not financial advice."

## `jars/projects/<slug>/spec.json`
Start from an existing project's spec (see Looks). Never overwrite another project.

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
| `camera` | leave out. The default is calm: opening close-up, one slow pull back, then still, with one gentle drift in for a pour. `"zoom"` brings back close-ups on every jar, which the creator found too much |
| `shots` | kitchen look: only used with `"camera":"zoom"`. `{"at","view":"close"\|"wide"}` |
| `outro`, `cta`, `footer`, `facts` | closing line, closing card, sources, fact log |

Every `at` is a phrase from that jar's `say`, with tickers joined (`VTI`, not `V T I`). `build.py` stops with an error if it isn't found.
Allow about 2.6s of speech after a pour cue, and 1.5s after a drop.

## Looks
- **Kitchen (default, the creator's pick):** leave `look` out. Warm kitchen, white table, colored sticky notes. Copy `jars/projects/etf-jars/spec.json`. `circle` only works here.
- **Studio:** `"look": "studio"`, matte black and green with 3D glass (`roth-clear-water`). The creator did not like this version. Use it only if they ask for it.

Studio extras:
| field | meaning |
|---|---|
| `items[].jar` | instead of `label`: the story returns to an earlier jar without adding a new one |
| `items[].start` | a fill level from 0 to 1 (each pour moves 0.42 per source jar) |
| `{"do":"coins","at","n"}` | gold coins fall in and stay at the bottom |
| `"color"` on a pour | the mixed color (blue + yellow = brand green) |
| `"glow": true` on a pour | the set lights turn from white to green. Use once, on the payoff |
| `shots[].view` | also `pour` |

The glass, set and coins are pre-rendered in `jars/plates/`. Only re-run `plates.py` (needs `pip install bpy`) and `plates_webp.sh` to change the look itself.

The creator is starting to use their own voice. Offer the script to record, and treat Stack voice as a stand-in.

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
