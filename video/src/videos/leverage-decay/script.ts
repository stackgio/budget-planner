import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'LeverageDecay',
	slug: 'leverage-decay',
	title: 'Why a 3x ETF Can Lose When the Market Barely Moves',
	mode: 'education',
	looks: ['editorial', 'cinematic', 'editorial', 'cinematic', 'editorial'],
	hookStyle: 'surprising number (two numbers side by side on frame 0)',
	signatureMoves: [
		'split-screen scoreboard: MARKET vs 3x FUND columns through the day-by-day walkthrough',
		'the naive "3 x 2.5% = 7.5%" equation gets crossed out by a RESETS DAILY stamp',
		'zig-zag graph where the fund line visibly bleeds away from the market line',
		'issuer quote card with DAILY highlighted, then a two-beat kinetic payoff',
		'Marcus as a skeptical reactor (absent from the data scenes)',
	],
};

/** Spoken words (ElevenLabs Stack voice, eleven_v3), transcribed with Scribe word timestamps. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'The market fell 2.5%.'},
	{id: 'L2', text: 'This fund fell 20.'},
	{id: 'L3', text: 'Same stocks, same month.'},
	{id: 'L4', text: "It's a three times leveraged ETF, like TQQQ, so you'd expect three times the loss, about 7.5%."},
	{id: 'L5', text: 'But these funds reset every single day.'},
	{id: 'L6', text: 'Watch.'},
	{id: 'L7', text: '10,000 dollars.'},
	{id: 'L8', text: 'The market goes up 5%.'},
	{id: 'L9', text: 'Your fund goes up 15.'},
	{id: 'L10', text: 'Next day, the market drops 5.'},
	{id: 'L11', text: 'Your fund drops 15.'},
	{id: 'L12', text: "The market's down a quarter of a percent."},
	{id: 'L13', text: "You're already down over 2."},
	{id: 'L14', text: 'Now, repeat that up and down for a month.'},
	{id: 'L15', text: 'The market ends at 9,753 dollars.'},
	{id: 'L16', text: 'Your fund, 7,965.'},
	{id: 'L17', text: "Even the fund's own page says it targets three times the daily move, not the monthly one."},
	{id: 'L18', text: 'Nobody took your money.'},
	{id: 'L19', text: 'The math did.'},
	{id: 'L20', text: 'Send this to the friend who just bought TQQQ.'},
];

export const SCENES: SceneDef<'hook' | 'expect' | 'walk' | 'month' | 'end'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'expect', firstLine: 'L4', transitionFrames: 14}, // slide: new idea
	{id: 'walk', firstLine: 'L6', transitionFrames: 20}, // green sweep left: "watch", the lesson starts
	{id: 'month', firstLine: 'L14', transitionFrames: 18}, // iris from the fund number: zoom out to a month
	{id: 'end', firstLine: 'L17', transitionFrames: 18}, // sweep up: verdict
];

export const TAIL_SEC = 1.4;
