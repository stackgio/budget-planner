import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'Dividends206',
	slug: 'dividends-206-to-1000',
	title: '$206 in Dividends to $1,000',
	mode: 'dividend',
	looks: ['charcoal + emerald (creator-specified)'],
	hookStyle: 'surprising-number: $206 to $1,000 banner over evidence card',
	signatureMoves: ['evidence card flies upper-left', 'DRIP flywheel with pulses', '"2027" drops to become the bar label', '$206 blocks stack inside the $1,000 bar'],
};

/** As spoken (ElevenLabs Scribe word timestamps). */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'In 2026, my investments paid me 206 dollars in dividends.'},
	{id: 'L2', text: "I know that might not sound like a lot to some people, but that's 206 dollars I didn't have to work extra hours for."},
	{id: 'L3', text: "Even better, I've been reinvesting every penny back into more shares, which means those dividends are already working to earn more dividends."},
	{id: 'L4', text: "For 2027, I'm setting a big goal, 1,000 dollars in dividends."},
	{id: 'L5', text: "That's nearly five times what I made this year."},
	{id: 'L6', text: "Everybody starts somewhere, and I'm just proud of the momentum."},
	{id: 'L7', text: "How much did you make in dividends in 2026, and what's your target for 2027?"},
	{id: 'L8', text: 'Follow along to see if I hit the 1,000 dollar mark.'},
];

export const SCENES: SceneDef<'hook' | 'reframe' | 'drip' | 'goal' | 'momentum' | 'cta'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'reframe', firstLine: 'L2', transitionFrames: 14},
	{id: 'drip', firstLine: 'L3', transitionFrames: 14},
	{id: 'goal', firstLine: 'L4', transitionFrames: 14},
	{id: 'momentum', firstLine: 'L6', transitionFrames: 14},
	{id: 'cta', firstLine: 'L7', transitionFrames: 14},
];
export const TAIL_SEC = 0.9;
