import {fact} from '../../story/lib/meta';

const EXPENSES: [string, number][] = [['Groceries', 600], ['Utilities', 300], ['Gas', 250], ['Phone + insurance', 350]];
const monthly = EXPENSES.reduce((s, [, v]) => s + v, 0);
const RATE_PCT = 2;

/** Numbers on screen. Hypothetical ones carry an "EXAMPLE" tag on screen. */
export const FACTS = {
	fraud: fact(800, 'hypothetical', 'creator script'),
	monthly: fact(monthly, 'computed', 'sum of the example receipt lines; matches $1,500 in the creator script'),
	ratePct: fact(RATE_PCT, 'hypothetical', 'creator script (2% cash-back card)'),
	yearly: fact((monthly * 12 * RATE_PCT) / 100, 'computed', 'monthly × 12 × 2%; matches $360 in the creator script'),
	interestPct: fact(25, 'hypothetical', 'creator script (25% interest)'),
	scoreFrom: fact(640, 'hypothetical', 'illustrative score before'),
	scoreTo: fact(780, 'hypothetical', 'illustrative score after (300–850 scale)'),
	hold: fact(300, 'hypothetical', 'illustrative deposit hold ("hundreds of dollars" in the script)'),
	limit: fact(2000, 'hypothetical', 'illustrative credit limit'),
};
export {EXPENSES};
