// DMM-015 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// J.P. Morgan Asset Management, Guide to the Markets – U.S. (4Q 2026), "Range of stock, bond and blended
// total returns", S&P 500 annual total returns, calendar years 1950–2025:
//   1-year: worst −37%;  20-year rolling (annualized): worst +6%, best +18%.
export const WORST_1Y = fact(-37, 'historical', 'JPM GTM: worst 1-year S&P 500 total return 1950–2025 = -37%');
export const WORST_20Y = fact(6, 'historical', 'JPM GTM: worst 20-year rolling annualized S&P 500 total return 1950–2025 = +6%');
export const FROM_YEAR = 1950;

// EXAMPLE: $10,000 growing at the worst 20-year rate (6% a year) for 20 years. Illustration only.
export const START = fact(10000, 'hypothetical', 'EXAMPLE $10,000');
export const YEARS = 20;
export const END = fact(Math.round(START.value * Math.pow(1 + WORST_20Y.value / 100, YEARS)), 'computed', '$10,000 × 1.06^20 = $32,071');

// Narration: "thirty-seven percent", "since nineteen fifty", "about six percent a year".
if (WORST_1Y.value !== -37 || WORST_20Y.value !== 6 || FROM_YEAR !== 1950) throw new Error('narration numbers');
if (END.value !== 32071) throw new Error('EXAMPLE end value');
