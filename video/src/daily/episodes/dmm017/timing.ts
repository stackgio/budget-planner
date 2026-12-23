// DMM-017 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {own: 9, minus: 10, owe: 13, typical: 15, thousand: 23, grow: 24, shrink: 28, check: 32, follow: 36};
const expect: Record<keyof typeof W, string> = {own: 'own', minus: 'minus', owe: 'owe.', typical: 'typical', thousand: 'thousand.', grow: 'Grow', shrink: 'Shrink', check: 'Check', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 52,
	own: ws(W.own),
	formula: ws(W.minus),
	owe: ws(W.owe),
	median: ws(W.typical), // the typical family's number counts up
	medianEnd: we(W.thousand),
	grow: ws(W.grow), // a block drops on OWN
	shrink: ws(W.shrink), // a weight lifts off OWE
	check: ws(W.check),
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [4, 9, 13, 18, 23, 27, 31, 38];
export const KEY_WORDS = [1, 4, 5, 9, 10, 13, 15, 20, 21, 22, 23, W.grow, W.grow + 3, W.shrink, W.shrink + 3, W.check + 2, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_formula', T.owe + 10],
	['c_median', T.medianEnd + 5],
	['d_grow', T.grow + 18],
	['e_shrink', T.shrink + 20],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
