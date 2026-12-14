/** Extra QC beats: (line, word, offsetSec) → absolute frame. Update to the real script. */
type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['q_split', f('L1', 'every', 0.4)],
	['q_card1', f('L3', 'plan', 0.2)],
	['q_tease_card', f('L5', 'C', 0.3)],
	['q_recap', f('L7', 'consistent', 0.6)],
];
