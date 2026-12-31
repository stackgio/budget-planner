import {shotWindows, type Cue} from './timeline';
import type {Narration} from '../../story/lib/narration';

/** Every sound in the video: [seconds, file, volume]. Also exported as sync markers. */
export const sfxList = (n: Narration, c: Cue): [number, string, number][] => {
	const cut = Object.fromEntries(shotWindows(n).map((w) => [w.id, w.cut]));
	const w = (id: string, s = 'whoosh', v = 0.5): [number, string, number] => [cut[id] - 0.2, s, v];
	const seq = (t0: number, step: number, k: number, s: string, v: number): [number, string, number][] => Array.from({length: k}, (_, i) => [t0 + i * step, s, v]);
	return [
		[0.02, 'sub', 0.95], [c('L1', 'ends,') - 0.02, 'stamp', 0.6],
		[cut.rewind - 0.05, 'tape', 0.7], w('board', 'whoosh-low'), ...seq(cut.board + 0.05, 0.07, 6, 'tick', 0.7), [c('L1', 'accomplished', 0.1), 'lock', 0.45],
		[cut.creator - 1.0, 'riser', 0.35], [cut.creator, 'sub', 0.8], [cut.creator + 0.3, 'rec', 0.8], [c('L2', 'started'), 'shutter', 0.8], [c('L2', 'content.', 0.1), 'chime', 0.75],
		w('invested'), ...seq(c('L3', 'invested', 0.24), 0.105, 10, 'tick', 0.75), [c('L3', '$10,000.', 0.42), 'chime', 0.65], [c('L3', '$10,000.', 0.4), 'sub', 0.6],
		w('roth'), [c('L4', 'Roth') - 0.1, 'flip', 0.8], [c('L4', 'IRA'), 'ding', 0.6], ...seq(c('L4', 'started', 0.42), 0.2, 5, 'coin', 0.42),
		w('control', 'whoosh-low'), [c('L5', 'responsible', 0.1), 'lock', 0.7],
		w('fund', 'whoosh-low'), [c('L5', 'built'), 'liquid', 0.75], [c('L5', 'fund.', -0.12), 'chime', 0.6],
		w('dividends'), [c('L6', 'started'), 'coin', 0.5], [c('L6', 'receiving'), 'coin', 0.55], [c('L6', 'dividends'), 'coin', 0.5], [c('L6', 'investment.'), 'coin', 0.55],
		w('compounding', 'whoosh-low'), [c('L7', 'not'), 'pop', 0.5], [c('L7', "we're") - 0.75, 'riser', 0.4], [c('L7', 'there.', 0.1), 'ding', 0.6],
		[cut.cruise - 0.1, 'sub', 0.75], [cut.cruise - 0.1, 'wave', 0.8], [c('L8', 'first') - 0.05, 'horn', 0.6],
		w('passport', 'whoosh', 0.45), [c('L8', 'new'), 'stamp', 1], [c('L8', 'country.', 0.35), 'ding', 0.45],
		w('smallwins', 'whoosh-low'), ...seq(c('L9', 'accomplishment') - 0.05, 0.1, 6, 'pop', 0.45), [c('L9', 'some', 0), 'chime', 0.45],
		w('compare'), [c('L10', 'compared') - 0.02, 'flip', 0.6], [c('L10', 'today,') - 0.22, 'whoosh', 0.5], [c('L10', 'today,', 0.05), 'ding', 0.4],
		w('proud', 'whoosh-low'), [c('L11', 'proud'), 'sub', 0.9], [c('L11', 'proud', 0.05), 'chime', 0.5],
		w('zone', 'whoosh', 0.4), [c('L12', 'new'), 'tick', 0.8], [c('L12', 'things,'), 'tick', 0.8], [c('L12', 'outside') - 0.12, 'whoosh', 0.55], [c('L12', 'comfort'), 'pop', 0.6], [c('L12', 'a lot'), 'ding', 0.5],
		w('rail'), [c('L13', 'learned'), 'lock', 0.5], [c('L13', 'year,'), 'lock', 0.5], [c('L13', 'taking', 0.2), 'lock', 0.5], [c('L13', 'with'), 'lock', 0.5], [c('L13', '2027,') - 1.05, 'riser', 0.45], [c('L13', '2027,'), 'sub', 0.95], [c('L13', '2027,', 0.06), 'chime', 0.6], [c('L13', 'even'), 'whoosh', 0.4], [c('L13', 'better.'), 'ding', 0.45],
		w('bubbles', 'whoosh-low'), ...['Now,', 'know', 'of', 'did', 'pretty', 'things'].map((x): [number, string, number] => [c('L14', x), 'pop', 0.5]), [c('L14', 'probably') - 0.15, 'whoosh-low', 0.45], [c('L14', 'bigger'), 'sub', 0.55],
		w('comments'), [c('L15', 'comment'), 'pop', 0.6], [c('L15', 'section.'), 'ding', 0.45],
		w('cta', 'whoosh-low'), [c('L16', 'one'), 'stamp', 0.45], [c('L16', 'year'), 'tick', 0.8], [c('L16', 'proud'), 'chime', 0.6],
		w('seeyou'), [c('L17', 'next', 0.05), 'lock', 0.6], [c('L17', 'year', 0.02), 'sub', 0.75], w('lockup', 'whoosh-low', 0.4), [c('L17', 'better'), 'ding', 0.35],
	];
};
