// DMM-015 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {fell: 5, thirty: 6, scary: 8, every: 12, even: 18, six: 25, year: 28, follow: 33};
const expect: Record<keyof typeof W, string> = {fell: 'fell', thirty: 'thirty-seven', scary: 'Scary.', every: 'every', even: 'Even', six: 'six', year: 'year.', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 56,
	drop: ws(W.fell) - 2, // 1-YEAR car plunges
	dropEnd: we(W.thirty) + 2,
	scary: ws(W.scary),
	look20: ws(W.every), // 20-YEAR shaft highlighted
	rise: ws(W.even), // 20-YEAR car climbs
	riseEnd: we(W.year),
	example: we(W.year) + 4, // EXAMPLE $10,000 → $32,071
	exampleEnd: we(W.year) + 4 + 80,
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [3, 7, 8, 13, 17, 22, 28];
export const KEY_WORDS = [W.thirty, W.thirty + 1, W.scary, W.every + 1, W.every + 2, W.even + 2, W.six, W.six + 1, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_scary', T.scary + 10],
	['c_look20', T.look20 + 20],
	['d_rise', Math.round((T.rise + T.riseEnd) / 2)],
	['e_example', T.example + 40],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
