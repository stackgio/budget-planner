import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'FundTypesRemix',
	slug: 'swg-002-fund-types-remix',
	title: 'VOO Is Two of Them',
	mode: 'education',
	looks: ['charcoal grid (creator-specified)'],
	hookStyle: 'cold open on the answer; the question is the loop',
	signatureMoves: ['VOO chip splits into two boxes', 'boxes morph into a wrapper × recipe grid and back', 'last frame asks what frame 0 answers'],
};

/** Order as re-cut by recut_voice.py from the approved trial-002 take. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Trick question.'},
	{id: 'L2', text: 'VOO is two of them.'},
	{id: 'L3', text: 'ETF is the wrapper.'},
	{id: 'L4', text: 'It trades on the stock exchange all day.'},
	{id: 'L5', text: 'Index fund is the recipe.'},
	{id: 'L6', text: 'It just copies a list, like the S&P 500.'},
	{id: 'L7', text: 'So VOO is an index fund in an ETF wrapper.'},
	{id: 'L8', text: 'Same recipe in a mutual fund wrapper?'},
	{id: 'L9', text: 'Priced once a day.'},
	{id: 'L10', text: 'And a target-date fund?'},
	{id: 'L11', text: "It's a fund made of other funds, shifting toward bonds as your year gets closer."},
	{id: 'L12', text: "Ask: what's the wrapper, and what's the recipe?"},
	{id: 'L13', text: 'Index fund. ETF. Mutual fund. Target-date fund.'},
	{id: 'L14', text: 'Which one is VOO?'},
];

/** One continuous board: the boxes themselves carry every transition. */
export const SCENES: SceneDef<'board'>[] = [{id: 'board', firstLine: 'L1'}];

/** No tail: the video cuts straight from the question back to frame 0. */
export const TAIL_SEC = 0;
