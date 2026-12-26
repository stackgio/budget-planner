type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['stat', f('L1', 'three', 0.3)], ['reframe', f('L2', 'game', 0.2)], ['bubble', f('L2', 'thousands', 0.4)], ['zero', f('L3', "don't.", 0.3)],
	['counter', f('L3', 'adds')], ['c600', f('L3', 'dollars', 2.2)], ['headline', f('L3', 'first', 0.4)], ['walk', f('L3', 'growth')],
	['flag', f('L4', 'math.', 0.4)], ['habit', f('L4', 'habit', 0.2)], ['coin', f('L4', 'transfer', 0.35)], ['cta', f('L5', 'this', 0.4)], ['follow', f('L5', 'follow', 0.3)],
];
