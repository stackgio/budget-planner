---
description: Stack With Gio — two-ticker "battle" video (1080x1920, 25s MP4): $X invested N years ago in A vs B, with real data
argument-hint: <A vs B [amount] [years or start date] [price only]>  e.g. "VOO vs VGT 10000 10y"
---

# /battle — Stack With Gio ETF/stock battle video

**Battle:** $ARGUMENTS

If the battle above is empty or doesn't name two tickers, ask for one (e.g. `/battle VOO vs VGT 10000 10y`) and stop.

You produce a finished, inspected 25-second vertical MP4 where two tickers race month by month from the same lump sum, then the winner is revealed. Don't ask for editing instructions. Pick defaults, disclose them, and finish.

Non-negotiables:
- **Never invent** a price, value or return. Every number on screen comes from downloaded closes through `battle/prepare.py`.
- If accurate data can't be retrieved for both tickers, **stop** and say what failed. Never estimate.
- Never say you checked a frame you didn't open.

Everything lives in `battle/`:

| file | job |
|---|---|
| `prepare.py` | two price files → `data.json` (aligned dates, final values, CAGR, worst drop, checks) |
| `template.html` | the card and its 25s timeline (`render(t)`), Stack With Gio cream/black/green |
| `build.py` | `data.json` + template → `battle.html` (opens in a browser and animates) |
| `render.cjs` | `battle.html` → `battle.mp4` (Playwright frames → ffmpeg, SFX from `video/public/sfx`) + final-frame PNG |

## 1. Parse the battle

From `$ARGUMENTS` work out:
- **Tickers A and B**: uppercase Yahoo symbols. Map names to tickers ("S&P 500" → VOO, "Nasdaq 100" → QQQ, "Bitcoin" → BTC-USD, "Berkshire" → BRK-B), and say so.
- **Amount**: default `10000`.
- **Start date**: default is 10 years back from today. `5y` → 5 years back. A year like `2018` → Jan 2 of that year. An exact date is used as given. The buy happens at the close of the first trading day on or after it.
- **Dividends**: default `reinvest` (Yahoo adjusted close = total return). If the user says "price only" / "no dividends", use `none`. Disclosed in the video footer either way.
- **Slug**: `battle/projects/<a>-vs-<b>-<startyear>` in lowercase (`voo-vs-vgt-2016`). If it exists, append `-v2`. Never overwrite another project.

If a ticker didn't exist on the start date (e.g. SCHD before Oct 2011, VOO before Sep 2010), `prepare.py` fails the alignment check. Tell the user the listing date and suggest a later start, or use the earliest date both traded, and say so.

## 2. Get the data

`mkdir -p battle/projects/<slug>`. Then, per ticker, try in order:

**a) Direct** (works when the network allows Yahoo or Stooq):
```bash
python3 video/scripts/fetch_prices.py auto TICKER --start <start> --end <today> --out battle/projects/<slug>/TICKER.prices.json
```
Use `--prices` for that ticker in step 3.

**b) Firecrawl** (when direct gets a proxy 403). Make ONE `alexandria_library_read` call (load it with ToolSearch if deferred) with both tickers:
```json
{"calls":[
 {"provider":"finance-yahoo-com","capability":"equities/history","options":{"symbol":"A","interval":"1d","start":"<start>","end":"<today>"}},
 {"provider":"finance-yahoo-com","capability":"equities/history","options":{"symbol":"B","interval":"1d","start":"<start>","end":"<today>"}}]}
```
The result is too big to read. It's kept in a workspace, and the response gives a `workspaceId`. Summarise it there with ONE follow-up call. Don't rerun the provider, because that charges again:
```json
{"calls":[{"provider":"firecrawl","capability":"bash","options":{"workspaceId":"<id>","command":"<the jq command below>"}}]}
```
For the command, use `F=adj_close` for dividends reinvested or `F=close` for price only (split-adjusted):
```bash
F=adj_close; for i in 0 1; do jq -c --argjson i $i --arg f $F '.data.alexandria[$i].data as $d | ($d.bars | map(select(.[$f] != null))) as $b | {sym:$d.symbol, name:$d.name, type:$d.instrument_type, splits:$d.splits, warnings:$d.warnings, error:$d.error, first:{date:$b[0].date, v:$b[0][$f]}, last:{date:$b[-1].date, v:$b[-1][$f]}, dd:($b | reduce .[] as $r ({pk:0,pkd:"",pct:0,peak:"",trough:""}; if $r[$f] > .pk then .pk=$r[$f] | .pkd=$r.date elif (1-$r[$f]/.pk)*100 > .pct then .pct=(1-$r[$f]/.pk)*100 | .peak=.pkd | .trough=$r.date else . end) | {pct,peak,trough}), monthly:([$b[] | {m:.date[0:7], v:.[$f]}] | group_by(.m) | map([.[0].m, .[-1].v]))}' response.json; done
```
It prints one JSON line per ticker, a few KB each. Write each line **verbatim** to `battle/projects/<slug>/<TICKER>.summary.json` and use `--summary` for it in step 3. If a line shows an `error`, a null `first`, or a first date long after the start, the ticker is wrong or wasn't listed yet. Fix it or stop.

