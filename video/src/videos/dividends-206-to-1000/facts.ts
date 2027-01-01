import {fact} from '../../story/lib/meta';

export const FACTS = {
	d2026: fact(206, 'personal', "Creator's brief and voiceover: 2026 dividends received"),
	goal2027: fact(1000, 'personal', "Creator's brief and voiceover: 2027 dividend goal"),
	multiple: fact(1000 / 206, 'computed', 'goal2027 / d2026 = 4.85x, shown as "NEARLY 5X"'),
	sharesFrom: fact(10, 'hypothetical', 'Share counter in the DRIP loop, labelled EXAMPLE'),
	sharesTo: fact(10.24, 'hypothetical', 'Share counter in the DRIP loop, labelled EXAMPLE'),
};

/**
 * The creator's real dividend screenshot. While null, a designed stat card with the same figure is shown.
 * To use it: put the file in public/motion/dividends-206-to-1000/assets/ and set
 *   {src: 'motion/dividends-206-to-1000/assets/x.png', w, h, box: {x, y, w, h}}
 * in the image's own pixels; `box` is the area around the "$206" figure.
 */
export type Shot = {src: string; w: number; h: number; box: {x: number; y: number; w: number; h: number}};
export const SCREENSHOT: Shot | null = null;
