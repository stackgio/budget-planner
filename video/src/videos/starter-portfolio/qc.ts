type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_100', f('L1', 'in', 0.75)], ['hook_cut', f('L1', 'split', 0.16)], ['hook_fly', f('L1', 'split', 0.5)], ['hook_slots', f('L1', '$100', 0.3)], ['hook_slice', f('L2', 'these.', 0.1)],
	['voo_40', f('L3', '$40', 0.3)], ['voo_flip', f('L3', 'into', 0.1)], ['voo_in', f('L3', 'VOO.', 0.75)], ['voo_500', f('L4', '500', 0.35)], ['voo_logos', f('L5', 'Amazon.', 0.3)],
	['schd_in', f('L6', 'SCHD.', 0.9)], ['schd_est', f('L7', 'companies', 0.2)], ['schd_drop', f('L7', 'dividends,', 0.5)], ['schd_drip', f('L7', 'reinvest', 0.3)], ['schd_more', f('L7', 'shares.', 0.3)],
	['vgt_in', f('L8', 'VGT.', 0.75)], ['vgt_chip', f('L9', 'much', 0)], ['vgt_grow', f('L9', 'this', 0)], ['vgt_boost', f('L9', 'boost', 0.25)], ['vgt_end', f('L9', 'sector.', 0.2)],
	['vxus_q', f('L10', '$20?', 0.35)], ['vxus_globe', f('L11', 'VXUS.', 0.7)], ['vxus_pins', f('L12', 'companies', 0.3)], ['vxus_us', f('L12', 'so', 0)], ['vxus_end', f('L12', 'country.', 0.2)],
	['pay_grid', f('L13', 'shares', 0.2)], ['pay_tap', f('L13', 'put', 0.05)], ['pay_done', f('L13', 'amounts', 0.1)], ['pay_end', f('L13', 'share.', 0.2)],
	['cta_save', f('L14', 'paycheck', 0)], ['cta_send', f('L14', 'friend', 0.1)],
];
