import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame} from 'remotion';

// ---- Design tokens -------------------------------------------------------
export const C = {
	bg: '#070B14',
	white: '#FFFFFF',
	emerald: '#10B981',
	emeraldLight: '#6EE7B7',
	red: '#EF4444',
	amber: '#F59E0B',
	muted: '#94A3B8',
	panel: 'rgba(255,255,255,0.045)',
	stroke: 'rgba(255,255,255,0.12)',
};
export const FONT = "'Inter', sans-serif";
export const FPS = 30;
export const W = 1080;
export const H = 1920;
/** Platform-safe band: every key element lives inside it. */
export const SAFE = {x0: 90, x1: 990, y0: 340, y1: 1520};

export const sec = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Clamped interpolate between two frames. */
export const lerp = (f: number, a: number, b: number, from: number, to: number, easing?: (t: number) => number) =>
	interpolate(f, [a, b], [from, to], {...clamp, easing});

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Spring that starts at `delay` (in frames). */
export const spr = (frame: number, delay: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
	spring({frame: frame - delay, fps: FPS, config: {damping: 14, stiffness: 150, mass: 0.8, ...cfg}});

/** Deterministic pseudo random in [0,1). */
export const rand = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

export const mixColor = (a: string, b: string, t: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [p(a), p(b)];
	return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

// ---- Shared building blocks ---------------------------------------------

/** Small uppercase label at the top of the safe band. */
export const Kicker: React.FC<{text: string; color: string; delay: number; y?: number; out?: number}> = ({text, color, delay, y = 380, out}) => {
	const f = useCurrentFrame();
	const s = spr(f, delay, {damping: 18});
	const o = out === undefined ? 1 : lerp(f, out, out + 8, 1, 0);
	return (
		<div style={{position: 'absolute', top: y, left: 0, width: W, display: 'flex', justifyContent: 'center', opacity: s * o}}>
			<div
				style={{
					display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', borderRadius: 999,
					border: `2px solid ${color}55`, background: `${color}14`, transform: `translateY(${(1 - s) * 24}px)`,
				}}
			>
				<div style={{width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 18px ${color}`}} />
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: C.white}}>{text}</div>
			</div>
		</div>
	);
};

/** Pill with a glowing border, centred at y. */
export const Pill: React.FC<{y: number; color: string; scale?: number; opacity?: number; filled?: boolean; children: React.ReactNode}> = ({
	y, color, scale = 1, opacity = 1, filled, children,
}) => (
	<div style={{position: 'absolute', top: y, left: 0, width: W, display: 'flex', justifyContent: 'center', opacity}}>
		<div
			style={{
				transform: `translateY(-50%) scale(${scale})`, display: 'flex', alignItems: 'center', gap: 22, padding: '26px 46px',
				borderRadius: 999, border: `3px solid ${color}`,
				background: filled ? `linear-gradient(135deg, ${color}, ${color}CC)` : `${color}1F`,
				boxShadow: `0 0 50px ${color}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
				fontFamily: FONT, fontWeight: 900, fontSize: 56, letterSpacing: 1, color: C.white, whiteSpace: 'nowrap',
			}}
		>
			{children}
		</div>
	</div>
);

export const CheckIcon: React.FC<{size: number; draw: number; color?: string}> = ({size, draw, color = C.white}) => (
	<svg width={size} height={size} viewBox="0 0 48 48">
		<circle cx={24} cy={24} r={22} fill="rgba(255,255,255,0.2)" />
		<path d="M13 25 L21 33 L36 16" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
			pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
	</svg>
);

export const WarnIcon: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 48 48">
		<path d="M24 4 L46 42 H2 Z" fill={C.red} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
		<rect x={21.5} y={16} width={5} height={14} rx={2.5} fill="#fff" />
		<circle cx={24} cy={35.5} r={3} fill="#fff" />
	</svg>
);

export const BookmarkIcon: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 48 48">
		<path d="M12 6 H36 a3 3 0 0 1 3 3 V43 L24 33 L9 43 V9 a3 3 0 0 1 3 -3 Z" fill="#fff" />
	</svg>
);

/** Mini sparkline glyph used on cards and eggs. */
export const Spark: React.FC<{w: number; h: number; seed: number; color: string; stroke?: number}> = ({w, h, seed, color, stroke = 4}) => {
	const pts = Array.from({length: 7}, (_, i) => `${(i / 6) * w},${h * (0.2 + 0.6 * rand(seed * 13 + i))}`).join(' ');
	return (
		<svg width={w} height={h} style={{overflow: 'visible'}}>
			<polyline points={pts} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
};
