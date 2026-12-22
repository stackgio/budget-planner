# Faceless Bucket Lab

Turns a script file into a finished 1080×1920, 30 fps explainer: labelled buckets on a shelf, liquids that pour and react, cutaway cards, and word-by-word captions. No person ever appears on screen.

```bash
cd bucket-lab && npm install

npm run new-episode -- --topic "Debit vs Credit vs Cash"        # draft script + beat sheet
npm run check  -- --episode debit-vs-credit-vs-cash             # finds mistakes, refreshes the beat sheet
npm run voice  -- --episode debit-vs-credit-vs-cash --audio voice.mp3   # optional
npm run render -- --episode debit-vs-credit-vs-cash             # MP4 + .srt + .vtt in output/
```

Needs Node 20.18+ and ffmpeg. Relative `--audio` paths start from the folder you run the command in.

Also useful: `npm run studio -- --episode <name>` (live preview), `render --still 12.5` (one frame), `render --guides` (shows the TikTok/Reels/Shorts safe area), `render --draft` (allows TODOs), `npm test`.

## Why Remotion

- **An episode is data.** The same React components draw every video, so a new one needs a JSON file and no code.
- **Every visual follows the voice.** Captions, pours and highlights read one timeline, so a new recording re-times all of them.
- **Liquid, waves and springs are simple in SVG** and painful as FFmpeg filter chains. FFmpeg still handles checking and the contact sheet.
- `video/` already uses it, at the same version.

Remotion is free for individuals and small teams; larger companies need a [licence](https://www.remotion.dev/license).

## Layout

```
scripts/<episode>/episode.json    the script: edit this
scripts/<episode>/beat-sheet.md   readable view, regenerated from the JSON
assets/icons/       original SVG icons, used by file name
assets/sfx/         synthesised sounds (npm run assets); swap in your own WAVs
assets/textures/    paper background
assets/generated/   your images for cards ("image": "file.png")
assets/broll/       overhead / hands-only clips
assets/voice/<ep>/  voice.mp3 + saved word timings
src/lib/            spec schema, timing, shelf state, captions, theme
src/components/     shelf, vessel, captions
src/visuals/        mix, split meter, cards, myth, metaphor, checklist, B-roll
src/cli/            the commands above
output/<episode>/   MP4, captions, qc/contact-sheet.jpg
```

## Writing an episode

Copy ideas from `scripts/index-funds-vs-accounts-vs-hype/episode.json`. The first beat is the `hook`, the last is the `cta`, and at least one in the middle should be `retention` (a re-hook).

**Cues.** `"at": "pour"` means "when that word is spoken in this beat". Phrases work too, and a number means seconds from the start of the beat. Word cues stay in sync when the voice changes.

**Shelf** (`actions`)

| `do` | Effect |
|---|---|
| `enter` | buckets drop in at that moment instead of being there from the start |
| `focus` | highlights these buckets and dims the rest |
| `reset` | clears the highlight |
| `swap` | two buckets trade places |
| `level` | fills or drains to `to` (0–1); `with` borrows another bucket's liquid |
| `cross` | draws an X over a bucket |

Leave `actions` out and the shelf highlights whatever is being poured or compared.

**Stage** (`visuals`, each lasts until the next one)

| `kind` | Shows |
|---|---|
| `headline` | big text, with `accent` and `strike` words |
| `mix` | one or two pours into a bucket (`into`) or a beaker. `reaction`: `blend` mixes the colours, `layers` keeps them apart, `fizz` foams |
| `split` | two liquids sharing a tube; `steps` move the divider |
| `myth` | strikes out a myth and pops in the truth |
| `metaphor` | this = that |
| `card`, `checklist` | concept card; ticked list |
| `broll` | a clip, or its `caption` if the file is missing |

**Callouts** are small tags that point at a `bucket`, or sit in the centre without one.

`sfx` is `minimal` (pours, fizz and one ding), `full`, or `off`.

## Voice and captions

`npm run voice` copies your file untouched, then gets word timings from the first of these that's available:

1. ElevenLabs Scribe (`ELEVENLABS_API_KEY`, or a connection supplied by the network proxy)
2. OpenAI Whisper (`OPENAI_API_KEY`)
3. a local `whisper` command

With none of them, captions are spread across the speech and labelled *approximate*. With no voice at all, timing is estimated from `wpm`. Force one with `--engine elevenlabs|openai|whisper|none`; `none` keeps the audio on your machine, for later renders too, until the audio or script changes.

Captions always show your script's wording. If the recording differs, you get a match percentage and a warning.

## B-roll

Drop a clip at `assets/broll/<episode>/<beat-id>.mp4` and it takes over the stage for that beat; or name one with a `broll` visual. Clips play muted, cropped to fit, and loop. Use overhead or hands-only footage.

## Before you post

- List every claim and its source under `facts`. The tool can't check them for you.
- `disclaimer` is required and stays on screen the whole time.
- Label made-up numbers on screen ("Example only").
- Use generic icons. Don't add company logos without permission.
