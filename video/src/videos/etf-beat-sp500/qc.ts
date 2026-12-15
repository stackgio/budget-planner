/** Extra QC beats: the moment each number lands and each key reveal. */
type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_strike', f('L1', 'beats', 0.3)],
	['hook_race_mid', f('L3', 'While', 0)],
	['hook_voo_lands', f('L3', '16,100', 0.9)],
	['smh_pills', f('L5', 'Broadcom', 0.6)],
	['smh_lands', f('L5', '28,600', 1.0)],
	['ppa_lands', f('L7', '23,600', 1.0)],
	['hack_lands', f('L9', '22,700', 1.0)],
	['catch_fees', f('L11', 'drop', 0.8)],
	['catch_donut', f('L12', 'slices', 1.0)],
];
