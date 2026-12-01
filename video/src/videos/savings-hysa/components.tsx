import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig, type SpringConfig} from 'remotion';

/* ───────────────────────── Design tokens ───────────────────────── */

export const COLORS = {
	bg: '#0D0F12',
	surface: '#14181D',
	surface2: '#191E25',
	hairline: 'rgba(248, 250, 252, 0.10)',
	emerald: '#10B981',
	crimson: '#EF4444',
	slate: '#64748B',
	white: '#F8FAFC',
} as const;

export const FONT = "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif";

/** Snappy spring used for every entrance / container shift. */
export const SPRING: Partial<SpringConfig> = {damping: 15, stiffness: 140, mass: 1};

/** Inactive elements settle at these values when a new beat takes focus. */
export const DIM = {opacity: 0.35, scale: 0.95} as const;

/* ───────────────────────── Motion helpers ───────────────────────── */

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A value that springs from step to step. `steps` must be sorted by `at`.
 * Before the first step it holds `initial`; each step springs it to `to`.
 * Continuous by construction, so steps can overlap safely.
 */
export const track = (frame: number, fps: number, initial: number, steps: {at: number; to: number}[]) => {
	let v = initial;
	for (const s of steps) {
		const p = spring({frame: frame - s.at, fps, config: SPRING});
		v += (s.to - v) * p;
	}
	return v;
};

/** Continuous 0→1 progress through [start, end], clamped. */
export const progress = (frame: number, start: number, end: number, easing = Easing.linear) =>
	interpolate(frame, [start, end], [0, 1], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/**
 * Micro-drift for the active container: a slow 0 → `amount` scale creep over
 * the active window so the frame never feels frozen (2–3% per the brief).
 */
export const drift = (frame: number, start: number, end: number, amount = 0.025) =>
	1 + amount * progress(frame, start, end, Easing.inOut(Easing.sin));

/**
 * Like `drift`, but eases back to 1 over `release` frames after `end`, so a
 * sequence of active windows can be summed without any scale pop at the seams.
 */
export const creep = (frame: number, start: number, end: number, amount = 0.025, release = 30) =>
	amount * (progress(frame, start, end, Easing.inOut(Easing.sin)) - progress(frame, end, end + release, Easing.inOut(Easing.sin)));

/** Opacity / scale for a focus level f (1 = active, 0 = dimmed). */
export const focusStyle = (f: number) => ({
	opacity: mix(DIM.opacity, 1, clamp01(f)),
	scale: mix(DIM.scale, 1, f),
});

const tabular: React.CSSProperties = {fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum" 1'};

/* ───────────────────────── <AnimatedCounter /> ───────────────────────── */

export type AnimatedCounterProps = {
	from: number;
	to: number;
	/** absolute frame the count starts / ends */
	start: number;
	end: number;
	decimals?: number;
	prefix?: string; // "+", "−"
	suffix?: React.ReactNode; // e.g. <span>/ yr</span>
	easing?: (t: number) => number;
	style?: React.CSSProperties;
};

const fmt = (v: number, decimals: number) =>
	'$' + v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});

/**
 * Interpolated dollar counter. Tabular figures plus a fixed-width, right-anchored
 * number box (sized to the longest value it will show) mean the digits never
 * jitter horizontally while counting.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
	from,
	to,
	start,
	end,
	decimals = 0,
	prefix = '',
	suffix,
	easing = Easing.out(Easing.cubic),
	style,
}) => {
	const frame = useCurrentFrame();
	const raw = interpolate(frame, [start, end], [from, to], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const step = 10 ** -decimals;
	const value = Math.round(raw / step) * step;
	const text = prefix + fmt(value, decimals);
	const widest = Math.max((prefix + fmt(from, decimals)).length, (prefix + fmt(to, decimals)).length);
	return (
		<span style={{display: 'inline-flex', alignItems: 'baseline', whiteSpace: 'nowrap', ...tabular, ...style}}>
			<span style={{display: 'inline-block', minWidth: `${widest * 0.62}em`, textAlign: 'right'}}>{text}</span>
			{suffix}
		</span>
	);
};

/* ───────────────────────── <MoneyBlock /> ───────────────────────── */

export type MoneyBlockProps = {
	/** value shown on the face */
	value: number;
	width?: number;
	height?: number;
	/** fraction of height that inflation slices off the top (visual, exaggerated for legibility) */
	sliceFrac?: number;
	/** 0 = intact, 1 = top slice removed from the body */
	cut?: number;
	/** slice fall-away: 0 = attached, 1 = fully fallen and faded */
	sliceFall?: number;
	/** node rendered beside the falling slice (e.g. −$300 counter) */
	sliceLabel?: React.ReactNode;
	/** 0..1 crimson tint (inflation beat only) */
	lossTint?: number;
	/** 0..1 emerald glow (HYSA beat) */
	growthGlow?: number;
	valueColor?: string;
};

