// DMM-012 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {four: 5, out: 9, eighty: 12, swap: 17, takeout: 19, home: 23, twentyfive: 25, eight: 28, nine: 31, swap2: 35, follow: 39};
const expect: Record<keyof typeof W, string> = {four: 'four', out: 'out.', eighty: 'eighty', swap: 'swap', takeout: 'takeout', home: 'home', twentyfive: 'Twenty-five', eight: 'eight.', nine: 'nine', swap2: 'Swap', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 56,
	bagTag: ws(W.four), // "$4,142 A YEAR" tag on the bag
	week: ws(W.eighty), // "≈ $80 A WEEK"
	swap: ws(W.swap) - 4, // bag moves left, becomes "TAKEOUT NIGHT"
	plate: ws(W.home) - 4, // home plate appears on the right
	prices: ws(W.twentyfive), // $25 → $8
	eightAt: ws(W.eight) - 6, // $8 lands under the plate
	saves: ws(W.eight) + 10, // "SAVES $17 A WEEK"
	ringStart: ws(W.nine) - 14, // plate ring fills 52 weeks
	ringEnd: ws(W.nine) - 14 + 130,
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [3, 9, 15, 20, 24, 28, 34, 41];
export const KEY_WORDS = [W.four, W.four + 1, W.eighty, W.swap, W.twentyfive, W.eight, W.nine, W.nine + 1, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_week', T.week + 15],
	['c_swap', T.plate + 20],
	['d_saves', T.saves + 12],
	['e_ring_mid', Math.round((T.ringStart + T.ringEnd) / 2)],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
