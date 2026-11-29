// DMM-009 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {ten: 1, half: 7, two: 8, twenty: 14, stays: 17, eighty: 21, misses: 24, best: 27, thirtysix: 31, stay: 33, follow: 36};
const expect: Record<keyof typeof W, string> = {ten: 'ten', half: 'half.', two: 'Two', twenty: 'twenty', stays: 'stays', eighty: 'eighty', misses: 'misses', best: 'best', thirtysix: 'thirty-six', stay: 'Stay', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: ws(W.half) - 8, // hook stamp lifts away
	people: ws(W.two), // balloons A and B labelled
	flightStart: ws(W.two) + 8, // 2006 → 2025
	flightEnd: 336,
	stays: ws(W.stays), // A tag "STAYED IN"
	eighty: ws(W.eighty), // A target "$80,619"
	misses: ws(W.misses), // B tag "MISSED 10 BEST DAYS"
	thirtysix: ws(W.thirtysix), // B target "$35,866"
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [7, 15, 22, 28, 32, 38];
export const KEY_WORDS = [W.ten, W.half, W.eighty, W.eighty + 1, W.best, W.thirtysix, W.thirtysix + 1, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_people', T.people + 15],
	['c_2009', T.flightStart + 40],
	['d_eighty', T.eighty + 15],
	['e_thirtysix', T.thirtysix + 15],
	['f_cta', T.cta + 20],
	['g_landed', T.flightEnd + 8],
	['h_headline', T.headline + 40],
	['z_last', 449],
];
