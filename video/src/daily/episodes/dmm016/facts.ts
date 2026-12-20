// DMM-016 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Edmunds press release, "New-Car Financing Records Pile Up in Q3 …" (Oct 2026): average monthly payment on
// financed new-vehicle purchases, Q3 2026 = $787 (Q2 2026 $777, Q3 2025 $756).
export const PAYMENT = fact(787, 'historical', 'Edmunds: avg new-vehicle monthly payment Q3 2026 = $787');

// EXAMPLE: after the loan is paid off, keep "paying" the same $787 into savings for 24 months (no interest shown).
export const MONTHS = 24;
export const SAVED = fact(PAYMENT.value * MONTHS, 'computed', '$787 × 24 = $18,888');

// Narration: "seven eighty-seven", "two years", "almost nineteen thousand".
if (PAYMENT.value !== 787 || MONTHS !== 24) throw new Error('narration numbers');
if (!(SAVED.value < 19000 && SAVED.value > 18500)) throw new Error('almost nineteen thousand');
