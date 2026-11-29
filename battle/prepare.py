#!/usr/bin/env python3
"""Turn verified price data for two tickers into a /battle data file.

Each ticker comes from ONE of:
  --prices data/VOO.json      a file written by video/scripts/fetch_prices.py
  --summary summary/VOO.json  the compact JSON printed by the Firecrawl workspace
                              jq command in .claude/commands/battle.md

usage:
  prepare.py --amount 10000 --start 2016-11-01 [--dividends reinvest|none]
             (--prices A.json | --summary A.json) (--prices B.json | --summary B.json)
             --out projects/voo-vs-vgt/data.json

Nothing is estimated: every number comes from the closes in the input files.
Prints a facts table and exits non-zero if a sanity check fails.
"""
import argparse, json, sys, datetime as dt


def from_prices(path, start, field):
    d = json.load(open(path))
    rows = [r for r in d["rows"] if r["date"] >= start and r.get(field) is not None]
    if not rows:
        sys.exit(f"{path}: no rows on/after {start}")
    peak, peak_d, dd, dd_peak, dd_trough = 0, "", 0.0, "", ""
    months = {}
    for r in rows:
        v = r[field]
        months[r["date"][:7]] = v
        if v > peak:
            peak, peak_d = v, r["date"]
        elif 1 - v / peak > dd:
            dd, dd_peak, dd_trough = 1 - v / peak, peak_d, r["date"]
    return {
        "sym": d["ticker"], "name": d.get("name") or d["ticker"], "type": d.get("instrumentType", ""),
        "first": {"date": rows[0]["date"], "v": rows[0][field]},
        "last": {"date": rows[-1]["date"], "v": rows[-1][field]},
        "dd": {"pct": dd * 100, "peak": dd_peak, "trough": dd_trough},
        "monthly": [[m, v] for m, v in sorted(months.items())],
        "splits": d.get("splits", []), "warnings": d.get("warnings", []),
        "source": d.get("source", "Yahoo Finance"),
    }


def from_summary(path):
    s = json.load(open(path))
    s.setdefault("source", "Yahoo Finance")
    return s


def kind(t):
    t = (t or "").upper()
    return {"ETF": "ETF", "EQUITY": "STOCK", "CRYPTOCURRENCY": "CRYPTO", "MUTUALFUND": "FUND", "INDEX": "INDEX"}.get(t, "ETF" if not t else t)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--amount", type=float, default=10000)
    ap.add_argument("--start", required=True)
    ap.add_argument("--dividends", choices=["reinvest", "none"], default="reinvest")
    ap.add_argument("--prices", action="append", default=[])
    ap.add_argument("--summary", action="append", default=[])
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    field = "adjclose" if a.dividends == "reinvest" else "close"
    funds = [from_prices(p, a.start, field) for p in a.prices] + [from_summary(p) for p in a.summary]
    if len(funds) != 2:
        sys.exit("need exactly two tickers (any mix of --prices / --summary)")

    # align on common dates: both must start and end on the same trading day
    start = max(f["first"]["date"] for f in funds)
    end = min(f["last"]["date"] for f in funds)
    problems = []
    for f in funds:
        if f["first"]["date"] != start:
            problems.append(f"{f['sym']} first close {f['first']['date']} != common start {start} (did one list later?)")
        if f["last"]["date"] != end:
            problems.append(f"{f['sym']} last close {f['last']['date']} != common end {end}")
        if f["first"]["date"] > a.start and (dt.date.fromisoformat(f["first"]["date"]) - dt.date.fromisoformat(a.start)).days > 7:
            problems.append(f"{f['sym']} has no data near {a.start}: first close {f['first']['date']} (listed later?)")
        if f.get("warnings"):
            problems.append(f"{f['sym']} provider warnings: {f['warnings']}")
    ms = [[m for m, _ in f["monthly"]] for f in funds]
    if ms[0] != ms[1]:
        problems.append("monthly calendars differ between the two tickers")
    if problems:
        print("CHECKS FAILED:\n  " + "\n  ".join(problems))
        sys.exit(2)

    # monthly closes: drop the final month (replaced by the exact last close inside the page)
    out_funds = []
    yrs = (dt.date.fromisoformat(end) - dt.date.fromisoformat(start)).days / 365.25
    print(f"\n{'':6}{'start':>12}{'end':>12}{'final $':>14}{'per yr':>9}{'total':>9}{'worst drop':>12}")
    for f in funds:
        s, e = f["first"]["v"], f["last"]["v"]
        mult = e / s
        final = a.amount * mult
        cagr = (mult ** (1 / yrs) - 1) * 100
        print(f"{f['sym']:6}{s:12.4f}{e:12.4f}{final:14,.0f}{cagr:8.1f}%{(mult-1)*100:8.0f}%{f['dd']['pct']:8.1f}% ({f['dd']['peak']} → {f['dd']['trough']})")
        for m, v in f["monthly"]:
            if v <= 0:
                sys.exit(f"{f['sym']} non-positive close in {m}")
        jumps = [(f["monthly"][i][0], f["monthly"][i][1] / f["monthly"][i - 1][1]) for i in range(1, len(f["monthly"]))]
        big = [(m, r) for m, r in jumps if r > 2 or r < 0.4]
        if big:
            print(f"  WARNING {f['sym']}: month-to-month moves >2x or <0.4x {big} — confirm they're real, not an unadjusted split")
        out_funds.append({"t": f["sym"], "name": f.get("name", f["sym"]), "kind": kind(f.get("type")),
                          "s": s, "e": e, "dd": round(f["dd"]["pct"], 2),
                          "ddPeak": f["dd"]["peak"], "ddTrough": f["dd"]["trough"],
                          "m": [v for _, v in f["monthly"]]})
    w = max(range(2), key=lambda i: out_funds[i]["e"] / out_funds[i]["s"])
    gap = a.amount * abs(out_funds[0]["e"] / out_funds[0]["s"] - out_funds[1]["e"] / out_funds[1]["s"])
    print(f"\nWINNER {out_funds[w]['t']} by ${gap:,.0f}   ({start} → {end}, {yrs:.2f} yrs, dividends {a.dividends})")

    data = {"start": start, "end": end, "amount": a.amount, "dividends": a.dividends == "reinvest",
            "source": "Yahoo Finance " + ("adjusted close" if a.dividends == "reinvest" else "close, price only"),
            "funds": out_funds}
    json.dump(data, open(a.out, "w"), indent=1)
    print("wrote", a.out)


if __name__ == "__main__":
    main()
