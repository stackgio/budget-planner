// DMM-017 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Federal Reserve Board, "Changes in U.S. Family Finances from 2022 to 2025: Evidence from the Survey of
// Consumer Finances" (scf26.pdf): real median family net worth $215,900 in 2025 (mean $1,241,500).
export const MEDIAN_NW = fact(215900, 'historical', 'Fed SCF 2025: median family net worth $215,900');
export const SURVEY_YEAR = 2025;

// Narration: "about two hundred sixteen thousand".
if (Math.round(MEDIAN_NW.value / 1000) !== 216) throw new Error('about two hundred sixteen thousand');
