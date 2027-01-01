// DMM-020 timing — derived from the narration's word timestamps (voice.words.json). v2: natural length.
import voice from './voice.words.json';
import {v2Frames} from '../../components/V2';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;
export const FRAMES = v2Frames(WORDS, VO_OFFSET);

const W = {backwards: 6, two: 7, people: 8, thirteen: 12, dollars: 15, one: 16, climbs: 22, other: 24, fiftyTwo: 27, down: 30, halfway: 33, three: 37, dollars2: 40, other2: 42, thousand: 45, same: 46, hard: 51, first: 54, motivated: 58, save: 59, follow: 64};
const expect: Record<keyof typeof W, string> = {backwards: 'backwards.', two: 'Two', people: 'people', thirteen: 'thirteen', dollars: 'dollars.', one: 'One', climbs: 'climbs.', other: 'other', fiftyTwo: 'fifty-two,', down: 'down.', halfway: 'halfway', three: 'three', dollars2: 'dollars.', other2: 'other?', thousand: 'thousand.', same: 'Same', hard: 'hard', first: 'first,', motivated: 'motivated.', save: 'Save', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

export const T = {
	hookOut: we(W.backwards) - 6,
	labelA: ws(W.two),
	labelB: ws(W.people),
	total: ws(W.thirteen), // BOTH SAVE $1,378
	startA: ws(W.one), // A's $1 step, then a sweep up the stairs
	sweepA: ws(W.one + 3),
	startB: ws(W.other), // B's $52 step, then a sweep down
	sweepB: ws(W.fiftyTwo + 1),
	halfway: ws(W.halfway), // the fill runs weeks 1 → 26
	fill1End: ws(W.three) + 6,
	a351: ws(W.three),
	b1027: ws(W.thousand - 2),
	same: ws(W.same), // the fill runs weeks 27 → 52, both reach $1,378
	fill2End: ws(W.hard) + 2,
	hard: ws(W.hard), // HARD WEEKS brackets
	motivated: ws(W.motivated),
	headline: ws(W.hard), // the "aha" payoff frame lands on "the hard weeks come first", before the CTA
	cta: ws(W.save) - 2,
	end: FRAMES,
};

// [first word, last word, display] — numbers and "52-week" never split
export const MERGE: [number, number, string][] = [
	[1, 2, '52-WEEK'],
	[12, 15, '$1,378.'],
	[19, 20, '$1,'],
	[27, 27, '$52,'],
	[37, 40, '$351.'],
	[44, 45, '$1,000.'],
];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_total', T.total + 30],
	['c_sweepA', T.sweepA + 20],
	['d_sweepB', T.sweepB + 20],
	['e_halfway', T.b1027 + 15],
	['f_hard', T.hard + 25],
	['g_payoff', 520],
	['z_last', FRAMES - 1],
];
