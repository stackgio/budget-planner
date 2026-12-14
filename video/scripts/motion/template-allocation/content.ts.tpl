import type {AllocationContent} from '../../story/templates/allocation/types';

/**
 * Everything on screen. PLACEHOLDER content — replace every field.
 * Anchors point at words in script.ts SCRIPT (line id + word as spoken).
 * Amounts must add up to `total` (checked at render time); % are computed.
 */
export const CONTENT: AllocationContent = {
	title: ['YOUR VIDEO', 'TITLE $100'],
	titleAccent: ['$100'],
	teaser: '#3 IS THE ONE MOST FORGET',
	total: 100,
	trackerLabel: 'invested',
	hook: {
		split: {line: 'L1', word: '100'},
		count: {line: 'L1', word: 'every'},
		tease: {line: 'L2', word: 'three'},
	},
	items: [
		{ticker: 'FUND A', amount: 40, bullets: ['First short takeaway', 'Second short takeaway'],
			at: {flip: {line: 'L3', word: '40', offset: -0.1}, amount: {line: 'L3', word: '40'}, bullets: [{line: 'L3', word: 'core'}, {line: 'L3', word: 'plan'}]}},
		{ticker: 'FUND B', amount: 30, bullets: ['First short takeaway', 'Second short takeaway'],
			at: {flip: {line: 'L4', word: '30', offset: -0.1}, amount: {line: 'L4', word: '30'}, bullets: [{line: 'L4', word: 'steady'}, {line: 'L4', word: 'income'}]}},
		{ticker: 'FUND C', amount: 20, tease: 'THE ONE MOST FORGET', bullets: ['First short takeaway', 'Second short takeaway'],
			at: {flip: {line: 'L5', offset: -0.1}, amount: {line: 'L5', word: '20'}, bullets: [{line: 'L5', word: '20'}, {line: 'L5', word: 'C'}]}},
		{ticker: 'FUND D', amount: 10, bullets: ['First short takeaway', 'Second short takeaway'],
			at: {flip: {line: 'L6', word: '10', offset: -0.1}, amount: {line: 'L6', word: '10'}, bullets: [{line: 'L6', word: 'D'}, {line: 'L6', word: 'growth'}]}},
	],
	recap: {
		closing: ['Start small.', 'Stay consistent.'],
		closingAt: [{line: 'L7', word: 'small'}, {line: 'L7', word: 'consistent'}],
		disclaimer: 'My plan, not financial advice.',
		example: true, // PLACEHOLDER numbers → "EXAMPLE" tag. Set false for your real plan.
	},
};
