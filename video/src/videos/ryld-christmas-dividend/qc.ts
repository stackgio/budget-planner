type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_sub', 24], ['hook_split', f('L1', 'gift', 0.25)], ['hook_notif', f('L1', 'didn\'t')], ['hook_santa', f('L1', 'Santa.', 0.3)], ['hook_amount', f('L2', 'portfolio.', 0.4)],
	['proof_div', f('L3', '$15.27', 0.7)], ['proof_pill', f('L3', 'RYLD.', 0.5)], ['proof_months', f('L4', 'month.', 0.2)], ['proof_shares', f('L5', '107', 0.6)], ['proof_per', f('L5', '14', 0.6)], ['proof_formula', f('L5', 'share.', 0.3)],
	['lunch_dots', f('L6', 'thinking,')], ['lunch_bubble', f('L6', 'lunch.', 0.2)], ['lunch_right', f('L7', 'right,', 0.2)], ['lunch_drop', f('L7', 'sandwich', 0.3)], ['lunch_x', f('L7', 'back.', 0.2)],
	['snow_addict', f('L8', 'addict', 0.3)], ['snow_reinvest', f('L8', '$15', 0.3)], ['snow_plus1', f('L8', 'share.', 0.2)], ['snow_tick', f('L9', '108', 0.15)], ['snow_108', f('L9', '108', 0.6)], ['snow_loop', f('L9', 'month.', 0.2)], ['snow_roll', f('L10', 'income', 0.4)], ['snow_pay', f('L10', 'paycheck.', 0.2)],
	['out_disc', f('L12', 'research.')], ['out_merry', f('L13', "y'all.", 0.1)], ['out_ask', f('L14', 'morning?', 0.4)],
];
