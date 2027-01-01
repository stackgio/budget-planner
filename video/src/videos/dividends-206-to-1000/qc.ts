type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_coins', f('L1', 'paid')], ['hook_206', f('L1', '206', 0.9)],
	['re_lot', f('L2', 'lot', 0.2)], ['re_206', f('L2', '206', 0.5)], ['re_zero', f('L2', 'hours', 0.25)],
	['drip_reinv', f('L3', 'every', 0.2)], ['drip_shares', f('L3', 'shares', 0.2)], ['drip_full', f('L3', 'earn', 0.4)],
	['goal_2027', f('L4', '2027', 0.4)], ['goal_ghost', f('L4', 'goal', 0.2)], ['goal_mid', f('L4', '1,000', 0.4)], ['goal_1000', f('L4', 'dividends', 0.2)], ['goal_5x', f('L5', 'made', 0.3)],
	['mom_some', f('L6', 'somewhere', 0.3)], ['mom_gt', f('L6', 'momentum', 0.2)],
	['cta_box1', f('L7', 'dividends')], ['cta_box2', f('L7', 'target', 0.3)], ['cta_track', f('L8', 'mark', 0.1)],
];
