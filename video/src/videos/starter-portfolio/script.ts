import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'StarterPortfolio',
	slug: 'starter-portfolio',
	title: '2027 Starter Portfolio',
	mode: 'education',
	looks: ['charcoal + emerald glass (creator-specified)'],
	hookStyle: 'glass card slam + $0 to $100 counter',
	signatureMoves: ['$100 chip sliced into four slots', '500-dot company grid', 'dividend loop', 'circuit chip with growth curve', 'dot globe with the U.S. dimmed', 'bento dashboard'],
	fps: 60,
};

/** As spoken (ElevenLabs Scribe); caption spelling set by clean_alignment.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "If I had to start investing from zero in 2027, here is exactly how I'd split my first $100."},
	{id: 'L2', text: "And you don't need enough money to buy a full share of any of these."},
	{id: 'L3', text: 'First, $40 into VOO.'},
	{id: 'L4', text: 'This instantly gives you a piece of 500 of the biggest companies in America, like Apple,'},
	{id: 'L5', text: 'Microsoft, and Amazon.'},
	{id: 'L6', text: 'Next, $20 into SCHD.'},
	{id: 'L7', text: "This focuses on established companies that pay regular dividends, which I'd automatically reinvest to buy more shares."},
	{id: 'L8', text: 'Then, $20 into VGT.'},
	{id: 'L9', text: 'Since tech drives so much market growth, this gives my portfolio an extra boost in the technology sector.'},
	{id: 'L10', text: 'And the last $20?'},
	{id: 'L11', text: "I'm going global with VXUS."},
	{id: 'L12', text: "This covers thousands of companies outside the U.S., so I'm not betting everything on one country."},
	{id: 'L13', text: 'Thanks to fractional shares on most major brokerages, you can put in these exact dollar amounts without buying a single full share.'},
	{id: 'L14', text: "Save this for your next paycheck and send it to a friend who's finally ready to start investing this year."},
];

export type SceneId = 'hook' | 'voo' | 'schd' | 'vgt' | 'vxus' | 'payoff' | 'cta';
/** transitionFrames are at 60 fps */
export const SCENES: SceneDef<SceneId>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'voo', firstLine: 'L3', transitionFrames: 30},
	{id: 'schd', firstLine: 'L6', transitionFrames: 26},
	{id: 'vgt', firstLine: 'L8', transitionFrames: 22},
	{id: 'vxus', firstLine: 'L10', transitionFrames: 28},
	{id: 'payoff', firstLine: 'L13', transitionFrames: 18},
	{id: 'cta', firstLine: 'L14', transitionFrames: 0},
];

export const TAIL_SEC = 1.4;