**c) Still nothing?** Stop. Name the blocked hosts. In Claude Code on the web the user can allow `query1.finance.yahoo.com` and `query2.finance.yahoo.com` in the environment's network settings, or send a Yahoo Finance / Nasdaq CSV export. Import that with `fetch_prices.py csv`.

## 3. Prepare and verify

```bash
python3 battle/prepare.py --amount <amt> --start <start> --dividends <reinvest|none> \
  (--prices …|--summary …) (--prices …|--summary …) --out battle/projects/<slug>/data.json
```
It prints the facts table (start/end close, final $, per year, total, worst drop with dates) and the winner and gap. It exits non-zero if dates don't line up or the provider warned. Then:
- Read every `WARNING`. A >2x month move must be a real event, not an unadjusted split. Check the `splits` list in the summary.
- **Cross-check one number** against an independent source (WebSearch or Firecrawl search), e.g. a reported 5- or 10-year total return or a known close. Note whether that source is price-only or total return. Resolve gaps over ~2% before rendering.
- If the start date was moved (weekend/holiday or listing date), the video shows the actual first trading day. Mention it.

## 4. Build and render

```bash
cd battle
python3 build.py projects/<slug>/data.json projects/<slug>/battle.html
node render.cjs projects/<slug>/battle.html projects/<slug>/battle.mp4 --png projects/<slug>/final.png
```
This takes about 75s for 750 frames. The timeline is in `template.html` (`T`):
- 0–3.2s: title slam ("A vs B"), hook card ("$X invested in MON YYYY — Which one wins?"), cards rise
- 3.6–15.6s: month-by-month race. Both lines draw while the values and bars count along the real path, with a date counter.
- 16.2s: winner reveal (green title, WINNER stamp, "B wins by $N" counts up)
- 18.2–25s: per-year / total / worst-drop stats, source footer, then a hold.

Sound: exactly two effects, one whoosh on the intro and one ding (chime) on the winner reveal. No music and no voice unless asked.

## 5. QC (required)

```bash
cd battle/projects/<slug>
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact battle.mp4
for t in 0.7 2.4 9 16.6 24.9; do ffmpeg -y -loglevel error -ss $t -i battle.mp4 -frames:v 1 -vf scale=360:-1 /tmp/qc_$t.png; done
ffmpeg -y -loglevel error -i /tmp/qc_0.7.png -i /tmp/qc_2.4.png -i /tmp/qc_9.png -i /tmp/qc_16.6.png -i /tmp/qc_24.9.png -filter_complex hstack=5 qc-strip.png
```
(Use the scratchpad instead of `/tmp` when one is listed.) Open `qc-strip.png` and check:
- Nothing overflows or overlaps: the title, headline, values, end labels and footer all fit.
- The final values match the facts table to the dollar.
- 25.0s, 1080x1920, 30fps, with an audio stream.

Fix anything you find in the template or data, then re-render. Remove `qc-strip.png` when you're done.

## 6. Deliver

- Send `battle.mp4` (display `render`) with a one-line caption, using SendUserFile.
- Reply with the facts table, the winner and gap, the defaults you picked (start date, dividends, ticker mapping), and the source. Keep it short.
- Commit `battle/projects/<slug>/` (data, html, mp4, png; skip the `*.prices.json` / `*.summary.json` inputs only if they're over 1 MB), then push to the working branch.
