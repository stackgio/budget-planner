type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_split', f('L2', 'two', -0.15)], ['hook_two', f('L2', 'them.', 0.1)],
	['morph', f('L3', 'ETF', 0.1)], ['ticker', f('L4', 'day.', 0.1)], ['list', f('L6', '500.', 0.3)],
	['voo_lands', f('L7', 'wrapper.', 0.2)], ['same_recipe', f('L8', 'wrapper?', 0.1)], ['priced', f('L9', 'day.', 0.2)],
	['vlxvx', f('L10', 'fund?', 0.2)], ['inside', f('L11', 'shifting', -0.05)], ['bonds', f('L11', 'closer.', 0.2)],
	['ask_wrapper', f('L12', 'wrapper,', 0.2)], ['ask_recipe', f('L12', 'recipe?', 0.3)],
	['back', f('L13', 'fund.', 0)], ['names', f('L13', 'Target-date', 0.2)], ['question', f('L14', 'VOO?', 0.2)],
];
