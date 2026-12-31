import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';

export const META: VideoMeta = {
	compositionId: 'Recap2026',
	slug: 'recap-2026',
	title: '2026 Recap',
	mode: 'personal-journey',
	looks: ['obsidian + emerald (creator-specified)'],
	hookStyle: 'title slam + rewind',
	signatureMoves: ['locked bento board that unlocks', 'liquid-fill gauge', 'spreadsheet splits open to the ocean', 'passport stamp', 'before/after slider', 'timeline rail into 2027'],
};

/** Exactly as spoken in the takes. L2 is NOT in the audio (take 42 missing): see build_voice.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Before 2026 ends, I want to take a moment to look back at everything I accomplished this year.'},
	{id: 'L2', text: 'First, I finally started creating content.'},
	{id: 'L3', text: 'I invested $10,000.'},
	{id: 'L4', text: 'I opened a Roth IRA and started investing in it.'},
	{id: 'L5', text: 'I became more responsible with my money and built my emergency fund.'},
	{id: 'L6', text: 'I also started receiving dividends from my investment.'},
	{id: 'L7', text: "It's not a lot of money yet, but hey, we're getting there."},
	{id: 'L8', text: 'I went on my first cruise and visited a new country.'},
	{id: 'L9', text: 'Now, I know this might not seem like a huge accomplishment to some people,'},
	{id: 'L10', text: "But when I look at where I was last year compared to where I'm at today,"},
	{id: 'L11', text: "I'm honestly proud of myself."},
	{id: 'L12', text: 'I tried new things, stepped outside my comfort zone, and learned a lot about myself.'},
	{id: 'L13', text: "And everything I learned this year, I'm taking everything with me into 2027, so I can do even better."},
	{id: 'L14', text: "Now, I know some of you guys did some pretty cool things this year that's probably even bigger than mine,"},
	{id: 'L15', text: 'so let me know in the comment section.'},
	{id: 'L16', text: 'And comment one thing that you guys accomplished this year that you guys are very proud of.'},
	{id: 'L17', text: 'And see you guys next year for an even better year.'},
];
export const TAIL_SEC = 0.55;
