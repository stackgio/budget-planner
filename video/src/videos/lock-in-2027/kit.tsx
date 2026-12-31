import React from 'react';
import {continueRender, delayRender} from 'remotion';
import type {CONFIG} from './config';

export const W = 1080;
export const H = 1920;
/** Centre 70% of the width; all primary type is fitted to this. */
export const SAFE = {x0: 162, x1: 918, w: 756, top: 288, bottom: 1500};
export const INK = '#F6F5F1';
export const MUTE = '#7D828F';
export const LINE = '#262A35';
export const PANEL = '#0E1017';
export const SANS = 'Inter, sans-serif';
export const MONO = '"JetBrains Mono", monospace';

export type Cfg = typeof CONFIG;
type Ctx = {t: number; L: number; c: Cfg};
export const Clock = React.createContext<Ctx>(null as unknown as Ctx);
export const useT = () => React.useContext(Clock);

// ── curves (seconds in, no frames) ─────────────────────────────
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const lin = (t: number, t0: number, d: number) => clamp((t - t0) / d);
export const outExpo = (p: number) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p));
export const inCubic = (p: number) => p * p * p;
export const inOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
export const ease = (t: number, t0: number, d: number, e = outExpo) => e(lin(t, t0, d));
/** Underdamped snap: overshoots a touch, settled in about 0.3 s. */
export const snap = (t: number, t0: number, w = 26, z = 0.62) => {
	const x = t - t0;
	if (x <= 0) return 0;
	if (z >= 1) return 1 - Math.exp(-w * x) * (1 + w * x); // critically damped
	const wd = w * Math.sqrt(1 - z * z);
	return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};
/** 1 at t0, decays to 0. */
export const hit = (t: number, t0: number, k = 9) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
export const rnd = (i: number) => {
	const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
	return s - Math.floor(s);
};

// ── type ───────────────────────────────────────────────────────
let ctx2d: CanvasRenderingContext2D | null = null;
export const TRACK = -0.035;
export const measure = (text: string, weight = 900, ls = TRACK, font = 'Inter') => {
	ctx2d ??= document.createElement('canvas').getContext('2d')!;
	ctx2d.font = `${weight} 100px "${font}"`;
	return ctx2d.measureText(text).width / 100 + ls * (text.length - 1);
};
/** Font size that makes `text` exactly `w` wide. */
export const fit = (text: string, w = SAFE.w, max = 420, weight = 900) => Math.min(max, w / measure(text, weight));
/** Inter cap height: a line box of this height hugs capitals exactly. */
export const CAP = 0.7273;

export const useFonts = () => {
	const [ready, set] = React.useState(false);
	const [h] = React.useState(() => delayRender('fonts'));
	React.useEffect(() => {
		Promise.all([...[500, 600, 700, 800, 900].map((w) => document.fonts.load(`${w} 100px "Inter"`)), ...[500, 700, 800].map((w) => document.fonts.load(`${w} 100px "JetBrains Mono"`))]).then(() => {
			set(true);
			continueRender(h);
		});
	}, [h]);
	return ready;
};

