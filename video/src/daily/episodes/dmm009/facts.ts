// DMM-009 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// J.P. Morgan Asset Management, Guide to Retirement (2026 edition), "Impact of being out of the
// market": hypothetical $10,000 in the S&P 500 Total Return Index over the 20 years to Dec 31, 2025,
// dividends reinvested, gross of fees. Fully invested $80,619 (11.0% a year); missed the 10 best
// days $35,866. "Six of the 10 best days occurred within two weeks of the 10 worst days."
export const START = fact(10000, 'historical', 'J.P. Morgan GTR 2026: hypothetical $10,000 start');
export const YEARS = fact(20, 'historical', '20 years to Dec 31, 2025');
export const FIRST_YEAR = 2006;
export const LAST_YEAR = 2025;
export const STAYED = fact(80619, 'historical', 'J.P. Morgan GTR 2026: fully invested $80,619');
export const MISSED = fact(35866, 'historical', 'J.P. Morgan GTR 2026: missed 10 best days $35,866');
export const BEST_DAYS = fact(10, 'historical', 'the 10 best days');
export const LOSS_PCT = fact(Math.round((1 - MISSED.value / STAYED.value) * 100), 'computed', '1 − 35,866 / 80,619 = 56%');
export const RATIO = fact(Math.floor((STAYED.value / MISSED.value) * 10) / 10, 'computed', '80,619 / 35,866 = 2.25 → 2.2×');
export const GAP = fact(STAYED.value - MISSED.value, 'computed', '80,619 − 35,866 = 44,753');
export const SOURCE = 'J.P. Morgan Guide to Retirement 2026';

// Narration: "lose more than half", "ten thousand", "twenty years", "eighty thousand", "thirty-six thousand".
if (!(LOSS_PCT.value > 50)) throw new Error('claim fails: more than half');
if (Math.round(STAYED.value / 1000) !== 81 && Math.floor(STAYED.value / 1000) !== 80) throw new Error('eighty thousand');
if (Math.round(MISSED.value / 1000) !== 36) throw new Error('thirty-six thousand');
if (LAST_YEAR - FIRST_YEAR + 1 !== YEARS.value) throw new Error('years');

// ILLUSTRATION ONLY (never shown as numbers): a simplified 20-year path for the balloon heights.
// Shape: rise, 2008-09 crash, long climb, 2020 dip, 2022 dip, 2025 dip; ends exactly at the verified
// values. The 10 best days are drawn as 10 equal "gusts" at their approximate times (2008-09 crash,
// 2020 crash, April 2025), each worth (80,619 / 35,866)^(1/10), applied to A only.
export const PATH_A: [number, number][] = [
	[2006.0, 10000], [2007.8, 12900], [2008.75, 9000], [2009.2, 6600], [2010.0, 9600], [2013.0, 13500], [2015.0, 18500],
	[2018.0, 25500], [2020.1, 33500], [2020.22, 23500], [2021.99, 47500], [2022.8, 37000], [2024.0, 52000], [2025.2, 66000],
	[2025.28, 57500], [2025.999, STAYED.value],
];
export const GUSTS = [2008.76, 2008.8, 2008.86, 2008.9, 2009.22, 2020.2, 2020.21, 2020.23, 2020.26, 2025.29];
export const GUST = Math.pow(STAYED.value / MISSED.value, 1 / GUSTS.length);
if (GUSTS.length !== BEST_DAYS.value) throw new Error('gusts');
