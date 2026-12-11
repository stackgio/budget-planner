// DMM-013 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Federal Reserve, Economic Well-Being of U.S. Households in 2025 (SHED, published May 2026), executive summary:
// "Thirty-five percent of non-retirees thought their retirement savings plan was on track."
export const ON_TRACK_PCT = fact(35, 'historical', 'Fed SHED 2025: 35% of non-retirees think their retirement saving is on track');
export const SOURCE = 'Federal Reserve, Economic Well-Being of U.S. Households in 2025';

// EXAMPLE first step: $50 a month for 12 months (no growth, no returns shown).
export const STEP = fact(50, 'hypothetical', 'EXAMPLE $50 a month');
export const MONTHS = 12;
export const YEAR_TOTAL = fact(STEP.value * MONTHS, 'computed', '$50 × 12 = $600');

// Narration: "about one in three", "fifty dollars a month is six hundred a year".
if (Math.abs(ON_TRACK_PCT.value / 100 - 1 / 3) > 0.03) throw new Error('about one in three');
if (YEAR_TOTAL.value !== 600) throw new Error('six hundred a year');
