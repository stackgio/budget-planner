import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'FractionalShares20',
	slug: 'fractional-shares-20',
	title: 'Start Investing With $20',
	mode: 'education',
	looks: ['noir'],
	hookStyle: 'question',
	signatureMoves: [
		'all-noir matte black + #00E676 emerald, no Marcus (faceless brief)',
		'one share = 10×10 grid; the 1% cell lifts out and carries into the companies scene',
		'takeout bag morphs into an auto-invest coin',
		'$1,000 target from the hook returns as a box filled by 52 $20 bricks',
		'standard bottom-band captions, centred layout, 60 fps',
	],
	fps: 60,
};

/** Spoken words (ElevenLabs Scribe transcript). Only change: "SNPY" (mis-transcription) → "SPY". */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Do you need a thousand dollars to start investing?'},
	{id: 'L2', text: 'No.'},
	{id: 'L3', text: 'You can literally start with 1 dollar.'},
	{id: 'L4', text: "Let's say an S&P 500 index fund costs 500 dollars a share, like VOO or SPY,"},
	{id: 'L5', text: 'but you only have 5.'},
	{id: 'L6', text: 'Thanks to fractional shares, you can buy 1% of that share, which means you still own a piece of the exact same companies,'},
	{id: 'L7', text: 'like Apple, Microsoft, and NVIDIA, and you still earn the exact same percentage return.'},
	{id: 'L8', text: 'Now, imagine taking 20 dollars, basically the cost of one takeout order, and auto-investing it every single week.'},
	{id: 'L9', text: "In just one year, you've put in 1,040 dollars before any gains or losses."},
	{id: 'L10', text: 'That thousand dollars you thought you needed just to get in the game?'},
	{id: 'L11', text: 'You just built it, 20 dollars at a time.'},
	{id: 'L12', text: 'Just open a brokerage account that offers fractional shares, set up a recurring weekly transfer, and pick a broad index fund to get started.'},
	{id: 'L13', text: 'Save this so you actually set up that first 20 dollar transfer this week, and follow for more simple investing breakdowns.'},
];

type Id = 'hook' | 'share' | 'companies' | 'swap' | 'payoff' | 'built' | 'steps' | 'cta';
/** transitionFrames are at 60 fps. */
export const SCENES: SceneDef<Id>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'share', firstLine: 'L4', transitionFrames: 30},
	{id: 'companies', firstLine: 'L7', transitionFrames: 10},
	{id: 'swap', firstLine: 'L8', transitionFrames: 28},
	{id: 'payoff', firstLine: 'L9', transitionFrames: 30},
	{id: 'built', firstLine: 'L10', transitionFrames: 24},
	{id: 'steps', firstLine: 'L12', transitionFrames: 36},
	{id: 'cta', firstLine: 'L13', transitionFrames: 26},
];

export const TAIL_SEC = 1.2;
