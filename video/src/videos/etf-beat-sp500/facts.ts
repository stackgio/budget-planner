import {fact} from '../../story/lib/meta';
import series from './series.json';

/**
 * Every number on screen, with provenance.
 *
 * Window: $10,000 bought at the close on 2021-12-14, valued at the close on
 * 2026-12-14 (the latest full 5-year window at production time).
 * Total return: Yahoo Finance adjusted close (splits + dividends reinvested),
 * pulled via Firecrawl `finance-yahoo-com` on 2026-12-15. Cross-checked against
 * stockanalysis.com 5-year CAGR (VOO 9.8%, SMH 23.2%, PPA 18.6%, HACK 18.5%
 * as of 2026-12-15 — within ~1 pt; differences = slightly different windows).
 * Monthly chart points: first close on/after the 14th of each month.
 */
const SRC = 'Yahoo Finance adj. close (dividends reinvested), 2021-12-14 → 2026-12-14, via Firecrawl finance-yahoo-com';
const FEE_SRC = 'stockanalysis.com ETF profiles (issuer expense ratios), observed 2026-12-15';

export const START = fact(10000, 'hypothetical', 'illustrative starting amount, applied to real returns');

const fv = (s: number[]) => s[s.length - 1];
export const SERIES = series as {VOO: number[]; SMH: number[]; PPA: number[]; HACK: number[]};

export const FINAL = {
	VOO: fact(fv(SERIES.VOO), 'historical', SRC),
	SMH: fact(fv(SERIES.SMH), 'historical', SRC),
	PPA: fact(fv(SERIES.PPA), 'historical', SRC),
	HACK: fact(fv(SERIES.HACK), 'historical', SRC),
};

/** CAGR in %, computed from the final values over exactly 5 years. */
export const cagr = (final: number) => (Math.pow(final / START.value, 1 / 5) - 1) * 100;
export const CAGR = {
	VOO: fact(cagr(FINAL.VOO.value), 'computed', 'from FINAL.VOO over 5 years'),
	SMH: fact(cagr(FINAL.SMH.value), 'computed', 'from FINAL.SMH over 5 years'),
	PPA: fact(cagr(FINAL.PPA.value), 'computed', 'from FINAL.PPA over 5 years'),
	HACK: fact(cagr(FINAL.HACK.value), 'computed', 'from FINAL.HACK over 5 years'),
};

export const FEES = {
	VOO: fact(0.03, 'historical', FEE_SRC),
	SMH: fact(0.35, 'historical', FEE_SRC),
	PPA: fact(0.58, 'historical', FEE_SRC),
	HACK: fact(0.6, 'historical', FEE_SRC),
};

/** Core/satellite split — an illustrative example, labelled EXAMPLE on screen. */
export const SPLIT = {
	core: fact(75, 'hypothetical', 'example allocation from the brief'),
	satellite: fact(25, 'hypothetical', 'example allocation from the brief'),
};

export const fmtPct = (v: number) => `${v.toFixed(1)}%`;
