import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'RyldChristmasDividend',
	slug: 'ryld-christmas-dividend',
	title: 'Robinhood Just Paid Me on Christmas',
	mode: 'dividend',
	looks: ['matte black + emerald snow (creator-specified)'],
	hookStyle: 'bold claim + gift box splitting open into the real notification',
	signatureMoves: ['gift box bursts into notification', 'spotlight walks down the real dividend screen', 'sandwich gets the red X', '107→108 slot counter', 'snowball rolls and grows', 'gift box closes for the outro'],
};

/** As spoken (ElevenLabs Scribe); caption spelling set by clean_alignment.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "I just received the best Christmas gift this morning, and it didn't come from Santa."},
	{id: 'L2', text: 'It came from my portfolio.'},
	{id: 'L3', text: 'I received $15.27 from an ETF called RYLD.'},
	{id: 'L4', text: 'RYLD is an income ETF that pays its investors every month.'},
	{id: 'L5', text: "I own 107 shares, and this month, it's paying me about 14 cents for each share."},
	{id: 'L6', text: "I know what some of y'all are thinking, Bro, that's barely enough to buy lunch."},
	{id: 'L7', text: "And you're right, but a chicken sandwich has never paid me back."},
	{id: 'L8', text: 'So, being the investing addict that I am, I reinvested that $15 and bought another share.'},
	{id: 'L9', text: "Now I'm at 108 shares, and that new share is already working to pay me next month."},
	{id: 'L10', text: "That's how you build real monthly income without pulling another dollar out of your paycheck."},
	{id: 'L11', text: 'Not financial advice.'},
	{id: 'L12', text: 'Always do your own research.'},
	{id: 'L13', text: "Merry Christmas, y'all."},
	{id: 'L14', text: "What's the best gift you received this morning?"},
];

export const SCENES: SceneDef<'hook' | 'proof' | 'lunch' | 'snowball' | 'outro'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'proof', firstLine: 'L3', transitionFrames: 12},
	{id: 'lunch', firstLine: 'L6', transitionFrames: 12},
	{id: 'snowball', firstLine: 'L8', transitionFrames: 14},
	{id: 'outro', firstLine: 'L11', transitionFrames: 12},
];

export const TAIL_SEC = 2.0;
