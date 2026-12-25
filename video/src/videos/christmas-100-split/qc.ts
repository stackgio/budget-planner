type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_free', 12], ['unfold', f('L1', "here's", 0.8)], ['strip', f('L1', 'were', 0)], ['zero', f('L1', 'zero.', 0.2)],
	['voo_60', f('L2', '$60', 0.6)], ['voo_name', f('L2', 'giving')], ['voo_fan', f('L2', '500', 0.05)], ['voo_icons', f('L2', 'companies', 0.2)], ['voo_unit', f('L2', 'fund.', 0.1)],
	['schd_20', f('L3', 'which', -0.3)], ['schd_cos', f('L3', 'that', 0.1)], ['schd_cash', f('L3', 'dividends', 0.3)], ['schd_cal', f('L3', 'months.', 0.27)], ['schd_fold', f('L3', 'months.', 0.45)],
	['q_20', f('L4', 'which', -0.3)], ['q_chip', f('L4', 'companies', 0.2)], ['q_up', f('L4', 'growth,', 0.3)], ['q_down', f('L5', 'drops.', 0.3)],
	['recap', f('L6', 'buy', -0.1)], ['share', f('L6', 'share.', 0.3)], ['names', f('L7', 'let', 0.2)], ['from1', f('L7', '$1', 0.2)], ['piece', f('L7', 'shares.', 0.3)], ['piece_grow', f('L8', 'Now,', -0.12)],
	['once', f('L8', 'rich')], ['every', f('L8', 'and', 0.1)], ['dep1', f('L8', '$100', 0.1)], ['dep3', f('L8', 'month', 0.02)], ['compress', f('L8', '20', 0.05)], ['years', f('L8', 'years,', 0.3)],
	['chart_start', f('L9', 'return', 0.1)], ['chart_mid', f('L9', 'you', 0.1)], ['chart_land', f('L9', '$59,000.', 1.2)],
	['dim', f('L10', 'part?', 0.1)], ['white_morph', f('L11', '$24,000', 0.0)], ['own', f('L11', 'own')], ['grow_morph', f('L12', '$35,000', 0.02)], ['split', f('L12', 'growth.')], ['power', f('L13', 'compounding.', 0.4)],
	['disc1', f('L14', 'guaranteed.', 0.3)], ['disc2', f('L15', 'research.', 0.2)], ['cta1', f('L16', 'later,')], ['cta2', f('L16', 'buy')], ['loop1', f('L16', 'first.', 0.4)], ['loop2', f('L16', 'first.', 0.65)],
];
