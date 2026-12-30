/** Everything readable stays inside x 70–910, y 150–1320: clear of TikTok's right rail and bottom caption. */
export const L = 70;
export const RIGHT = 910;
export const CX = (L + RIGHT) / 2;
export const W = RIGHT - L;
export const FOOTER_Y = 1180;
export const CAPTION_Y = 1230;

export type R = {x: number; y: number; w: number; h: number};
export type Key = 'index' | 'etf' | 'mutual' | 'target';
export const KEYS: Key[] = ['index', 'etf', 'mutual', 'target'];

/** The question: four boxes. */
export const BIN: Record<Key, R> = {
	index: {x: 70, y: 575, w: 412, h: 285},
	etf: {x: 498, y: 575, w: 412, h: 285},
	mutual: {x: 70, y: 876, w: 412, h: 285},
	target: {x: 498, y: 876, w: 412, h: 285},
};
/** The answer: wrapper across, recipe down. */
const COL = [286, 606];
const ROW = [596, 887];
export const HEAD: Record<Key, R> = {
	etf: {x: COL[0], y: 455, w: 304, h: 125},
	mutual: {x: COL[1], y: 455, w: 304, h: 125},
	index: {x: 70, y: ROW[0], w: 200, h: 275},
	target: {x: 70, y: ROW[1], w: 200, h: 275},
};
export const cell = (r: 0 | 1, c: 0 | 1): R => ({x: COL[c], y: ROW[r], w: 304, h: 275});
export const mid = (r: R): [number, number] => [r.x + r.w / 2, r.y + r.h / 2];
/** Where the VOO chip hovers above the four boxes. */
export const HOVER: [number, number] = [CX, 490];
