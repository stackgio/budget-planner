// DMM-012 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// U.S. Bureau of Labor Statistics, Consumer Expenditure Surveys, calendar year 2025 (all consumer units):
// "Food away from home" average annual expenditure = $4,142 (FRED series CXUFOODAWAYLB0101M, 2025;
// BLS table cu-all-detail-2025: food $10,633.35 − food at home $6,491.49 = $4,141.86).
export const EAT_OUT_YEAR = fact(4142, 'historical', 'BLS CE 2025: food away from home, avg consumer unit, $4,142');
export const SOURCE = 'BLS Consumer Expenditure Surveys, 2025';
export const PER_WEEK = fact(EAT_OUT_YEAR.value / 52, 'computed', '$4,142 ÷ 52 = $79.65');

// EXAMPLE swap: one takeout night a week ($25) becomes a home meal ($8).
export const TAKEOUT = fact(25, 'hypothetical', 'EXAMPLE takeout dinner');
export const HOME_MEAL = fact(8, 'hypothetical', 'EXAMPLE home-cooked dinner');
export const SAVE_WEEK = fact(TAKEOUT.value - HOME_MEAL.value, 'computed', '$25 − $8 = $17 a week');
export const WEEKS = 52;
export const SAVE_YEAR = fact(SAVE_WEEK.value * WEEKS, 'computed', '$17 × 52 = $884 a year');

// Narration: "over four thousand", "about eighty a week", "twenty-five becomes eight", "almost nine hundred".
if (!(EAT_OUT_YEAR.value > 4000)) throw new Error('over four thousand');
if (Math.round(PER_WEEK.value / 10) * 10 !== 80) throw new Error('about eighty');
if (!(SAVE_YEAR.value < 900 && SAVE_YEAR.value >= 850) || SAVE_YEAR.value !== 884) throw new Error('almost nine hundred');
