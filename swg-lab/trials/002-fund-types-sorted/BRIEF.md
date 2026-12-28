# Trial #2 BRIEF — "Index fund, ETF, mutual fund, target-date fund: which one is VOO?"

**Hypothesis:** a taxonomy "what's the difference" explainer, built as a sorting demo with a misconception twist, beats IG medians on reach and saves, because IG has rewarded this format, not reference objects.
- IG views ≥ 1,895 (median) at 7 d. Saves ≥ 26/1K (p75). Shares ≥ 7.1/1K (p75). Skip ≤ 0.573.
- FB: followers ≥ 2.72/1K (median); stretch 5.69 (p75).

**What's being tested:**
1. Taxonomy explainer vs the reference object (Trial #1) on IG.
2. A "twist" beat: VOO belongs to two bins, because "index fund" describes the strategy and "ETF" describes the wrapper. Does a resolved misconception drive shares?
3. Frame 0 as four labelled bins plus a ticker falling: an object, not a text card (kept from Trial #1, where the skip rate was good).

**Format:** faceless motion graphic, matte black / green / white.
- Four bins along the bottom: INDEX FUND · ETF · MUTUAL FUND · TARGET-DATE.
- Ticker chips fall and land in bins. Each bin gets a one-line definition when first used.
- The twist: VOO splits into two chips, one landing in INDEX FUND and one in ETF. Then a mutual-fund index fund (e.g. Vanguard's Admiral-share S&P 500 fund) lands in INDEX FUND + MUTUAL FUND. Then a target-date fund lands in TARGET-DATE + MUTUAL FUND ("a fund of funds that shifts toward bonds as the year nears").
- End card: a 2×2 grid. Wrapper (ETF / mutual fund) × strategy (index / active), with target-date as a strategy layer. This is the screenshot or save frame.

**Target length:** 25–32 s. Hook: "Index fund, ETF, mutual fund, target-date fund. Which one is VOO?" Write 5+ variants Tuesday.

**Facts to verify Tuesday (primary sources only; log in SOURCES.md):**
- Definitions of ETF, mutual fund and index fund (SEC Investor.gov glossary or bulletins): ETFs trade on an exchange during the day; mutual funds are bought and sold at the end-of-day NAV.
- Target-date funds: Investor.gov bulletin. The glide path shifts toward conservative assets as the target date approaches. Often a fund of funds.
- VOO: Vanguard page, "ETF" that tracks the S&P 500 (index). Confirm the expense ratio.
- Example index mutual fund: confirm on Vanguard's page that it is a mutual fund tracking the S&P 500, and its ticker and minimum. Alternatively use a different issuer's fund. Avoid any implied recommendation.
- Example target-date fund ticker (e.g. a Vanguard Target Retirement 2065/2070 fund): confirm on the issuer's page that it is a mutual fund and fund of funds.
- Wording: "most index funds are passive; not all ETFs are index funds", if verified (active ETFs exist: confirm via Investor.gov or issuer). Not advice; no performance numbers.

**Visual approach:**
- Reuse the Trial #1 caption system and palette (`video/src/videos/swg-001-voo-receipt/`).
- New components: Bin (rounded outlined box, label, glow on landing) and TickerChip (pill, monospace ticker, physics-like drop with spring easing).
- One green highlight per beat. Red is not needed.
- No Marcus or human characters (faceless).

**Voice:** Stack (`xwJCF4OpyrvnHPQlIyZD`), default model and settings as Trial #1. **No SSML breaks**: add pauses in post. Whisper QC.

**Caption plan (for Gio to adapt):**
- IG: lead with the twist ("VOO is an index fund AND an ETF").
- FB: end with a question ("Which bin is your first fund in?").
