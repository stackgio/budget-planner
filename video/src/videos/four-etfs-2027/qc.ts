type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_slash', f('L1', 'guessing', 0.25)], ['hook_buy', f('L1', 'buy', 0.2)], ['hook_2027', f('L1', '2027.', 0.4)], ['hook_zero', f('L2', 'zero,', 0.3)], ['hook_cards', f('L2', 'ETFs.', 0.3)],
	['voo_flip', f('L3', 'VOO.', 0.4)], ['voo_share', f('L4', 'share', 0.3)], ['voo_500', f('L4', '500', 0.7)], ['voo_orbit', f('L4', 'Microsoft.', 0.4)], ['voo_econ', f('L5', 'economy', 0.2)], ['voo_win', f('L5', 'win.', 0.2)],
	['vgt_name', f('L6', 'VGT.', 0.4)], ['vgt_over', f('L7', 'over?', 0.2)], ['vgt_300', f('L8', 'giants', 0.2)], ['vgt_click', f('L8', 'click,', 0.15)], ['vgt_heavy', f('L8', 'exposure', 0.2)], ['vgt_ai', f('L8', 'AI,', 0.35)], ['vgt_pills', f('L9', 'semiconductors.', 0.5)],
	['vx_name', f('L10', 'VXUS.', 0.4)], ['vx_dim', f('L11', 'only', 0.2)], ['vx_money', f('L11', 'money.', 0.2)], ['vx_8500', f('L12', 'companies', 0.2)], ['vx_eu', f('L12', 'Europe,', 0.3)], ['vx_asia', f('L12', 'Asia,', 0.35)], ['vx_em', f('L12', 'markets.', 0.3)],
	['sd_name', f('L13', 'SCHD.', 0.4)], ['sd_sleep', f('L14', 'sleep?', 0.2)], ['sd_100', f('L15', '100', 0.6)], ['sd_cash', f('L15', 'companies', 0.2)], ['sd_div', f('L15', 'dividends.', 0.35)],
	['ov_warn', f('L16', 'mistake.', 0.2)], ['ov_venn', f('L17', 'stocks,', 0.3)], ['ov_all4', f('L17', 'four.', 0.15)], ['ov_goal', f('L18', 'goal.', 0.25)],
	['cta_which', f('L19', 'first?', 0.1)], ['cta_comment', f('L20', 'comments,', 0.3)], ['cta_save', f('L20', '2027,', 0.3)], ['cta_follow', f('L20', 'follow', 0.4)], ['cta_open', f('L20', 'open.', 0.2)],
];
