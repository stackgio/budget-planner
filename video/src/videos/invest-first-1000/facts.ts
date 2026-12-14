import {fact} from '../../story/lib/meta';

/**
 * Every number on screen, with provenance. This is the creator's own stated
 * allocation plan (from the voiceover + brief) — not a result, not a return.
 * Percentages and the total are DERIVED in code below, never typed by hand.
 */
export const FACTS = {
	voo: fact(400, 'personal', "creator's plan (voiceover L3: '400 dollars goes into VOO')"),
	schd: fact(200, 'personal', "creator's plan (voiceover L4: '200 dollars goes into SCHD')"),
	vgt: fact(200, 'personal', "creator's plan (voiceover L7: '200 goes into VGT')"),
	vxus: fact(200, 'personal', "creator's plan (voiceover L9: 'The last 200 goes into VXUS')"),
	/** fund descriptions (general, well-known facts): VOO tracks the S&P 500; SCHD pays quarterly dividends;
	 *  VGT = Vanguard Information Technology ETF (semis + software); VXUS = Vanguard Total International Stock (~8,000+ non-US stocks) */
	vooCompanies: fact(500, 'historical', 'VOO tracks the S&P 500 index (≈500 large U.S. companies)'),
	schdPayoutsPerYear: fact(4, 'historical', 'SCHD distributes dividends quarterly (every 3 months)'),
};

export type Alloc = {key: 'voo' | 'schd' | 'vgt' | 'vxus'; ticker: string; amount: number};
export const ALLOCS: Alloc[] = [
	{key: 'voo', ticker: 'VOO', amount: FACTS.voo.value},
	{key: 'schd', ticker: 'SCHD', amount: FACTS.schd.value},
	{key: 'vgt', ticker: 'VGT', amount: FACTS.vgt.value},
	{key: 'vxus', ticker: 'VXUS', amount: FACTS.vxus.value},
];
/** computed: sum of the four allocations — must equal $1,000 */
export const TOTAL = ALLOCS.reduce((s, a) => s + a.amount, 0);
export const pct = (a: Alloc) => Math.round((a.amount / TOTAL) * 100);
if (TOTAL !== 1000) throw new Error(`allocations sum to ${TOTAL}, expected 1000`);
