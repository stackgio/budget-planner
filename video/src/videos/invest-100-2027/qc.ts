type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['counter_100', f('L1', '$100', 0.3)], ['slots', f('L1', 'share.', 0.2)], ['voo_500', f('L2', '500', 1)], ['voo_icons', f('L2', 'Amazon.', 0.3)],
	['schd_extra', f('L3', 'shares.', 0.2)], ['vgt_tech', f('L4', 'firepower.', 0.3)], ['vxus_outside', f('L5', 'US.', 0.2)],
	['strike', f('L6', 'hundreds?', 0.45)], ['bento_total', f('L7', 'brokerage')], ['buy_tap', f('L7', 'buy', 0.3)], ['cta', f('L8', 'friend', 0.3)], ['disclaimer', f('L9', 'advice.')],
];
