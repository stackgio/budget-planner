import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'EtfBeatSp500',
	slug: 'etf-beat-sp500',
	title: '3 ETFs That Beat the S&P 500',
	mode: 'historical-graph',
	looks: ['obsidian', 'obsidian', 'obsidian', 'obsidian', 'obsidian'],
	hookStyle: 'bold-claim-strikethrough',
	signatureMoves: [
		'frame-0 struck-through "BUY THE S&P 500" over a mystery-ticker race chart (??? lines)',
		'one persistent ETF card that re-skins #1 → #2 → #3 with a VOO-vs-ETF bar race',
		'fee bars + core/satellite donut on obsidian; no Marcus (pure data, creator brief)',
	],
};

/** Spoken words, from public/voice/etf-beat-sp500/script-lines.json (ElevenLabs Scribe). */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Everyone tells you nothing beats the S&P 500 over time.'},
	{id: 'L2', text: "Over the last five years, these three ETFs didn't just beat it, they nearly doubled its annual return."},
	{id: 'L3', text: 'While 10 grand in the S&P 500 grew to about 16,100, here is what these three did instead.'},
	{id: 'L4', text: 'Number one is SMH, the VanEck Semiconductor ETF.'},
	{id: 'L5', text: 'It holds 25 major chip makers like NVIDIA, Taiwan Semiconductor, and Broadcom, averaging over 23% a year and turning 10 grand into 28,600.'},
	{id: 'L6', text: 'Number two is PPA, the Invesco Aerospace and Defense ETF.'},
	{id: 'L7', text: 'It tracks defense contractors and aircraft makers like Lockheed Martin, RTX, and Boeing, averaging nearly 19% a year and turning 10 grand into 23,600.'},
	{id: 'L8', text: 'Number three is HACK, the Amplify Cybersecurity ETF.'},
	{id: 'L9', text: 'It covers top security companies like CrowdStrike, Palo Alto Networks, and Fortinet, returning almost 18% a year and growing 10 grand to 22,700.'},
	{id: 'L10', text: 'The catch?'},
	{id: 'L11', text: 'All three are sector ETFs, so they charge higher fees than VOO and drop harder during market pullbacks.'},
	{id: 'L12', text: "That's why most long-term investors keep a broad S&P 500 fund as their core and use sector ETFs in smaller slices."},
	{id: 'L13', text: 'This is for educational purposes only, not financial advice.'},
];

export const SCENES: SceneDef<'hook' | 'smh' | 'ppa' | 'hack' | 'catch'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'smh', firstLine: 'L4', transitionFrames: 18},
	{id: 'ppa', firstLine: 'L6', transitionFrames: 16},
	{id: 'hack', firstLine: 'L8', transitionFrames: 12},
	{id: 'catch', firstLine: 'L10', transitionFrames: 18},
];

/** Seconds held after the last word (audio runs ~0.25 s past it anyway). */
export const TAIL_SEC = 0.6;