type TxtProps = {
	x?: number;
	/** vertical centre of the capitals */
	y: number;
	size: number;
	color?: string;
	weight?: number;
	ls?: number;
	mono?: boolean;
	align?: 'c' | 'l' | 'r';
	s?: number;
	r?: number;
	o?: number;
	dx?: number;
	dy?: number;
	/** 0→1 mask reveal from below */
	mask?: number;
	/** chromatic split in px */
	chroma?: number;
	/** 0→1 highlighter bar behind the word */
	mark?: number;
	markColor?: string;
	markInk?: string;
	outline?: boolean;
	style?: React.CSSProperties;
	children: React.ReactNode;
};
export const Txt: React.FC<TxtProps> = ({x = W / 2, y, size, color = INK, weight = 900, ls = TRACK, mono, align = 'c', s = 1, r = 0, o = 1, dx = 0, dy = 0, mask, chroma = 0, mark, markColor, markInk = '#07080C', outline, style, children}) => {
	if (o <= 0.003 || s <= 0.001 || (mask !== undefined && mask <= 0.001)) return null;
	const tx = align === 'c' ? '-50%' : align === 'l' ? '0%' : '-100%';
	const base: React.CSSProperties = {
		fontFamily: mono ? MONO : SANS,
		fontVariantNumeric: 'tabular-nums',
		fontFeatureSettings: mono ? '"zero" 0, "calt" 0' : '"tnum" 1',
		fontSize: size,
		fontWeight: weight,
		lineHeight: CAP,
		letterSpacing: `${ls}em`,
		marginRight: `${-ls}em`,
		whiteSpace: 'pre',
		color: outline ? 'transparent' : color,
		WebkitTextStroke: outline ? `3px ${color}` : undefined,
		textShadow: chroma > 0.4 ? `${chroma}px 0 rgba(255,45,85,.75), ${-chroma}px 0 rgba(0,220,255,.7)` : undefined,
	};
	const pad = Math.min(size * 0.12, 17);
	const body = (
		<div style={{position: 'relative'}}>
			<div style={base}>{children}</div>
			{mark !== undefined && mark > 0 && (
				<div style={{position: 'absolute', inset: `${-pad}px ${-pad}px`, background: markColor, clipPath: `inset(0 ${(1 - clamp(mark)) * 100}% 0 0)`, padding: pad}}>
					<div style={{...base, color: markInk, textShadow: undefined}}>{children}</div>
				</div>
			)}
		</div>
	);
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, o), transform: `translate(${tx},-50%) translate(${dx}px,${dy}px) rotate(${r}deg) scale(${s})`, transformOrigin: align === 'c' ? '50% 50%' : align === 'l' ? '0 50%' : '100% 50%', ...style}}>
			{mask !== undefined ? <div style={{overflow: mask < 0.999 ? 'hidden' : 'visible', padding: '4px 12px', margin: '-4px -12px'}}><div style={{transform: `translateY(${(1 - mask) * 115}%)`}}>{body}</div></div> : body}
		</div>
	);
};

/** Justified lockup: every line fitted to one width. Returns centre y + size per line. */
export const lockup = (lines: string[], cy: number, gap = 26, w = SAFE.w, max = 420) => {
	const sizes = lines.map((l) => fit(l, w, max));
	const total = sizes.reduce((a, s) => a + s * CAP, 0) + gap * (lines.length - 1);
	let y = cy - total / 2;
	const rows = lines.map((text, i) => {
		const h = sizes[i] * CAP;
		const row = {text, size: sizes[i], y: y + h / 2};
		y += h + gap;
		return row;
	});
	return {rows, total, top: cy - total / 2, bottom: cy + total / 2};
};

/** Slam: drops from oversize to 1 with overshoot + brief chroma split. */
export const slam = (t: number, t0: number, from = 1.9) => ({s: lerp(from, 1, snap(t, t0)), o: lin(t, t0, 0.045), chroma: 16 * hit(t, t0 + 0.03, 16)});

// ── scene window with whip transitions ─────────────────────────
type Dir = 'left' | 'right' | 'up' | 'down' | 'cut';
const VEC: Record<Dir, [number, number]> = {left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], cut: [0, 0]};
export const Scene: React.FC<{from: number; to: number; enter?: Dir; exit?: Dir; push?: number; children: React.ReactNode}> = ({from, to, enter = 'cut', exit = 'cut', push = 0.03, children}) => {
	const {t} = useT();
	const id = React.useId().replace(/:/g, '');
	if (t < from || t >= to) return null;
	const eIn = 1 - snap(t, from - 0.012, 22, 0.74);
	const vIn = Math.max(0, 1 - (t - from) / 0.11);
	const eOut = exit === 'cut' ? 0 : inCubic(lin(t, to - 0.15, 0.15));
	const [ix, iy] = VEC[enter];
	const [ox, oy] = VEC[exit];
	const x = -ix * eIn * W * 1.05 + ox * eOut * W;
	const y = -iy * eIn * H * 0.8 + oy * eOut * H * 0.8;
	const bx = Math.abs(ix) * vIn * 46 + Math.abs(ox) * eOut * 60;
	const by = Math.abs(iy) * vIn * 46 + Math.abs(oy) * eOut * 60;
	const blur = bx + by > 1.5;
	return (
		<>
			{blur && (
				<svg width={0} height={0} style={{position: 'absolute'}}>
					<filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter>
				</svg>
			)}
			<div style={{position: 'absolute', inset: 0, transform: `translate(${x}px,${y}px) scale(${1 + push * ((t - from) / (to - from))})`, transformOrigin: '50% 46%', filter: blur ? `url(#${id})` : undefined}}>{children}</div>
		</>
	);
};
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>{children}</svg>
);
