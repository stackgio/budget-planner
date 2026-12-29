// DMM-019 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {half: 2, overwhelmed: 6, money: 8, alone: 14, fix: 18, everything: 19, year: 21, pick: 22, one: 23, goal: 24, step: 28, comment: 29, follow: 33};
const expect: Record<keyof typeof W, string> = {half: 'half', overwhelmed: 'overwhelmed', money: 'money.', alone: 'alone.', fix: 'fix', everything: 'everything', year: '2027.', pick: 'Pick', one: 'one', goal: 'goal', step: 'step.', comment: 'Comment', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 54,
	stat: 62, // the 53% label settles where the hook was
	alone: ws(W.alone) - 4, // YOU'RE NOT ALONE pill
	fix: ws(W.fix), // "FIX EVERYTHING?" stamp over the knot
	pick: ws(W.pick), // stamp leaves, the knot calms
	pull: ws(W.one), // the green thread pulls free and straightens
	goal: ws(W.goal), // ONE GOAL tag
	step: ws(W.step) - 2, // STEP 1 check on the line
	comment: ws(W.comment),
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [4, 8, 11, 14, 19, 21, 24, 28, 31, 35];
export const KEY_WORDS = [2, 6, 13, 14, 18, 19, 21, 23, 24, 27, 28, W.comment, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_stat', T.stat + 20],
	['c_alone', T.alone + 15],
	['d_fix', T.fix + 15],
	['e_pull', T.pull + 20],
	['f_step', T.step + 15],
	['g_cta', T.cta + 20],
	['h_headline', T.headline + 30],
	['z_last', 449],
];
