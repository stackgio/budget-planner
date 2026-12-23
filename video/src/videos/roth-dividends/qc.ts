type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['notif_in', f('L1', 'doing', 0.1)], ['ring_1666', f('L3', '$16.66', 0.6)], ['ring_310', f('L3', '$3.10', 0.6)], ['total_1976', f('L4', 'total', 0.35)], ['sold_0', f('L4', 'share.', 0.2)],
	['slice', f('L6', 'company,', 0.2)], ['profit', f('L6', 'with', 0.3)], ['dividend', f('L7', 'dividend.', 0.35)], ['basket', f('L8', 'stocks,', 0.2)], ['pay', f('L8', 'dividends,', 0)], ['me', f('L9', 'me.', 0)],
	['vxus', f('L10', 'US,', 0.1)], ['vym', f('L10', 'dividends.', 0.3)], ['best', f('L11', 'part?', 0.15)], ['roth', f('L12', 'payouts', 0)],
	['chipotle', f('L13', 'Chipotle,', 0.3)], ['drip', f('L14', 'on,', 0)], ['plan', f('L14', 'plan.', 0.2)], ['reinvested', f('L15', 'cash', 0.2)], ['shares', f('L15', 'same', 0.3)],
	['loop', f('L16', 'payout', 0.3)], ['paycheck', f('L16', 'paycheck.', 0)], ['today', f('L17', 'today,', 0)], ['small', f('L17', 'small,', 0.3)], ['bigger', f('L17', 'time.', 0.2)],
	['q_drip', f('L18', 'reinvest', 0.2)], ['q_food', f('L18', 'food?', 0.2)],
];
