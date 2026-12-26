import {fact} from '../../story/lib/meta';

const MONTHLY = 50;
const MONTHS = 12;

export const FACTS = {
	monthly: fact(MONTHLY, 'hypothetical', 'creator script; labelled "Example" on screen'),
	months: fact(MONTHS, 'computed', 'one year; one bar segment per month'),
	yearly: fact(MONTHLY * MONTHS, 'computed', 'monthly × 12, no growth'),
	onTrackPct: fact(35, 'historical', 'Federal Reserve, Economic Well-Being of U.S. Households in 2025 (May 2026): 35% of non-retirees think their retirement saving is on track'),
};
