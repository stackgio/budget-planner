/** Story beats for QC (absolute frames from word timestamps). */
type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['split_done', f('L1', '1,000', 0.6)],
	['slots_flipped', f('L1', 'dollar', 0.4)],
	['four_locked', f('L2', 'skip', 0.2)],
	['docked', f('L3', '400', -0.02)],
	['voo_amount', f('L3', 'dollars', 0.8)],
	['voo_bullets', f('L3', 'gate', 0)],
	['schd_reinvest', f('L5', 'more', 0.3)],
	['vgt_guess', f('L6', 'wins', 0)],
	['vgt_onefund', f('L7', 'fund', 0.3)],
	['vxus_tease', f('L8', 'skip', 0.2)],
	['vxus_reveal', f('L9', 'thousands', 0.5)],
	['vxus_done', f('L9', 'country', 0.2)],
	['recap_total', f('L10', 'overnight', 0)],
	['recap_line', f('L10', 'long', 0)],
];
