// DMM-011 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Vanguard, How America Saves 2026 (data for 2025), Figure 5/6 and text: "The most common match formula
// in Vanguard plans—and the one affecting the most Vanguard participants—is $0.50 per dollar on the
// first 6% of pay."
export const MATCH_RATE = fact(0.5, 'historical', 'Vanguard HAS 2026: most common match = $0.50 per $1');
export const MATCH_UP_TO_PCT = fact(6, 'historical', 'Vanguard HAS 2026: on the first 6% of pay');
export const SOURCE = 'Vanguard, How America Saves 2026';

// EXAMPLE: two coworkers, same $50,000 salary, same pay for 10 years, no investment growth shown.
export const SALARY = fact(50000, 'hypothetical', 'EXAMPLE salary');
export const A_SAVES = fact(SALARY.value * MATCH_UP_TO_PCT.value / 100, 'computed', '6% of $50,000 = $3,000');
export const A_MATCH = fact(A_SAVES.value * MATCH_RATE.value, 'computed', '$3,000 × 0.50 = $1,500 a year');
export const B_SAVES = fact(0, 'hypothetical', 'EXAMPLE: B saves nothing');
export const B_MATCH = fact(0, 'computed', 'no contribution → no match');
export const YEARS = fact(10, 'hypothetical', 'EXAMPLE: 10 years at the same pay');
export const A_MATCH_10Y = fact(A_MATCH.value * YEARS.value, 'computed', '$1,500 × 10 = $15,000 (no growth)');

// Narration: "fifty thousand", "six percent", "fifteen hundred a year".
if (A_MATCH.value !== 1500 || A_SAVES.value !== 3000 || A_MATCH_10Y.value !== 15000) throw new Error('facts drifted');
