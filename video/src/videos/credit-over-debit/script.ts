import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'CreditOverDebit',
	slug: 'credit-over-debit',
	title: 'Credit Card Instead of Debit',
	mode: 'education',
	looks: ['charcoal grid (creator-specified)'],
	hookStyle: 'bold-claim title + object collision',
	signatureMoves: ['emerald card knocks debit card off screen', 'debit vs credit split screen', 'cash freezing in ice', '2% vs 25% scale slam'],
};

/** As spoken (ElevenLabs Scribe); captions spelling set by clean_alignment.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Five reasons why I use my credit card instead of my debit card for almost everything.'},
	{id: 'L2', text: 'One, fraud protection.'},
	{id: 'L3', text: 'Wake up to a random $800 charge on a debit card, and your actual rent money is gone while you wait on the bank.'},
	{id: 'L4', text: "On a credit card, it's the bank's money on the line, not yours."},
	{id: 'L5', text: 'Two, free cash back.'},
	{id: 'L6', text: "If you're already spending $1,500 a month on bills and groceries, a 2% cash back card hands you $360 a year."},
	{id: 'L7', text: 'Same spending, free money.'},
	{id: 'L8', text: 'Three, building credit.'},
	{id: 'L9', text: 'Paying on time and keeping your balance low builds your score, which can literally save you thousands on a car loan or a house later.'},
	{id: 'L10', text: 'Your debit card does nothing for that.'},
	{id: 'L11', text: 'Four, purchase protection.'},
	{id: 'L12', text: 'Order something online that never shows up?'},
	{id: 'L13', text: 'Dispute it.'},
	{id: 'L14', text: 'Some cards even cover items if they get stolen or broken.'},
	{id: 'L15', text: 'Five, security deposits.'},
	{id: 'L16', text: 'Hotels and rental cars love holding hundreds of dollars in deposits.'},
	{id: 'L17', text: "With a debit card, that's your real cash frozen."},
	{id: 'L18', text: 'With a credit card, it just holds a chunk of your limit.'},
	{id: 'L19', text: 'Just remember, treat your credit card exactly like your debit card.'},
	{id: 'L20', text: 'Only spend money you already have and pay the full statement balance every single month, because chasing 2% cash back while paying 25% interest is a losing game.'},
	{id: 'L21', text: 'Your credit limit is not your budget.'},
	{id: 'L22', text: 'If you wanna stop letting banks win and actually make your money work for you, hit follow.'},
	{id: 'L23', text: 'I post simple breakdowns like this every day @stackwithgio.'},
];

export const SCENES: SceneDef<'hook' | 'fraud' | 'cash' | 'score' | 'purchase' | 'deposit' | 'rule' | 'outro'>[] = [
	{id: 'hook', firstLine: 'L1'},
	{id: 'fraud', firstLine: 'L2', transitionFrames: 14},
	{id: 'cash', firstLine: 'L5', transitionFrames: 12},
	{id: 'score', firstLine: 'L8', transitionFrames: 14},
	{id: 'purchase', firstLine: 'L11', transitionFrames: 12},
	{id: 'deposit', firstLine: 'L15', transitionFrames: 14},
	{id: 'rule', firstLine: 'L19', transitionFrames: 4},
	{id: 'outro', firstLine: 'L22', transitionFrames: 14},
];

export const TAIL_SEC = 1.3;
