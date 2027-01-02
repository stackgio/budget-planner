import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'Invest100In2027',
	slug: 'invest-100-2027',
	title: 'How to Invest $100 in 2027',
	mode: 'education',
	looks: ['charcoal radial grid + emerald glass (creator-specified)'],
	hookStyle: 'glass card slam + $0→$100 counter',
	signatureMoves: ['$100 note sliced into 40/20/20/20 glass slots', 'slot flips open into the VOO card', '500 dots = 500 companies', 'wireframe globe with the U.S. dimmed', 'slices rejoin into the $100 note'],
};

/** As spoken (ElevenLabs Scribe); "$" spelling set by clean_alignment.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "How to invest your first $100 in 2027, even if you don't have enough for a single full share."},
	{id: 'L2', text: '$40 into VOO gives you a piece of 500 major US companies like Apple, Microsoft, and Amazon.'},
	{id: 'L3', text: '$20 into SCHD targets dividend payers, set to auto-reinvest so payouts buy extra shares.'},
	{id: 'L4', text: '$20 into VGT adds extra tech firepower.'},
	{id: 'L5', text: 'And the last $20 into VXUS takes you global across thousands of companies outside the US.'},
	{id: 'L6', text: 'Worried one share of VOO costs hundreds?'},
	{id: 'L7', text: 'Fractional shares let your brokerage buy slices for exact dollar amounts.'},
	{id: 'L8', text: "Save this for your next paycheck and send it to the friend who promised they'd start investing in 2027."},
	{id: 'L9', text: 'Not financial advice.'},
];

export const SCENES: SceneDef<'hook' | 'voo' | 'schd' | 'vgt' | 'vxus' | 'fractional' | 'outro'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'voo', firstLine: 'L2', transitionFrames: 12},
	{id: 'schd', firstLine: 'L3', transitionFrames: 12},
	{id: 'vgt', firstLine: 'L4', transitionFrames: 12},
	{id: 'vxus', firstLine: 'L5', transitionFrames: 12},
	{id: 'fractional', firstLine: 'L6', transitionFrames: 12},
	{id: 'outro', firstLine: 'L8', transitionFrames: 12},
];

export const TAIL_SEC = 0.85;
