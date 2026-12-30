import {fact} from '../../story/lib/meta';

const VLXVX = 'Vanguard VLXVX page, holdings as of 11/30/2026 (checked 2026-12-29 for trial 002)';

/** Sources in full: swg-lab/trials/002-fund-types-sorted/SOURCES.md on branch claude/friendly-ramanujan-ov1hn0. */
export const FACTS = {
	targetYear: fact(2065, 'historical', 'Vanguard Target Retirement 2065 Fund (VLXVX)'),
	usStocks: fact(54.34, 'historical', VLXVX),
	intlStocks: fact(35.58, 'historical', VLXVX),
	usBonds: fact(6.24, 'historical', VLXVX),
	intlBonds: fact(2.71, 'historical', VLXVX),
};
/** Starting split of the stock/bond bar. The slide toward bonds shows direction only, so no number is displayed. */
export const STOCK_PCT = FACTS.usStocks.value + FACTS.intlStocks.value;
