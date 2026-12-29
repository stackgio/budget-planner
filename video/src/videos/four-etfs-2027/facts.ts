import {fact} from '../../story/lib/meta';

/** Numbers on screen: spoken by the creator, checked against fund pages on 2026-12-28. */
export const FACTS = {
	voo: fact(500, 'historical', 'S&P 500 index (creator script); VOO holds ~508 share classes'),
	vgt: fact(300, 'historical', 'creator script "over 300"; Vanguard lists 324 stocks as of 2026-11-30'),
	vgtExact: fact(324, 'historical', 'advisors.vanguard.com VGT, 2026-11-30 (squares drawn in the 300+ beat)'),
	vxus: fact(8500, 'historical', 'creator script "over 8,500"; Vanguard lists 8,852 stocks'),
	schd: fact(100, 'historical', 'creator script "around 100"; 99 holdings per insiderfinance.io overlap page'),
	start: fact(0, 'hypothetical', 'creator script "from zero"'),
};
/** Three largest VGT holdings (Vanguard fact sheet), also in the S&P 500, so held by both VOO and VGT. */
export const SHARED = ['nvidia', 'apple', 'microsoft'] as const;
