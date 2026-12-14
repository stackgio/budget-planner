// DMM-014 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// U.S. Bureau of Economic Analysis, personal saving as a percentage of disposable personal income,
// October 2026 = 4.1% (FRED series PSAVERT, vintage 2026-11-26).
export const SAVING_RATE = fact(4.1, 'historical', 'BEA personal saving rate, Oct 2026: 4.1% (FRED PSAVERT)');
export const AVG_CENTS = fact(Math.round(SAVING_RATE.value), 'computed', '4.1% ≈ 4 cents of every dollar');
export const YOU_CENTS = fact(10, 'hypothetical', 'EXAMPLE: save 10 cents of every dollar');

// EXAMPLE pay: $4,000 a month.
export const PAY = fact(4000, 'hypothetical', 'EXAMPLE $4,000 a month');
export const AVG_MONTH = fact((PAY.value * AVG_CENTS.value) / 100, 'computed', '$4,000 × 4% = $160');
export const YOU_MONTH = fact((PAY.value * YOU_CENTS.value) / 100, 'computed', '$4,000 × 10% = $400');
export const MONTHS = 12;
export const YOU_YEAR = fact(YOU_MONTH.value * MONTHS, 'computed', '$400 × 12 = $4,800');

// Narration: "about four cents", "one sixty versus four hundred", "almost five thousand a year".
if (AVG_CENTS.value !== 4) throw new Error('about four cents');
if (AVG_MONTH.value !== 160 || YOU_MONTH.value !== 400) throw new Error('one sixty versus four hundred');
if (!(YOU_YEAR.value < 5000 && YOU_YEAR.value >= 4500)) throw new Error('almost five thousand');
