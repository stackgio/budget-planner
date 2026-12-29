// DMM-019 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Fidelity Investments, "Fidelity's 18th Annual Financial Resolutions Study: Americans Enter 2027 with Bigger
// Goals, Greater Confidence, and a Plan for What Matters Most" (press release, 30 Nov 2026). National online
// CARAVAN survey of 3,009 U.S. adults (18+), conducted 8–15 Oct 2026 by Big Village; max margin of error ±1.8%.
// "More than half (53%) say they feel overwhelmed by their personal finances."
export const OVERWHELMED = fact(53, 'historical', 'Fidelity 2027 Financial Resolutions study: 53% feel overwhelmed by their personal finances');
export const CONSIDERING = fact(63, 'historical', 'Fidelity 2027 study: 63% considering a financial resolution for 2027');
export const SURVEY_N = 3009;
export const NEXT_YEAR = 2027;

// Narration: "More than half" — must stay true.
if (!(OVERWHELMED.value > 50)) throw new Error('more than half');
