// DMM-014 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {four: 3, ten: 9, on: 12, one: 18, four2: 21, four3: 23, five: 29, follow: 36};
const expect: Record<keyof typeof W, string> = {four: 'four', ten: 'ten', on: 'On', one: 'one', four2: 'four', four3: 'Four', five: 'five', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 56,
	avgLight: ws(W.four), // 4 pennies light in AVERAGE
	youLight: ws(W.ten), // 10 pennies light in YOU
	pay: ws(W.on), // EXAMPLE pay pill
	avgVal: ws(W.one), // $160 / MONTH
	youVal: ws(W.four2), // $400 / MONTH
	stacks: ws(W.four3), // 12 monthly stacks begin
	stackEvery: 6,
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};
export const STACKS_END = T.stacks + 11 * T.stackEvery;

export const PAGE_BREAKS = [4, 7, 11, 17, 22, 27, 32];
export const KEY_WORDS = [W.four, W.four + 1, W.ten, W.ten + 1, W.one, W.one + 1, W.four2, W.four2 + 1, W.five, W.five + 1, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_you', T.youLight + 25],
	['c_values', T.youVal + 15],
	['d_stacks', T.stacks + 35],
	['e_done', STACKS_END + 10],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
