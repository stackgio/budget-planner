// DMM-011 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';
import {YEARS} from './facts';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {free: 4, skipping: 7, two: 8, fifty: 11, one: 13, six: 15, company: 25, fifteen: 27, year: 30, other: 32, nothing: 34, gets: 36, check: 38, follow: 42};
const expect: Record<keyof typeof W, string> = {free: 'free', skipping: 'skipping.', two: 'Two', fifty: 'fifty', one: 'One', six: 'six', company: 'company', fifteen: 'fifteen', year: 'year.', other: 'other', nothing: 'nothing', gets: 'gets', check: 'Check', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
const yearsStart = ws(W.check);
const PER_YEAR = 12;
export const T = {
	hookOut: ws(W.skipping) - 4,
	people: ws(W.two), // coworkers labelled; salary tags
	salary: ws(W.fifty),
	aSaves: ws(W.six), // A's $3,000 block drops
	company: ws(W.company) - 6, // the company label lights over A
	aMatch: ws(W.fifteen) - 4, // gold $1,500 block lands on A's stack
	b: ws(W.other), // B labelled
	bNothing: ws(W.nothing), // B's empty outline
	bLost: ws(W.gets), // B's gold block (UNCLAIMED) fades away
	yearsStart, // years 2..10: gold blocks keep stacking for A
	perYear: PER_YEAR,
	yearsEnd: yearsStart + (YEARS.value - 1) * PER_YEAR,
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [3, 7, 12, 16, 22, 26, 30, 34, 37, 44];
export const KEY_WORDS = [W.free, W.free + 1, W.fifty, W.six, W.six + 1, W.fifteen, W.fifteen + 1, W.nothing, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_salary', T.salary + 15],
	['c_amatch', T.aMatch + 15],
	['d_bnothing', T.bLost + 12],
	['e_years', T.yearsStart + 50],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
