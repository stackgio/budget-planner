import React from 'react';

type Pt = [number, number];
const HIP = -136, SHO = -226, HEAD = -272, LEG = 67, ARM = 47;

/** Two-bone IK; bend = +1 puts the joint forward (knee), -1 backward (elbow). */
const joint = (a: Pt, b: Pt, l: number, bend: number): Pt => {
	const dx = b[0] - a[0], dy = b[1] - a[1];
	const d = Math.max(1, Math.hypot(dx, dy));
	const h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
	return [(a[0] + b[0]) / 2 + (dy / d) * h * bend, (a[1] + b[1]) / 2 - (dx / d) * h * bend];
};

export type Pose = {feet: [Pt, Pt]; hands: [Pt, Pt]; lean?: number; dy?: number; headDrop?: number};

/** Foot targets are relative to the ground point under the body; hands are relative to the shoulder. */
export const Runner: React.FC<{x: number; y: number; s: number; color: string; pose: Pose; glow?: string; o?: number}> = ({x, y, s, color, pose, glow, o = 1}) => {
	const {feet, hands, lean = 0, dy = 0, headDrop = 0} = pose;
	const hip: Pt = [0, HIP + dy];
	const sho: Pt = [lean, SHO + dy];
	const limb = (a: Pt, t: Pt, l: number, bend: number, k: string) => {
		const m = joint(a, t, l, bend);
		return <polyline key={k} points={[a, m, t].map((p) => p.join(',')).join(' ')} />;
	};
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
			<ellipse cx={4} cy={4} rx={52} ry={9} fill="#000" opacity={0.28} />
			<g fill="none" stroke={color} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" style={glow ? {filter: `drop-shadow(0 0 14px ${glow})`} : undefined}>
				{limb(sho, [sho[0] + hands[1][0], sho[1] + hands[1][1]], ARM, hands[1][1] < 0 ? 1 : -1, 'ab')}
				{limb(hip, feet[1], LEG, 1, 'lb')}
				<polyline points={`${hip.join(',')} ${sho.join(',')}`} />
				{limb(hip, feet[0], LEG, 1, 'lf')}
				{limb(sho, [sho[0] + hands[0][0], sho[1] + hands[0][1]], ARM, -1, 'af')}
				<circle cx={lean * 1.35 + headDrop} cy={HEAD + dy + headDrop * 0.7} r={31} fill={color} stroke="none" />
			</g>
		</g>
	);
};

export const jog = (t: number): Pose => {
	const foot = (a: number): Pt => [8 - 6 + 58 * Math.cos(a), -9 - 52 * Math.max(0, -Math.sin(a))];
	const sw = Math.cos(t);
	return {feet: [foot(t), foot(t + Math.PI)], hands: [[34 - 36 * sw, 44 - 26 * Math.max(0, -sw)], [34 + 36 * sw, 44 - 26 * Math.max(0, sw)]], lean: 16, dy: -2 - 9 * Math.abs(Math.sin(t + 0.6))};
};

export const stand = (t: number, slump = 1): Pose => {
	const b = Math.sin(t) * 2;
	return {feet: [[20, -9], [-20, -9]], hands: [[20 + slump * 4, 84 + b], [-14 + slump * 6, 84 + b]], lean: 7 * slump, dy: b + 2 * slump, headDrop: 12 * slump};
};

/**
 * Planted walk. `st` = position in steps; foot n stays exactly on footprint n
 * while the body passes over it. `mv` 0..1 = how much it is moving.
 */
export const walk = (st: number, stride: number, mv: number): Pose => {
	const foot = (par: number): Pt => {
		const n = 2 * Math.round((st - par) / 2) + par; // nearest plant for this foot
		const u = st - n; // -1..1; planted for |u| < 0.5
		const e = (v: number) => v * v * (3 - 2 * v);
		if (Math.abs(u) <= 0.5) return [-u * stride, -9];
		const v = u > 0 ? (u - 0.5) : u + 1.5; // 0..1 through the swing
		const from = u > 0 ? n : n - 2;
		return [(from + 2 * e(v) - st) * stride, -9 - 30 * Math.sin(Math.PI * v) * mv];
	};
	const sw = Math.cos(Math.PI * st);
	const f: [Pt, Pt] = [foot(0), foot(1)];
	const rest: [Pt, Pt] = [[20, -9], [-20, -9]];
	const m = (a: Pt, b: Pt): Pt => [b[0] + (a[0] - b[0]) * mv, b[1] + (a[1] - b[1]) * mv];
	const swing = Math.sin(Math.PI * st) * 38 * mv;
	return {feet: [m(f[0], rest[0]), m(f[1], rest[1])], hands: [[16 + swing, 80], [6 - swing, 80]], lean: 9 * mv, dy: -4 * Math.abs(sw) * mv};
};

export const blend = (a: Pose, b: Pose, t: number): Pose => {
	const k = (x: number, y: number) => x + (y - x) * t;
	const p = (x: Pt, y: Pt): Pt => [k(x[0], y[0]), k(x[1], y[1])];
	return {feet: [p(a.feet[0], b.feet[0]), p(a.feet[1], b.feet[1])], hands: [p(a.hands[0], b.hands[0]), p(a.hands[1], b.hands[1])], lean: k(a.lean ?? 0, b.lean ?? 0), dy: k(a.dy ?? 0, b.dy ?? 0), headDrop: k(a.headDrop ?? 0, b.headDrop ?? 0)};
};
