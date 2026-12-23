# Videos we like

Reference list of Stack With Gio video styles we have approved. Read it before designing a new video, and copy what works.
Only add a style once Gio says so. Template at the bottom.

## Applies to every video
- **Faceless:** no person on screen, including when recreating a reference video.

## 1. Charcoal + Emerald ("credit card style")
**Ask for it with:** "same style as the credit card video"
**Best for:** "X reasons / X things" lists, comparisons, explainers with a voiceover.

| What | Where |
|---|---|
| Finished video (87.5 s) | `renders/credit-over-debit/credit-over-debit_v02_final-voice.mp4` |
| Source, composition `CreditOverDebit` | `src/videos/credit-over-debit/` |
| Reusable pieces | `src/videos/credit-over-debit/kit.tsx` |
| Scene plan | `projects/credit-over-debit/STORYBOARD.md` |
| Sound effects | `public/motion/credit-over-debit/sfx/` (made by `make_sfx.py`) and `public/sfx/` |

**The look**
- Matte charcoal `#0E1012` with a slowly drifting grid and a soft glow.
- White Inter 900 type. Emerald `#17D582` for wins, credit cards, checkmarks and key words.
- Coral `#F0604E` only for warnings: debit problems, fraud, interest.
- Captions highlight word by word, synced to the voiceover, under the visuals.

**The structure**
1. Hook: the full title is readable on frame 1 while one object physically hits another.
2. Each point opens with a big numbered chapter card, then shrinks to a small header with progress bars.
3. One idea per beat, with a new visual every 2-3 seconds, landing on the word that says it.
4. Numbers count, drain or stamp in as they are spoken. Made-up numbers carry an "EXAMPLE" tag.
5. Pattern interrupt before the takeaway: white flash, shake, impact sound.
6. Outro: follow button click, STACK WITH GIO, @stackwithgio.

**Pieces to reuse from `kit.tsx`:** `Bg`, `Chapter`, `BankCard`, `Pill`, `Stamp`, `Tile`, `Burst`, `ExampleTag`, `BigCaptions`, `S` (sound effects).

**Sound:** whoosh on moves, pop on arrivals, cash register on the money moment, alert on warnings, lock or stamp on conclusions. No music in the file; add it when posting.

## 2. Money in jars (kitchen look)
- **Liked:** the warm kitchen look.
- **Not liked:** the dark studio version, and too many zooms. Keep the camera mostly still.

---
### Template
```
## N. Style name
**Ask for it with:** "…"
**Best for:** …
**Files:** finished video, source, reusable pieces
**The look / the structure:** …
**Liked / not liked:** Gio's own words
```
