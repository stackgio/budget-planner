# Stack Daily

A private paycheck, overtime, challenge, investment and task tracker. It runs entirely in the browser, installs on an iPhone Home Screen, and works offline. No accounts, analytics, bank connections or outside requests.

## Run it on a computer

Needs Node 22 or newer.

```bash
npm install
npm start
```

Open <http://127.0.0.1:4178>. It listens on this computer only.

## Keep personal figures out of this repo

This repository is public, so the code contains only round placeholder numbers. Your real setup goes in `personal/profile.json`, which is git-ignored.

| Command | Output | Contains your figures |
| --- | --- | --- |
| `npm start` or `npm run build:private` | `dist-private/` | Yes. Never put this on a public address |
| `npm run build:single` | `dist-single/index.html` | Yes. Same warning |
| `npm run build` | `dist/` | No. Safe to host |

The shareable build asks for a setup file on first launch and reads it on the device.

## Put it on an iPhone

An iPhone needs an HTTPS address to install the app and use it offline.

- **Tailscale (private to your devices).** Install Tailscale on the computer and phone, run `npm start`, then `tailscale serve --bg 4178`. Open the `https://…ts.net` address it prints in Safari.
- **Static hosting.** Host `dist/` on any HTTPS static host, open it in Safari, and load your setup file.

Then tap Share → Add to Home Screen. Open it from the Home Screen icon *before* entering anything, because Safari and the installed app can keep separate storage.

## Where records live

In IndexedDB, database `stack-daily-remake`, in one browser on one device. Devices do not sync. To move, use Settings → Export full backup, then Restore on the other device, which replaces what is there. Clearing website data or deleting the app deletes the records, so export regularly. Exports from the earlier Stack Daily can be restored too.

Each save checks a version number inside one transaction, so two open tabs cannot overwrite each other.

## Code map

- `src/model/model.ts`: payday, budget, overtime and ledger calculations. Every total comes from `ledger()`.
- `src/model/actions.ts`: every change to the data, with its rules.
- `src/model/backup.ts`: import checks and exports.
- `src/assistant.ts`: on-device answers.
- `src/pages`, `src/forms`, `src/ui`: screens, sheets and shared parts.

## Tests

```bash
npm test                          # calculations and rules
npm run build && npm run test:e2e # every workflow in Chromium, needs Playwright
```

Checks against real figures belong in `personal/*.test.ts` and run with `npm test` when present.

## Adding AI or sync later

`AssistantProvider` in `src/assistant.ts` is the plug-in point for AI. Send a model finished results from `summary`, `split` and similar functions, never let it do the arithmetic, and keep any API key on a server. The earlier hosted app exposed three tools that would map cleanly: an overview, an overtime preview, and adding one entry the user asked for.

Sync would need a real sign-in verified on a server, never a user ID header supplied by the browser. Store each owner's data separately, and reuse the version check in `src/storage.ts` so conflicting writes are refused instead of merged silently.
