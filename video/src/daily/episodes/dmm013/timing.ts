// DMM-013 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {retirement: 3, one: 6, track: 15, but: 16, behind: 17, fifty: 22, six: 27, take: 31, step: 33, follow: 35};
const expect: Record<keyof typeof W, string> = {retirement: 'retirement?', one: 'one', track: 'track.', but: 'But', behind: 'behind', fifty: 'Fifty', six: 'six', take: 'Take', step: 'step', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 50,
	runA: ws(W.one) - 2, // the ON TRACK runner sprints ahead
	pill: ws(W.one) + 4, // "1 IN 3 FEEL ON TRACK"
	behindLbl: ws(W.track) - 6, // grey runners: "FEEL BEHIND"
	standUp: ws(W.behind), // YOU stands up
	stepsStart: ws(W.fifty) - 2, // first footprint
	stepEvery: 7,
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};
export const STEPS_END = T.stepsStart + 11 * T.stepEvery;

export const PAGE_BREAKS = [4, 9, 16, 22, 31, 38];
export const KEY_WORDS = [W.one, W.one + 2, W.track, W.behind, W.fifty, W.six, W.six + 1, W.step, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_pill', T.pill + 20],
	['c_behind', T.behindLbl + 20],
	['d_stand', T.standUp + 25],
	['e_steps', T.stepsStart + 40],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
