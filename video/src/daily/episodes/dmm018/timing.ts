// DMM-018 timing — derived from the narration's word timestamps (voice.words.json).
import voice from './voice.words.json';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const ws = (i: number) => Math.round(WORDS[i].start * FPS) + VO_OFFSET;
export const we = (i: number) => Math.round(WORDS[i].end * FPS) + VO_OFFSET;

const W = {drawer: 1, hold: 3, two: 4, dollars: 8, average: 11, gift: 13, have: 19, use: 21, instead: 23, cash: 25, need: 29, check: 30, drawer2: 32, follow: 35};
const expect: Record<keyof typeof W, string> = {drawer: 'drawer', hold: 'hold', two: 'two', dollars: 'dollars.', average: 'average', gift: 'gift', have: 'have', use: 'Use', instead: 'instead', cash: 'cash', need: 'need.', check: 'Check', drawer2: 'drawer', follow: 'follow'};
for (const k of Object.keys(W) as (keyof typeof W)[]) if (WORDS[W[k]].text !== expect[k]) throw new Error(`word ${k}: expected ${expect[k]} got ${WORDS[W[k]].text}`);

const voEnd = we(WORDS.length - 1);
export const T = {
	hookOut: 52,
	open: ws(W.hold) - 4, // the drawer slides open
	count: ws(W.two), // cards fan out, counter climbs to $244
	countEnd: we(W.dollars),
	average: ws(W.average), // "AVERAGE UNUSED BALANCE" tag
	label: ws(W.gift),
	checkout: ws(W.use) - 6, // checkout row rises in
	instead: ws(W.instead), // gift card slides to the terminal
	cash: ws(W.cash), // the wallet cash gets the KEPT stamp
	paid: ws(W.need), // terminal: PAID
	check: ws(W.check), // drawer pulses
	cta: ws(W.follow) - 4,
	voEnd,
	headline: voEnd + 8,
};

export const PAGE_BREAKS = [3, 8, 12, 15, 20, 25, 29, 33, 37];
export const KEY_WORDS = [1, 4, 5, 6, 7, 8, 12, 13, 14, W.use, W.instead, W.cash, W.need, W.drawer2, W.follow];

export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['a_1s', 30],
	['a_2s', 60],
	['b_counted', T.countEnd + 6],
	['c_average', T.label + 15],
	['d_instead', T.instead + 14],
	['e_paid', T.paid + 14],
	['f_cta', T.cta + 20],
	['g_headline', T.headline + 30],
	['z_last', 449],
];
