import {fact} from '../../story/lib/meta';

const TOTAL = 100;
const SPLIT = [
	{ticker: 'VOO', name: 'Vanguard S&P 500 ETF', amount: 40},
	{ticker: 'SCHD', name: 'Schwab U.S. Dividend Equity ETF', amount: 20},
	{ticker: 'VGT', name: 'Vanguard Information Tech ETF', amount: 20},
	{ticker: 'VXUS', name: 'Vanguard Total Intl Stock ETF', amount: 20},
] as const;
if (SPLIT.reduce((s, x) => s + x.amount, 0) !== TOTAL) throw new Error('split must add up to $100');

/** pct is derived from the dollar amounts, never typed by hand. */
export const FUNDS = SPLIT.map((f) => ({...f, pct: (f.amount / TOTAL) * 100}));

export const FACTS = {
	total: fact(TOTAL, 'personal', 'creator script: the plan for a first $100'),
	companies: fact(500, 'historical', 'S&P 500 index, tracked by VOO'),
	fullShareFloor: fact(500, 'historical', 'VOO closed at $665.01 on 2026-12-31 (Investing.com), so "$500+" holds'),
};
