// DMM-020 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// The 52-week money challenge: save $1 in week 1, $2 in week 2 … $52 in week 52 (widely published; e.g.
// firstcard.app, getdisciplined.app, thesurvivalmom.com). The "reverse" variant saves $52 first, then $51 … $1.
// All values below are EXAMPLE arithmetic: simple sums, no interest, no returns.
const sum = (a: number, b: number) => ((a + b) * (b - a + 1)) / 2;
export const WEEKS = 52;
export const TOTAL = fact(sum(1, 52), 'computed', 'EXAMPLE: 1 + 2 + … + 52 = $1,378 (both versions)');
export const HALF_A = fact(sum(1, 26), 'computed', 'EXAMPLE: classic after 26 weeks = 1 + … + 26 = $351');
export const HALF_B = fact(sum(27, 52), 'computed', 'EXAMPLE: reverse after 26 weeks = 52 + … + 27 = $1,027');
export const amountA = (week: number) => week; // classic: week n saves $n
export const amountB = (week: number) => WEEKS + 1 - week; // reverse: week n saves $(53 - n)
export const savedA = (weeks: number) => sum(1, weeks);
export const savedB = (weeks: number) => (weeks <= 0 ? 0 : sum(WEEKS + 1 - weeks, WEEKS));

// Narration: "thirteen hundred seventy-eight", "three hundred fifty-one", "over a thousand".
if (TOTAL.value !== 1378) throw new Error('1378');
if (HALF_A.value !== 351) throw new Error('351');
if (!(HALF_B.value > 1000) || HALF_A.value + HALF_B.value !== TOTAL.value) throw new Error('over a thousand');
if (savedB(26) !== HALF_B.value || savedA(52) !== TOTAL.value || savedB(52) !== TOTAL.value) throw new Error('sums');
