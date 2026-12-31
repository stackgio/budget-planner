import {cueSec, type Narration} from '../../story/lib/narration';
import {TAIL_SEC} from './script';

export const FPS = 60;
export type TransitionIn = 'none' | 'left' | 'right' | 'up' | 'down' | 'zoom' | 'split';
export type ShotId =
	| 'hook' | 'rewind' | 'board' | 'creator'
	| 'invested' | 'roth' | 'control' | 'fund' | 'dividends' | 'compounding'
	| 'cruise' | 'passport' | 'smallwins'
	| 'compare' | 'proud' | 'zone'
	| 'rail' | 'bubbles' | 'comments' | 'cta' | 'seeyou' | 'lockup';

/** [shot, storyboard scene, line, word that triggers the cut, transition in] */
export const SHOTS: [ShotId, string, string, string | undefined, TransitionIn][] = [
	['hook', '1 Hook', 'L1', undefined, 'none'],
	['rewind', '1 Hook', 'L1', 'I want', 'zoom'],
	['board', '1 Hook', 'L1', 'everything', 'down'],
	['creator', '1 Hook', 'L2', undefined, 'zoom'],
	['invested', '2 Money stack', 'L3', undefined, 'left'],
	['roth', '2 Money stack', 'L4', undefined, 'left'],
	['control', '2 Money stack', 'L5', undefined, 'up'],
	['fund', '2 Money stack', 'L5', 'built', 'up'],
	['dividends', '2 Money stack', 'L6', undefined, 'left'],
	['compounding', '2 Money stack', 'L7', undefined, 'zoom'],
	['cruise', '3 Milestone shift', 'L8', undefined, 'split'],
	['passport', '3 Milestone shift', 'L8', 'visited', 'up'],
	['smallwins', '3 Milestone shift', 'L9', undefined, 'zoom'],
	['compare', '4 Reflection', 'L10', undefined, 'left'],
	['proud', '4 Reflection', 'L11', undefined, 'zoom'],
	['zone', '4 Reflection', 'L12', undefined, 'down'],
	['rail', '5 2027 carryover', 'L13', undefined, 'left'],
	['bubbles', '6 Comment CTA', 'L14', undefined, 'up'],
	['comments', '6 Comment CTA', 'L15', undefined, 'zoom'],
	['cta', '6 Comment CTA', 'L16', undefined, 'up'],
	['seeyou', '7 Outro', 'L17', undefined, 'zoom'],
	['lockup', '7 Outro', 'L17', 'for an', 'up'],
];
/** cut lands this long before the trigger word; the move itself lasts TR seconds, centred on the cut */
export const LEAD = 0.1;
export const TR = 0.34;

export type Cue = (line: string, word?: string, off?: number) => number;
export const makeCue = (n: Narration): Cue => (l, w, off = 0) => cueSec(n, l, w) + off;
export const totalSec = (n: Narration) => Math.max(n.durationSec, n.lines[n.lines.length - 1].end + TAIL_SEC);

export const shotWindows = (n: Narration) => {
	const c = makeCue(n);
	const at = SHOTS.map(([, , l, w], i) => (i === 0 ? 0 : c(l, w, -LEAD)));
	return SHOTS.map(([id, scene, , , tr], i) => ({id, scene, tr, cut: at[i], end: at[i + 1] ?? totalSec(n), next: SHOTS[i + 1]?.[4] ?? ('none' as TransitionIn)}));
};
