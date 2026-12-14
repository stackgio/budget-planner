# Allocation cards template (dark emerald, 60 fps)

A budget split across 2–6 items: hook + gold teaser → total splits into locked HUD tabs →
one card flip per item (tabs unlock, INVESTED tracker ticks) → 2-column recap + closing line + disclaimer.
Same look as `First100Split`. Demo: composition `AllocationDemo` (`src/videos/allocation-demo/`).

## Make a new video
```bash
cd video
node scripts/motion/new-video.mjs <slug> <CompId> education "<Title>" --allocation
# with a voiceover (exact sync):
python3 scripts/voice.py ingest <slug> <voice.mp3> && python3 scripts/voice.py transcribe <slug>
```
Then edit only:
1. `src/videos/<slug>/script.ts` — `SCRIPT` = spoken lines (from `public/voice/<slug>/script-lines.json`), `SCENES = allocationScenes('L1', '<closing line id>')`, `TAIL_SEC` (0.1 ≈ end with the voice).
2. `src/videos/<slug>/content.ts` — title, teaser, total, items (ticker, amount, ≤2 bullets, optional `tease`), closing line, and an Anchor (line + spoken word) for every beat. Set `recap.example: false` for a real plan.
3. `facts.ts` (provenance) and `qc.ts` (QC frames).

Render: `bash scripts/motion/render.sh <slug> public/voice/<slug>/props.json` (add `"captions": false` to the props to leave captions for CapCut).
No voice yet → render without props for TEMPORARY timing; everything re-times when the voice is added.

## Rules the template enforces
- Amounts must add up to `total`; % are computed; bullet count = bullet anchors (render fails otherwise).
- All text sits inside x 80–940, y 269–1498 (top 14% / bottom 22% / right 12% clear).
- Teaser card flips straight in (no face-down hold) — zero dead air.

## Files
`types.ts` content schema + validation · `ui.tsx` palette (#070A09→#0D1411, #10B981/#22C55E, gold #F59E0B) and primitives ·
`CardsScene.tsx` hook/HUD/cards · `RecapScene.tsx` summary · `scenes.ts` scene list (React-free) · `makeVideo.tsx` composition factory.
