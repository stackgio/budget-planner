# Trial #1 BRIEF — "The receipt for $100 of VOO"

**Hypothesis:** turning a holding-level ETF breakdown into a literal itemized receipt keeps Trial #0's share rate (≥ 7.4 shares/1K, IG p75) and lifts saves to ≥ 26 saves/1K (IG p75) with views ≥ 1,725 (IG median). On FB: ≥ 2.82 followers/1K (median); stretch goal 5.3 (p75).
**What's being tested:**
1. A receipt as the reference device that drives saves.
2. Frame 0 as an object (receipt starting to print + "$100 of VOO") instead of text.
3. A 20–30 s length (Trial #0 was 29 s, with 9 s average watch).

**Format:** faceless motion graphic, black/green/white. A thermal-paper receipt (white strip on matte black) prints line by line, in time with the VO:
- Top ~8–10 holdings, each with its dollar amount from $100.
- "+ ~490 other companies ........ $X".
- "Annual fee (0.03%) ........ $0.03".
- TOTAL $100.00.
- Final beat: zoom out, the receipt is very long (one tiny line per company). The loop returns to the top.

**Target length:** 22–28 s. Hook: "Here's the receipt for a hundred dollars of VOO." Five or more hook variants are written Tuesday and the best is picked.

**Facts to verify Tuesday (primary sources only; log in SOURCES.md):**
- VOO's top holdings and weights, from the Vanguard VOO page / portfolio-composition data. Record the "as of" date. Dollar amounts = weight × $100, rounded to the cent. The top-10 combined %.
- VOO's number of holdings (it can be 500+ because of share classes; use Vanguard's figure). Expense ratio 0.03% → $0.03 per $100 per year.
- Wording: "buying $100 of VOO gives you a slice of each company in proportion". Fractional shares depend on the brokerage (keep the existing caveat style). Label the receipt "illustration · weights as of [date]". Not advice.

**Visual approach:** reuse the Trial #0 caption system (`video/src/videos/swg-demo-stock-vs-etf/`).
- New component: Receipt (monospace type, dotted leaders, green highlight on the line being read).
- Paper-tear top edge, slight paper texture via CSS gradient only.
- No Marcus or human characters.

**Voice:** Stack (`xwJCF4OpyrvnHPQlIyZD`), eleven_multilingual_v2, stability ~0.40, style ~0.25. Generate 2–3 takes.
