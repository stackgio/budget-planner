// DMM-010 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';
import {MONTHS} from './facts';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {six: 5, off: 9, two: 10, thousand: 14, oneA: 19, done: 26, oneB: 27, minimum: 30, eighteen: 34, pay: 36, follow: 40};
const expect: Record<keyof typeof W, string> = {six: 'six', off: 'off.', two: 'Two', thousand: 'thousand', oneA: 'One', done: 'done.', oneB: 'One', minimum: 'minimum', eighteen: 'eighteen', pay: 'Pay', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
const runStart = ws(W.minimum);
const PER_MONTH = 2.5; // frames per month for B's 71 months
export const T = {
	hookOut: ws(W.off) - 14,
	people: ws(W.two), // calendar appears (DEC 2026, the purchase)
	spent: ws(W.thousand), // both tags show $1,000 on the card
	a: ws(W.oneA), // A label pulses
	aPaid: ws(W.done) - 4, // JAN 2027: A stamped PAID
	b: ws(W.oneB), // B label pulses
	runStart, // B's minimum payments start (month 2 onward)
	perMonth: PER_MONTH,
	runEnd: Math.round(runStart + (MONTHS.value - 1) * PER_MONTH), // NOV 2032: B paid off
	eighteen: ws(W.eighteen), // "almost eighteen hundred" target
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [4, 9, 15, 18, 26, 30, 35, 42];
export const KEY_WORDS = [W.six, W.six + 1, W.thousand, W.minimum, W.eighteen, W.eighteen + 1, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_spent', T.spent + 15],
	['c_apaid', T.aPaid + 12],
	['d_run_mid', Math.round((T.runStart + T.runEnd) / 2)],
	['e_cta', T.cta + 20],
	['f_paidoff', T.runEnd + 10],
	['g_headline', T.headline + 40],
	['z_last', 449],
];
