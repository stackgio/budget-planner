type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['q_split_done', f('L1', '100', 0.6)],
	['q_amounts', f('L1', 'goes', 0.2)],
	['q_four_flag', f('L2', 'four', 0.3)],
	['q_voo_flip', f('L3', '40', 0.6)],
	['q_voo_bullets', f('L3', 'single', 0)],
	['q_schd', f('L5', 'buy', 0)],
	['q_vgt', f('L7', 'one', 0)],
	['q_vxus_back', f('L8', 'skip', 0)],
	['q_vxus_front', f('L9', 'country', 0)],
	['q_recap', f('L10', 'consistently', 0.8)],
];