/** The $10,000 "stack": a card with stacked-bill depth that can be sliced and re-healed. */
export const MoneyBlock: React.FC<MoneyBlockProps> = ({
	value,
	width = 560,
	height = 340,
	sliceFrac = 0.16,
	cut = 0,
	sliceFall = 0,
	sliceLabel,
	lossTint = 0,
	growthGlow = 0,
	valueColor = COLORS.white,
}) => {
	const radius = 32;
	const sliceH = height * sliceFrac;
	const cutPx = sliceH * clamp01(cut);
	const border = growthGlow > 0
		? `rgba(16,185,129,${0.25 + 0.6 * growthGlow})`
		: lossTint > 0
			? `rgba(239,68,68,${0.15 + 0.45 * lossTint})`
			: 'rgba(248,250,252,0.14)';
	const face: React.CSSProperties = {
		position: 'absolute',
		inset: 0,
		borderRadius: radius,
		background: `linear-gradient(160deg, ${COLORS.surface2} 0%, ${COLORS.surface} 70%)`,
		border: `2px solid ${border}`,
		boxShadow: [
			'0 30px 60px rgba(0,0,0,0.45)',
			growthGlow > 0 ? `0 0 ${70 * growthGlow}px rgba(16,185,129,${0.35 * growthGlow})` : '',
		].filter(Boolean).join(', '),
	};
	const showSlice = cut > 0.001 && sliceFall < 0.999;

	return (
		<div style={{position: 'relative', width, height}}>
			{/* stacked-bill depth layers */}
			{[2, 1].map((i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: 14 * i,
						right: 14 * i,
						top: 16 * i,
						height,
						borderRadius: radius,
						background: COLORS.surface,
						border: `2px solid rgba(248,250,252,${0.05 / i})`,
						clipPath: `inset(${cutPx + 16 * i}px 0 0 0 round ${radius}px)`,
					}}
				/>
			))}

			{/* body (top slice clipped away when cut) */}
			<div style={{...face, clipPath: `inset(${cutPx}px 0 0 0 round ${radius}px)`}}>
				{/* subtle sheen + hairlines like banded bills */}
				<div style={{position: 'absolute', inset: 0, borderRadius: radius, background: 'linear-gradient(115deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 40%)'}} />
				{[0.72, 0.8, 0.88].map((y) => (
					<div key={y} style={{position: 'absolute', left: 40, right: 40, top: height * y, height: 2, background: 'rgba(248,250,252,0.05)'}} />
				))}
				<div style={{position: 'absolute', inset: 0, borderRadius: radius, background: COLORS.crimson, opacity: 0.1 * lossTint}} />
				<div style={{position: 'absolute', inset: 0, borderRadius: radius, background: COLORS.emerald, opacity: 0.07 * growthGlow}} />
			</div>

			{/* face value */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					paddingTop: cutPx,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontSize: 132,
					fontWeight: 800,
					letterSpacing: -3,
					color: valueColor,
					...tabular,
				}}
			>
				{'$' + Math.round(value).toLocaleString('en-US')}
			</div>

			{/* the falling slice */}
			{showSlice && (
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 0,
						width,
						height: sliceH,
						transformOrigin: '100% 100%',
						transform: `translate(${460 * sliceFall}px, ${-30 * sliceFall + 220 * sliceFall * sliceFall}px) rotate(${14 * sliceFall}deg)`,
						opacity: 1 - clamp01((sliceFall - 0.45) / 0.55),
					}}
				>
					<div
						style={{
							...face,
							boxShadow: '0 0 40px rgba(239,68,68,0.35)',
							border: `2px solid ${COLORS.crimson}`,
							clipPath: `inset(0 0 0 0 round ${radius}px ${radius}px 6px 6px)`,
							borderRadius: `${radius}px ${radius}px 6px 6px`,
							background: 'linear-gradient(180deg, rgba(239,68,68,0.38), rgba(239,68,68,0.18))',
						}}
					/>
					{sliceLabel && (
						<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{sliceLabel}</div>
					)}
				</div>
			)}
		</div>
	);
};

/* ───────────────────────── <AccountContainer /> ───────────────────────── */

export type AccountContainerProps = {
	name: string;
	rate: string;
	accent: string;
	width: number;
	height: number;
	/** 0..1 pulsing glow strength (HYSA) */
	glow?: number;
	/** header (name + rate) opacity, lets a beat retire words without retiring the shape */
	headerOpacity?: number;
	children?: React.ReactNode;
};

