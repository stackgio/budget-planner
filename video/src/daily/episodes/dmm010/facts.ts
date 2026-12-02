// DMM-010 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Federal Reserve G.19 Consumer Credit (released Nov 6, 2026), Terms of credit, commercial banks,
// "Credit card plans — Accounts assessed interest", 2026 Q3 (preliminary): 22.36% APR.
export const APR = fact(22.36, 'historical', 'Fed G.19 (Nov 6, 2026): credit card APR, accounts assessed interest, Q3 2026 = 22.36%');
export const SOURCE = 'Federal Reserve G.19, Q3 2026';

// EXAMPLE: $1,000 of holiday gifts on a card in December 2026.
export const SPENT = fact(1000, 'hypothetical', 'EXAMPLE: $1,000 of gifts on a credit card');
// EXAMPLE minimum-payment rule (a common issuer formula): 1% of the balance + that month's interest,
// at least $25. No new purchases; the APR stays at 22.36% the whole time.
export const MIN_PCT = 1;
export const MIN_FLOOR = 25;

// Month-by-month schedule for person B (pays only the minimum). Month 1 = January 2027.
const r = APR.value / 100 / 12;
type Row = {month: number; paid: number; owed: number};
const rows: Row[] = [];
{
	let bal = SPENT.value;
	let paid = 0;
	let m = 0;
	while (bal > 0.005 && m < 600) {
		m++;
		const interest = bal * r;
		let pay = Math.max(MIN_FLOOR, bal * (MIN_PCT / 100) + interest);
		pay = Math.min(pay, bal + interest);
		bal = bal + interest - pay;
		paid += pay;
		rows.push({month: m, paid, owed: Math.max(0, bal)});
	}
}
export const SCHEDULE = rows;
export const MONTHS = fact(rows.length, 'computed', 'months of minimum payments until $0');
export const TOTAL_B = fact(Math.round(rows[rows.length - 1].paid * 100) / 100, 'computed', 'total paid by B');
export const INTEREST = fact(Math.round((TOTAL_B.value - SPENT.value) * 100) / 100, 'computed', 'total paid − $1,000');
export const TOTAL_A = fact(SPENT.value, 'computed', 'A pays the first bill in full: no interest (grace period)');
export const FIRST_YEAR = 2027; // month 1 = Jan 2027
const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/** label for schedule month m (0 = DEC 2026, the purchase) */
export const monthLabel = (m: number) => (m <= 0 ? {mon: 'DEC', year: 2026} : {mon: MONTH_NAMES[(m - 1) % 12], year: FIRST_YEAR + Math.floor((m - 1) / 12)});

// Narration: "almost six years", "almost eighteen hundred".
if (!(MONTHS.value < 72 && MONTHS.value >= 66)) throw new Error('claim fails: almost six years');
if (!(TOTAL_B.value < 1800 && TOTAL_B.value >= 1750)) throw new Error('claim fails: almost eighteen hundred');
if (MONTHS.value !== 71 || Math.round(INTEREST.value) !== 788) throw new Error('facts drifted');
