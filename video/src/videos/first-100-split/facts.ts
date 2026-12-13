import {fact} from '../../story/lib/meta';

/**
 * Every number on screen, with provenance. The split is the creator's own plan
 * (their brief + voiceover); percentages and the total are computed from it.
 */
const SPLIT = [
	{ticker: 'VOO', amount: fact(40, 'personal', "creator's plan (brief + voiceover)")},
	{ticker: 'SCHD', amount: fact(20, 'personal', "creator's plan (brief + voiceover)")},
	{ticker: 'VGT', amount: fact(20, 'personal', "creator's plan (brief + voiceover)")},
	{ticker: 'VXUS', amount: fact(20, 'personal', "creator's plan (brief + voiceover)")},
] as const;

const total = SPLIT.reduce((s, x) => s + x.amount.value, 0);

export const FACTS = {
	total: fact(total, 'computed', 'sum of the four amounts'),
	funds: SPLIT.map((x) => ({ticker: x.ticker, amount: x.amount.value, pct: Math.round((x.amount.value / total) * 100)})),
};

/** On-screen copy per card (from the creator's brief). */
export const CARD_COPY = [
	{bullets: ['500 big U.S. companies', 'One fund • No single-stock gamble']},
	{bullets: ['Pays cash every 3 months', 'Reinvest dividends to buy more']},
	{bullets: ['Tech growth without picking 1 winner', 'Chipmakers & software in one fund']},
	{bullets: ['Thousands of companies outside the U.S.', 'Not betting on just one country']},
];
