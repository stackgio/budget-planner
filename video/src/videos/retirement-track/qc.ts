type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['swap_a', f('L1', 'Only', -0.08)], ['swap_b', f('L1', 'Only', 0.03)], ['stat', f('L1', 'three', 0.3)],
	['you', f('L2', 'behind', 0.2)], ['swap_c', f('L2', 'over.', 0.25)], ['c200', f('L3', 'fifty', 0.3)], ['c400', f('L3', 'adds', 0.3)],
	['c600', f('L3', 'hundred', 0.3)], ['flag', f('L3', 'year.', 0.4)], ['transfer', f('L4', 'transfer', 0.2)],
	['swap_d', f('L4', 'follow', -0.1)], ['pill', f('L4', 'follow', 0.4)], ['late', f('L4', 'money', 0.2)],
];