/** A labeled account "vault": header row (name + rate pill) over a content area. */
export const AccountContainer: React.FC<AccountContainerProps> = ({name, rate, accent, width, height, glow = 0, headerOpacity = 1, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pulse = 0.75 + 0.25 * Math.sin((frame / fps) * Math.PI * 1.2);
	const g = glow * pulse;
	return (
		<div
			style={{
				position: 'relative',
				width,
				height,
				borderRadius: 44,
				background: glow > 0
					? `radial-gradient(120% 80% at 50% 0%, rgba(16,185,129,${0.1 * glow}) 0%, ${COLORS.surface} 60%)`
					: COLORS.surface,
				border: `2px solid ${glow > 0 ? `rgba(16,185,129,${0.35 + 0.5 * glow})` : COLORS.hairline}`,
				boxShadow: [
					'0 40px 80px rgba(0,0,0,0.5)',
					g > 0 ? `0 0 ${90 * g}px rgba(16,185,129,${0.38 * g})` : '',
					g > 0 ? `inset 0 0 ${60 * g}px rgba(16,185,129,${0.12 * g})` : '',
				].filter(Boolean).join(', '),
				overflow: 'visible',
			}}
		>
			<div
				style={{
					position: 'absolute',
					left: 48,
					right: 48,
					top: 40,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					opacity: headerOpacity,
				}}
			>
				<span style={{fontSize: 50, fontWeight: 700, color: COLORS.white, letterSpacing: -1}}>{name}</span>
				<span
					style={{
						fontSize: 42,
						fontWeight: 800,
						color: accent,
						padding: '10px 24px',
						borderRadius: 999,
						background: `${accent}1F`,
						border: `2px solid ${accent}55`,
						...tabular,
					}}
				>
					{rate}
				</span>
			</div>
			<div style={{position: 'absolute', inset: 0, top: 130}}>{children}</div>
		</div>
	);
};

/* ───────────────────────── <ComparisonSummary /> ───────────────────────── */

export type ComparisonSummaryProps = {
	/** absolute frame the card enters */
	start: number;
	left: {rate: string; amount: string};
	right: {rate: string; amount: string};
	caption?: string;
};

/** Closing side-by-side card: "$1 vs. $400". */
export const ComparisonSummary: React.FC<ComparisonSummaryProps> = ({start, left, right, caption = 'per year'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({frame: frame - start, fps, config: SPRING});
	const l = spring({frame: frame - start - 8, fps, config: SPRING});
	const r = spring({frame: frame - start - 18, fps, config: SPRING});
	const vs = spring({frame: frame - start - 13, fps, config: SPRING});
	const glow = progress(frame, start + 18, start + 60);
	const breathe = drift(frame, start, start + 180, 0.02);

	const col = (p: number, color: string, rate: string, amount: string, big: number, shadow?: string): React.ReactNode => (
		<div
			style={{
				flex: 1,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 12,
				opacity: clamp01(p),
				transform: `translateY(${(1 - p) * 50}px)`,
			}}
		>
			<span style={{fontSize: 40, fontWeight: 700, color, opacity: 0.9, ...tabular}}>{rate}</span>
			<span style={{fontSize: big, fontWeight: 900, color, letterSpacing: -4, lineHeight: 1, textShadow: shadow, ...tabular}}>{amount}</span>
		</div>
	);

	return (
		<div
			style={{
				width: 900,
				padding: '64px 40px 56px',
				borderRadius: 48,
				background: `linear-gradient(170deg, ${COLORS.surface2} 0%, ${COLORS.surface} 100%)`,
				border: `2px solid ${COLORS.hairline}`,
				boxShadow: `0 50px 100px rgba(0,0,0,0.6), 0 0 ${80 * glow}px rgba(16,185,129,${0.18 * glow})`,
				opacity: clamp01(enter),
				transform: `translateY(${(1 - enter) * 80}px) scale(${mix(0.9, 1, enter) * breathe})`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', width: '100%'}}>
				{col(l, COLORS.slate, left.rate, left.amount, 156)}
				<div
					style={{
						width: 110,
						height: 110,
						borderRadius: 999,
						border: `2px solid ${COLORS.hairline}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 38,
						fontWeight: 700,
						color: COLORS.slate,
						opacity: clamp01(vs),
						transform: `scale(${mix(0.4, 1, vs)})`,
						marginTop: 50,
					}}
				>
					vs.
				</div>
				{col(r, COLORS.emerald, right.rate, right.amount, 156, `0 0 ${50 * glow}px rgba(16,185,129,${0.55 * glow})`)}
			</div>
			<div style={{marginTop: 34, fontSize: 34, fontWeight: 600, color: COLORS.slate, letterSpacing: 4, textTransform: 'uppercase', opacity: clamp01(r)}}>
				{caption}
			</div>
		</div>
	);
};
