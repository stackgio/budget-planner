import {fact} from '../../story/lib/meta';

const SHOT = "creator's Robinhood RYLD dividend screenshot (paid Dec 24, 2026)";
/** 107.0291 × $0.1427 = $15.273 → $15.27, matches the screenshot total. */
export const FACTS = {
	dividend: fact(15.27, 'personal', SHOT),
	sharesExact: fact(107.0291, 'personal', SHOT),
	perShare: fact(0.1427, 'personal', SHOT),
	sharesBefore: fact(107, 'personal', "creator's narration, rounded from 107.0291"),
	sharesAfter: fact(108, 'personal', "creator's narration; the screenshot still shows the reinvestment as Pending"),
};
export const DIV = `$${FACTS.dividend.value.toFixed(2)}`;
export const PER = `~$${FACTS.perShare.value.toFixed(2)}`;
