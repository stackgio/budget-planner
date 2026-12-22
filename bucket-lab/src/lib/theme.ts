// Stack With Gio's cream / ink / green, shared with the "editorial" look in video/src/story/theme.ts.
export const C = {
	bg: '#F5F0E6',
	bench: '#E6DDC9',
	paper: '#FFFDF8',
	ink: '#121316',
	body: '#2B2F36',
	muted: '#6F6858',
	line: '#D9CFBA',
	accent: '#1E9E57',
	danger: '#D9472F',
	gold: '#E2A72E',
	shadow: 'rgba(60,45,20,0.20)',
};
export const FONT = "'Inter', system-ui, sans-serif";
export const W = 1080;
export const H = 1920;
export const FPS = 30;

/**
 * Vertical bands. Everything that matters stays inside `safe`: below the platform's top bar,
 * above the caption/username block, and clear of the right-hand like/share rail lower down.
 */
export const safe = {top: 170, bottom: 1500, left: 60, right: 1020};
export const zone = {
	title: 176,
	shelf: {left: 60, width: 960, bucketTop: 296, floor: 566},
	callout: 690,
	stage: {left: 140, top: 760, width: 800, height: 490},
	captions: {top: 1260, height: 170},
	disclaimer: 1436,
};

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Weighted blend in linear light, so mixed liquids don't go murkier than they should. */
export const blend = (parts: {color: string; weight: number}[]): string => {
	const total = parts.reduce((s, p) => s + p.weight, 0) || 1;
	const out = [0, 1, 2].map((ch) => {
		const lin = parts.reduce((s, p) => s + Math.pow(rgb(p.color)[ch] / 255, 2.2) * p.weight, 0) / total;
		return Math.round(Math.pow(lin, 1 / 2.2) * 255);
	});
	return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
};
