/** Shared geometry (px on the 1080×1920 canvas). Video.tsx then shifts it +47/+40 px so it is centred on screen (x 133–947). */
export const L = 86, R = 900, CX = (L + R) / 2, W = R - L;
export const C = {bg: '#090B0A', white: '#F7F8F5', green: '#45F58A', gray: '#98A19C', line: '#3A433E', deep: '#143524'};
export type Rect = {x: number; y: number; w: number; h: number};

/** $100 strip: ten $10 segments */
export const STRIP = {y: 500, h: 120, gap: 8};
export const PITCH = (W + STRIP.gap) / 10;
export const SEG = PITCH - STRIP.gap;
/** running recap slots */
export const slot = (i: number): Rect => ({x: L + i * 278, y: 1128, w: 258, h: 128});
/** screenshot recap */
export const BAR_MAX = W;
export const recapBar = (i: number) => (i === 0 ? BAR_MAX : BAR_MAX / 3);
export const recapRow = (i: number) => 484 + i * 256;
/** gift insert, alone on screen */
export const GIFT_BOX: Rect = {x: CX - 270, y: 480, w: 540, h: 320};
/** growth chart */
export const X0 = 100, XW = 790;
/** breakdown bar */
export const SPLIT: Rect = {x: L, y: 640, w: W, h: 104};
