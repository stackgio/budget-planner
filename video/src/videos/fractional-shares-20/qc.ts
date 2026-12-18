type F = (line: string, word?: string | number, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['no_strike', f('L2', 'No', 0.4)],
	['one_dollar', f('L3', 'dollar', 0.4)],
	['price_500', f('L4', 8, 0.9)],
	['have_5', f('L5', '5', 0.6)],
	['one_pct', f('L6', '1%', 1.0)],
	['chips', f('L7', 'NVIDIA', 0.6)],
	['same_return', f('L7', 'return', 0.3)],
	['coin_week', f('L8', 'week', 0.5)],
	['total_1040', f('L9', '1,040', 1.2)],
	['bricks_full', f('L11', 'time', 0.3)],
	['step3', f('L12', 'pick', 0.8)],
	['cta', f('L13', 'follow', 0.6)],
];
