// DMM-016 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {every: 8, paid: 15, off: 16, dont: 17, pay: 19, two: 22, nineteen: 28, follow: 34};
const expect: Record<keyof typeof W, string> = {every: 'Every', paid: 'paid', off: 'off', dont: "don't", pay: 'Pay', two: 'Two', nineteen: 'nineteen', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 56,
	months: ws(W.every), // month counter to LENDER
	paidOff: ws(W.off), // loan bar hits 100%, PAID OFF stamp
	dontStop: ws(W.dont),
	flip: ws(W.pay), // lever flips the track switch to YOU
	tripSlow: 30, // frames per trip to the lender
	youStart: ws(W.two), // 24 trips into the YOU vault
	tripFast: 5,
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};
export const YOU_END = T.youStart + 23 * T.tripFast + T.tripFast;

export const PAGE_BREAKS = [4, 7, 10, 18, 21, 26, 29, 36];
export const KEY_WORDS = [W.every - 2, W.every - 1, W.every, W.paid, W.off, W.pay, W.pay + 1, W.two, W.two + 1, W.nineteen, W.nineteen + 1, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_months', T.months + 20],
	['c_paidoff', T.paidOff + 12],
	['d_flip', T.flip + 14],
	['e_vault', Math.round((T.youStart + YOU_END) / 2)],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
