import {fact} from '../../story/lib/meta';

/**
 * Every number on screen, with provenance. All market numbers are a
 * HYPOTHETICAL example (labelled "EXAMPLE" on screen): the index alternates
 * +5% / -5% for 20 trading days; a fund that resets daily moves 3x each day.
 * The only real-world claim is the fund's objective, quoted from its issuer.
 */
const START = 10000;
const UP = 0.05;
const DOWN = 0.05;
const LEV = 3;
const DAYS = 20;

/** day-by-day balances, day 0..DAYS (computed, never typed) */
const path = (lev: number) => {
	const out = [START];
	for (let d = 1; d <= DAYS; d++) out.push(out[d - 1] * (1 + (d % 2 === 1 ? UP : -DOWN) * lev));
	return out;
};
export const MARKET_PATH = path(1);
export const FUND_PATH = path(LEV);
const pct = (v: number) => (v / START - 1) * 100;

export const FACTS = {
	start: fact(START, 'hypothetical', 'example starting amount'),
	move: fact(UP * 100, 'hypothetical', 'example daily index move: +5% then -5%, repeated'),
	lev: fact(LEV, 'computed', 'TQQQ objective: 3x the DAILY performance of the Nasdaq-100 (ProShares fund page, proshares.com/our-etfs/leveraged-and-inverse/tqqq, read 2026-12-17)'),
	day1Market: fact(MARKET_PATH[1], 'computed', '10,000 x 1.05'),
	day1Fund: fact(FUND_PATH[1], 'computed', '10,000 x 1.15'),
	day2Market: fact(MARKET_PATH[2], 'computed', '10,500 x 0.95 = 9,975'),
	day2Fund: fact(FUND_PATH[2], 'computed', '11,500 x 0.85 = 9,775'),
	day2MarketPct: fact(pct(MARKET_PATH[2]), 'computed', '-0.25%'),
	day2FundPct: fact(pct(FUND_PATH[2]), 'computed', '-2.25%'),
	endMarket: fact(MARKET_PATH[DAYS], 'computed', '10,000 x 0.9975^10 = 9,752.79'),
	endFund: fact(FUND_PATH[DAYS], 'computed', '10,000 x 0.9775^10 = 7,964.67'),
	endMarketPct: fact(pct(MARKET_PATH[DAYS]), 'computed', '-2.47% (said "2.5%")'),
	endFundPct: fact(pct(FUND_PATH[DAYS]), 'computed', '-20.35% (said "20")'),
	naive: fact(pct(MARKET_PATH[DAYS]) * LEV, 'computed', '3 x -2.47% = -7.4% (said "about 7.5%")'),
	days: fact(DAYS, 'hypothetical', '20 trading days ~ one month'),
};

/** display helpers */
export const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;
export const pctLabel = (v: number, digits = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}%`;
