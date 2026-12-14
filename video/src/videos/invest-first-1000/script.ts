import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'InvestFirst1000',
	slug: 'invest-first-1000',
	title: 'How to Invest Your First $1,000',
	mode: 'education',
	looks: ['emerald-dark'],
	hookStyle: 'bold-claim + curiosity tease (#4 is the one beginners skip)',
	signatureMoves: [
		'$1,000 hero number cracks into 4 allocation slots by 2.4s',
		'each ETF stays a "?" until the voice names it; cards glide in/out on 0.5s crossfades',
		'locked amber #4 slot pays off the tease, then flips to VXUS',
		'tracker slots expand into the 2x2 recap grid (continuity)',
	],
	fps: 60,
};

/** Exactly as spoken (ElevenLabs Scribe transcript of the creator's voiceover). */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "If I had to restart investing with 1,000 dollars, here's where every dollar goes."},
	{id: 'L2', text: 'Number four is the one a lot of beginners skip.'},
	{id: 'L3', text: '400 dollars goes into VOO, 500 big US companies in one fund, giving me a solid US foundation right out of the gate.'},
	{id: 'L4', text: '200 dollars goes into SCHD.'},
	{id: 'L5', text: "It pays cash every three months, so I'd use that cash to buy more."},
	{id: 'L6', text: "I want more tech, but I don't want to guess which company wins."},
	{id: 'L7', text: 'So 200 goes into VGT, chip makers and software all in one fund.'},
	{id: 'L8', text: "But here's the one people skip."},
	{id: 'L9', text: "The last 200 goes into VXUS, thousands of companies outside the US, so I'm not betting everything on one country."},
	{id: 'L10', text: "Now, 1,000 dollars isn't going to make me rich overnight, but giving your money a real head start and investing consistently over the long term can make a difference."},
];

/** 0.5s crossfades: the tracker row is framed identically in every scene, so only the cards move — the old card glides out left while the next glides in from the right. */
export const SCENES: SceneDef<'hook' | 'voo' | 'schd' | 'vgt' | 'vxus' | 'recap'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'voo', firstLine: 'L3', transitionFrames: 30},
	{id: 'schd', firstLine: 'L4', transitionFrames: 30},
	{id: 'vgt', firstLine: 'L6', transitionFrames: 30},
	{id: 'vxus', firstLine: 'L8', transitionFrames: 30},
	{id: 'recap', firstLine: 'L10', transitionFrames: 30},
];

/** Seconds held after the last word. */
export const TAIL_SEC = 1.6;
