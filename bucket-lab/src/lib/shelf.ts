// Pure state machine for the bucket row: replay every action up to `sec`, easing each change.
import {cueTime, type Timeline} from './timing';
import type {Action, Episode} from './schema';

export type TimedAction = Action & {sec: number};
export type BucketState = {slot: number; lift: number; enter: number; drop: number; color: string; focus: number; dim: number; level: number; cross: number};

export const ease = (x: number) => {
	const t = Math.min(1, Math.max(0, x));
	return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const timedActions = (ep: Episode, tl: Timeline): TimedAction[] =>
	ep.beats
		.flatMap((b, i) => {
			const win = tl.beats[i];
			if (b.actions.length) return b.actions.map((a) => ({...a, sec: cueTime(win, a.at)}));
			// No explicit actions: light up whatever is being poured or compared, otherwise clear the last highlight.
			const auto = b.visuals.flatMap((v): TimedAction[] => {
				const ids = v.kind === 'mix' ? [...v.pours.map((p) => p.bucket), ...(v.into ? [v.into] : [])] : v.kind === 'split' ? [v.left, v.right] : [];
				return ids.length ? [{do: 'focus', buckets: ids, sec: cueTime(win, v.at)}] : [];
			});
			return auto.length ? auto : [{do: 'reset' as const, sec: win.start}];
		})
		.sort((a, b) => a.sec - b.sec);

export const shelfAt = (ep: Episode, actions: TimedAction[], sec: number): Record<string, BucketState> => {
	const entersLater = new Map(actions.flatMap((a) => (a.do === 'enter' ? a.buckets.map((id, k) => [id, a.sec + k * 0.12] as const) : [])));
	const s: Record<string, BucketState> = {};
	ep.buckets.forEach((b, i) => {
		const later = entersLater.get(b.id);
		const t0 = later ?? -0.3 + i * 0.05; // otherwise the whole row is visible, and just landing, on frame 0
		s[b.id] = {slot: i, lift: 0, enter: (sec - t0) / 0.55, drop: later === undefined ? 34 : 110, color: b.color, focus: 0, dim: 0, level: b.level, cross: 0};
	});
	for (const a of actions) {
		if (a.sec > sec) break;
		const p = ease((sec - a.sec) / 0.35);
		if (a.do === 'focus' || a.do === 'reset')
			for (const [id, st] of Object.entries(s)) {
				const on = a.do === 'focus' && a.buckets.includes(id);
				st.focus = lerp(st.focus, on ? 1 : 0, p);
				st.dim = lerp(st.dim, a.do === 'focus' && !on ? 1 : 0, p);
			}
		if (a.do === 'swap') {
			const [x, y] = a.buckets.map((id) => s[id]);
			const q = ease((sec - a.sec) / 0.7);
			const [sx, sy] = [x.slot, y.slot];
			x.slot = lerp(sx, sy, q);
			y.slot = lerp(sy, sx, q);
			x.lift += Math.sin(Math.PI * q); // one hops over, the other slides behind
		}
		if (a.do === 'level') a.buckets.forEach((id) => {
				s[id].level = lerp(s[id].level, a.to, ease((sec - a.sec) / 0.9));
				if (a.with) s[id].color = ep.buckets.find((b) => b.id === a.with)!.color;
			});
		if (a.do === 'cross') a.buckets.forEach((id) => (s[id].cross = p));
	}
	return s;
};
