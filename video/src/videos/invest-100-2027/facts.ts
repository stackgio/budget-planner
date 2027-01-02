import {fact} from '../../story/lib/meta';

/** Allocation from the creator's script. Percentages and the total are derived. */
export const SLICES = [
	{ticker: 'VOO', amount: 40},
	{ticker: 'SCHD', amount: 20},
	{ticker: 'VGT', amount: 20},
	{ticker: 'VXUS', amount: 20},
] as const;
export const TOTAL = SLICES.reduce((s, x) => s + x.amount, 0);
export const pct = (amount: number) => Math.round((amount / TOTAL) * 100);

export const FACTS = {
	total: fact(TOTAL, 'computed', 'sum of SLICES; matches $100 in the creator script'),
	vooCompanies: fact(500, 'historical', 'S&P 500 index (creator script: "500 major US companies"). VOO listed 506 holdings in Dec 2026 because some companies have two share classes'),
	vooPriceFloor: fact(500, 'historical', 'VOO closed at $665.01 on 2026-12-31 (stockanalysis.com, quiverquant.com), so "$500+" holds'),
	// On-screen "Thousands of Global Companies": VXUS listed 8,852 holdings in Dec 2026 (dividend-wealth.com, stocklytics.com).
};
