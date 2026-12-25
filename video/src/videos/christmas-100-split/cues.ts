import {cueSec, type Narration} from '../../story/lib/narration';

/**
 * THE cue file: every edit point, in seconds, derived from the narration's
 * word timings. Replace public/voice/christmas-100-split/alignment.json and
 * the whole picture re-times itself.
 */
export const makeCues = (n: Narration) => {
	const s = (l: string, w?: string) => cueSec(n, l, w);
	const e = (l: string, w?: string) => cueSec(n, l, w, 'end');
	return {
		hundred: s('L1', '$100'), heres: s('L1', "here's"), how: s('L1', 'how'), starting: s('L1', 'starting'),
		sixty: s('L2', '$60'), voo: s('L2', 'VOO,'), about: s('L2', 'about'), americas: s('L2', "America's"), inOne: s('L2', 'in'), fundEnd: e('L2', 'fund.'),
		twentyS: s('L3', '$20'), schd: s('L3', 'SCHD,'), focuses: s('L3', 'which'), established: s('L3', 'established'), pay: s('L3', 'pay'), typically: s('L3', 'typically'), every3: s('L3', 'every'), monthsEnd: e('L3'),
		twentyQ: s('L4', '$20'), qqqm: s('L4', 'QQQM,'), which: s('L4', 'which'), more: s('L4', 'more'), faster: s('L4', 'faster'), bigger: s('L5', 'bigger'), dropsEnd: e('L5'),
		full: s('L6', 'full'), robinhood: s('L7', 'Robinhood'), fidelity: s('L7', 'Fidelity'), little: s('L7', 'little'), fractional: s('L7', 'fractional'), sharesEnd: e('L7'),
		now: s('L8'), into: s('L8', 'into'), habit: s('L8', 'habit'), dep: s('L8', '$100'), everyM: s('L8', 'every'), monthM: s('L8', 'month'), yearsEnd: e('L8'),
		assuming: s('L9'), annual: s('L9', 'annual'), total: s('L9', '$59,000.'), totalEnd: e('L9'),
		crazy: s('L10', 'crazy'), own: s('L11', '$24,000'), other: s('L12', 'other'), thirtyFive: s('L12', '$35,000'), power: s('L13'), powerEnd: e('L13'),
		remember: s('L14'), returns: s('L14', 'returns'), research: s('L15', 'do'), researchEnd: e('L15'),
		save: s('L16'), which2: s('L16', 'which'), last: e('L16'),
	};
};
export type Cues = ReturnType<typeof makeCues>;
