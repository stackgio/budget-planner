type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_20', f('L2', '20', 0.5)],
	['naive_75', f('L4', '7.5%', 0.5)],
	['reset_stamp', f('L5', 'day', 0.4)],
	['day1_fund', f('L9', '15', 0.6)],
	['day2_fund', f('L13', '2', 0.4)],
	['graph_mid', f('L14', 'month', 0.3)],
	['end_fund', f('L16', '7,965', 0.9)],
	['quote_daily', f('L17', 'daily', 0.5)],
	['math_did', f('L19', 'did', 0.4)],
];
