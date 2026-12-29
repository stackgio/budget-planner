import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const FPS = 60;

export const META: VideoMeta = {
	compositionId: 'FourEtfs2027',
	slug: 'four-etfs-2027',
	title: 'Only 4 ETFs You Need for 2027',
	mode: 'education',
	looks: ['charcoal + emerald (creator-specified)'],
	hookStyle: 'bold-claim header + tickers slashed out',
	signatureMoves: ['500 dots fill the U.S. map', '324 squares collapse into one click', 'real globe turns to each region', 'VOO/VGT Venn with shared stocks'],
	fps: FPS,
};

/** As spoken (ElevenLabs Scribe word timestamps); "US" is written "U.S." for the captions. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Stop guessing which stocks to buy in 2027.'},
	{id: 'L2', text: "If I had to build a portfolio from zero, I'd only look at these four ETFs."},
	{id: 'L3', text: 'First, VOO.'},
	{id: 'L4', text: 'One share buys you a piece of the 500 biggest U.S. companies, including Nvidia, Apple, and Microsoft.'},
	{id: 'L5', text: 'If the American economy wins, you win.'},
	{id: 'L6', text: 'Second, VGT.'},
	{id: 'L7', text: 'Think tech is taking over?'},
	{id: 'L8', text: 'This packs over 300 tech giants into a single click, giving you heavy exposure to AI,'},
	{id: 'L9', text: 'software, and semiconductors.'},
	{id: 'L10', text: 'Third, VXUS.'},
	{id: 'L11', text: "Because the U.S. isn't the only market that makes money."},
	{id: 'L12', text: 'This owns over 8,500 companies outside America, covering Europe, Asia, and emerging markets.'},
	{id: 'L13', text: 'Fourth, SCHD.'},
	{id: 'L14', text: 'Want to get paid while you sleep?'},
	{id: 'L15', text: 'This holds around 100 cash-flowing U.S. companies with a massive track record of paying dividends.'},
	{id: 'L16', text: "Just don't make this mistake."},
	{id: 'L17', text: "A few of these own the exact same stocks, so you don't need all four."},
	{id: 'L18', text: 'Pick the ones that fit your goal.'},
	{id: 'L19', text: 'Which one are you locking in first?'},
	{id: 'L20', text: 'Drop it in the comments, save this for 2027, and follow as I build my portfolio out in the open.'},
];

/** transitionFrames are at 60 fps. */
export const SCENES: SceneDef<'hook' | 'voo' | 'vgt' | 'vxus' | 'schd' | 'overlap' | 'cta'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'voo', firstLine: 'L3', transitionFrames: 10},
	{id: 'vgt', firstLine: 'L6', transitionFrames: 24},
	{id: 'vxus', firstLine: 'L10', transitionFrames: 30},
	{id: 'schd', firstLine: 'L13', transitionFrames: 20},
	{id: 'overlap', firstLine: 'L16', transitionFrames: 14},
	{id: 'cta', firstLine: 'L19', transitionFrames: 24},
];

export const TAIL_SEC = 1.5;
