import {fact} from '../../story/lib/meta';

/** Every number on screen. All are illustrative ("Example" on screen) except the computed total. */
export const FACTS = {
	myth: fact(1000, 'hypothetical', 'script: "Do you need a thousand dollars…"'),
	minimum: fact(1, 'hypothetical', 'script: "start with one dollar" (many brokers allow $1 fractional buys)'),
	sharePrice: fact(500, 'hypothetical', 'script: "let\'s say … costs $500 a share" — illustrative, not a live VOO/SPY quote'),
	cash: fact(5, 'hypothetical', 'script: "you only have five"'),
	weekly: fact(20, 'hypothetical', 'script: "$20 every single week"'),
	weeks: fact(52, 'computed', 'weeks in one year'),
};
/** 5 / 500 = 1% */
export const FRACTION_PCT = (FACTS.cash.value / FACTS.sharePrice.value) * 100;
/** 20 × 52 = 1,040 (contributions only, no gains or losses) */
export const YEAR_TOTAL = FACTS.weekly.value * FACTS.weeks.value;
