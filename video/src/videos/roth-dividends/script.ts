import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'RothDividends',
	slug: 'roth-dividends',
	title: 'My Roth IRA Pays Me For Doing Nothing',
	mode: 'dividend',
	looks: ['near-black + emerald, screenshot-first (creator-specified)'],
	hookStyle: 'bold claim + real notification proof in the first second',
	signatureMoves: ['proof rings on the spoken amount', 'company slice becomes an ETF basket', 'card flip Chipotle vs DRIP', 'snowball rolls up the compounding curve'],
	fps: 60,
};

/** As spoken (ElevenLabs Scribe); amounts merged by clean_alignment.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'My Roth IRA just paid me for doing nothing.'},
	{id: 'L2', text: 'Two ETFs I own just paid me dividends into my account.'},
	{id: 'L3', text: 'VXUS paid me $16.66, and VYM paid me $3.10.'},
	{id: 'L4', text: "That's $19.76 total, and I didn't sell a single share."},
	{id: 'L5', text: "Here's why."},
	{id: 'L6', text: 'When you buy a stock, you own a tiny piece of a company, and some companies share their profits with you.'},
	{id: 'L7', text: "That's called a dividend."},
	{id: 'L8', text: 'An ETF is just a basket of those stocks, so when those companies pay those dividends,'},
	{id: 'L9', text: 'my ETF shares that money with me.'},
	{id: 'L10', text: 'VXUS pays me from companies outside the US, while VYM holds US companies known for bigger dividends.'},
	{id: 'L11', text: 'Best part?'},
	{id: 'L12', text: "Since both sit inside my Roth IRA, I don't owe taxes on those payouts as they grow."},
	{id: 'L13', text: 'Now, I could easily take that $19.76 and go buy some Chipotle,'},
	{id: 'L14', text: 'but instead, I have DRIP turned on, a dividend reinvestment plan.'},
	{id: 'L15', text: 'So Robinhood automatically took that cash and bought me more shares of those exact same ETFs.'},
	{id: 'L16', text: 'Now, those new shares earn me even more dividends next payout without another dollar coming out of my paycheck.'},
	{id: 'L17', text: "Sure, $19 isn't changing my life today, but every snowball starts small, and compounding turns those small payouts into bigger checks over time."},
	{id: 'L18', text: 'Are you letting your dividends reinvest or cashing them out for food?'},
];

/** transitionFrames are 60 fps frames. */
export const SCENES: SceneDef<'hook' | 'explain' | 'position' | 'choice' | 'grow' | 'end'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'explain', firstLine: 'L5', transitionFrames: 24},
	{id: 'position', firstLine: 'L10', transitionFrames: 28},
	{id: 'choice', firstLine: 'L13', transitionFrames: 24},
	{id: 'grow', firstLine: 'L16', transitionFrames: 28},
	{id: 'end', firstLine: 'L18', transitionFrames: 16},
];

export const TAIL_SEC = 1.8;
