import React from 'react';
import {AbsoluteFill} from 'remotion';
import {NumberCounter} from '../../story/components/NumberCounter';
import {mix} from '../../story/lib/motion';
import type {Palette} from '../../story/theme';
import {story} from '../../story/theme';
import type {Alloc} from './facts';

/* ── Emerald-dark look (this video's own palette, per creator brief) ─────── */
export const C = {
	bg: '#090D0B',
	panel: 'rgba(255,255,255,0.035)',
	panelHi: 'rgba(16,185,129,0.08)',
	border: 'rgba(52,211,153,0.22)',
	borderHi: 'rgba(52,211,153,0.55)',
	emerald: '#10B981',
	mint: '#34D399',
	deep: '#065F46',
	white: '#F4F7F5',
	body: '#C9D4CE',
	muted: '#7E8F86',
	line: 'rgba(255,255,255,0.08)',
	amber: '#F5B83D',
	amberSoft: 'rgba(245,184,61,0.14)',
};
/** Palette for the shared shell (base background / captions if ever enabled). */
export const emeraldDark: Palette = {
	name: 'cinematic',
	bg: C.bg,
	bg2: '#0E1411',
	paper: '#111815',
	ink: C.white,
	body: C.body,
	muted: C.muted,
	line: '#1C2621',
	accent: C.emerald,
	accentDeep: C.deep,
	accentSoft: 'rgba(16,185,129,0.16)',
	danger: '#FF5B48',
	dangerSoft: 'rgba(255,91,72,0.14)',
	gold: C.amber,
	shadow: 'rgba(0,0,0,0.6)',
};

/* ── Safe-zone geometry (top 14% = 269, bottom 22% → content ≤ 1498, right 12% → x ≤ 950) ── */
export const G = {
	x: 130,
	w: 820, // 130 → 950: centred (equal 130px margins), right edge stays clear of the right 12% UI zone
	headerY: 286,
	tracker: {y: 334, h: 124, gap: 14},
	card: {y: 500, h: 950}, // 500 → 1450
};
export type Rect = {x: number; y: number; w: number; h: number};
export const slotW = (G.w - 3 * G.tracker.gap) / 4;
export const trackerRect = (i: number): Rect => ({x: G.x + i * (slotW + G.tracker.gap), y: G.tracker.y, w: slotW, h: G.tracker.h});
export const cardRect: Rect = {x: G.x, y: G.card.y, w: G.w, h: G.card.h};
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t)});
export const fmt$ = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/* ── Background: matte charcoal, soft emerald key light, faint grid, vignette ── */
export const EmeraldBg: React.FC<{glowX?: number; glowY?: number; glow?: number; amber?: number}> = ({glowX = 540, glowY = 760, glow = 1, amber = 0}) => (
	<AbsoluteFill style={{background: C.bg}}>
		<AbsoluteFill
			style={{
				backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
				backgroundSize: '90px 90px',
				opacity: 0.35,
				maskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%, black 20%, transparent 80%)',
				WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%, black 20%, transparent 80%)',
			}}
		/>
		<AbsoluteFill style={{background: `radial-gradient(circle 760px at ${glowX}px ${glowY}px, rgba(16,185,129,${0.16 * glow}), transparent 70%)`}} />
		{amber > 0 && <AbsoluteFill style={{background: `radial-gradient(circle 700px at ${glowX}px ${glowY}px, rgba(245,184,61,${0.13 * amber}), transparent 70%)`}} />}
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)'}} />
	</AbsoluteFill>
);

/* ── Glass panel ─────────────────────────────────────────────────────────── */
export const glass = (hi = 0, accent = C.mint): React.CSSProperties => ({
	background: `linear-gradient(160deg, rgba(255,255,255,${0.06 + 0.03 * hi}) 0%, rgba(255,255,255,0.02) 45%, rgba(16,185,129,${0.04 + 0.06 * hi}) 100%)`,
	border: `2px solid ${hi > 0 ? hexA(accent, 0.25 + 0.4 * hi) : C.border}`,
	boxShadow: `0 30px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08), 0 0 ${60 * hi}px ${hexA(accent, 0.22 * hi)}`,
	});
export const hexA = (hex: string, a: number) => {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
};

/* ── Warning triangle (SVG, no emoji font needed) ───────────────────────── */
export const WarnIcon: React.FC<{size: number; color?: string}> = ({size, color = C.amber}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none'}}>
		<path d="M12 2.5 L23 21.5 H1 Z" fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
		<rect x={11} y={8.5} width={2} height={7} rx={1} fill={C.bg} />
		<circle cx={12} cy={18.2} r={1.25} fill={C.bg} />
	</svg>
);
export const CheckIcon: React.FC<{size: number; color?: string; draw?: number}> = ({size, color = C.mint, draw = 1}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none'}}>
		<path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
	</svg>
);

/* ── Allocation slot (hook row → tracker chip → recap grid cell) ─────────── */
export type SlotState = {
	/** 0 = amount face, 1 = ticker face (rotateY flip) */
	flip: number;
	/** 0..1 active glow (its card is on screen) */
	active?: number;
	/** 0..1 check mark (card folded back in) */
	done?: number;
	/** 1 = mystery "?" face (ETF not named yet), 0 = ticker revealed */
	locked?: number;
	/** 0..1 amber highlight */
	amber?: number;
	/** 0..1 entrance */
	appear?: number;
	/** count-up of the amount on the amount face (0..1) */
	count?: number;
};
export const Slot: React.FC<{a: Alloc; i: number; pctVal: number; rect: Rect; s: SlotState}> = ({a, i, pctVal, rect, s}) => {
	const {x, y, w, h} = rect;
	const appear = s.appear ?? 1;
	const active = s.active ?? 0;
	const amber = s.amber ?? 0;
	const locked = s.locked ?? 0;
	const accent = amber > 0.5 ? C.amber : C.mint;
	/** mystery slots: #4 is amber (the tease), the others emerald */
	const lockCol = i === 3 ? C.amber : C.mint;
	const tick = Math.min(h * 0.34, w * 0.25);
	const amt = Math.max(24, Math.min(h * 0.2, w * 0.17));
	const showPct = Math.max(0, Math.min(1, (h - 170) / 60));
	// settled faces render flat (no 3D layer → crisp text); 3D only mid-flip
	const flat = s.flip < 0.002 ? 'a' : s.flip > 0.998 ? 'b' : null;
	const rot = flat === 'b' ? 0 : flat === 'a' ? 0 : s.flip * 180;
	const face: React.CSSProperties = {
		position: 'absolute',
		inset: 0,
		borderRadius: Math.min(28, h * 0.16),
		backfaceVisibility: 'hidden',
		WebkitBackfaceVisibility: 'hidden',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: h * 0.03,
		overflow: 'hidden',
	};
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				perspective: 1400,
				opacity: appear,
				transform: `translateY(${(1 - appear) * 40}px) scale(${0.85 + 0.15 * appear})`,
			}}
		>
			<div style={{position: 'absolute', inset: 0, transformStyle: flat ? undefined : 'preserve-3d', transform: flat ? undefined : `rotateY(${rot}deg)`}}>
				{/* amount face */}
				<div style={{...face, ...glass(active, accent), display: flat === 'b' ? 'none' : 'flex'}}>
					<NumberCounter value={a.amount * (s.count ?? 1)} fontSize={Math.min(h * 0.3, w * 0.24)} color={C.white} roll />
					<div style={{fontSize: Math.max(24, amt * 0.8), fontWeight: 800, color: C.mint, letterSpacing: 1}}>{pctVal}%</div>
				</div>
				{/* ticker face (or locked #4) */}
				<div style={{...face, transform: flat ? undefined : 'rotateY(180deg)', display: flat === 'a' ? 'none' : 'flex', ...glass(Math.max(active, amber * 0.8), accent), background: locked > 0.5 ? `linear-gradient(160deg, ${hexA(lockCol, 0.13)}, rgba(255,255,255,0.02))` : glass(active, accent).background}}>
					{locked > 0.5 ? (
						<>
							<div style={{fontSize: tick * 1.05, fontWeight: 900, color: lockCol, lineHeight: 1}}>?</div>
							<div style={{fontSize: Math.max(24, amt * 0.9), fontWeight: 800, color: lockCol, letterSpacing: 1, whiteSpace: 'nowrap'}}>
								<span style={{opacity: 0.6}}>#{i + 1}</span> {fmt$(a.amount)}
							</div>
						</>
					) : (
						<>
							<div style={{fontSize: tick, fontWeight: 900, color: C.white, letterSpacing: -1, lineHeight: 1}}>{a.ticker}</div>
							<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
								<div style={{fontSize: amt, fontWeight: 800, color: accent, lineHeight: 1}}>{fmt$(a.amount)}</div>
								{showPct > 0 && (
									<div style={{fontSize: amt * 0.62, fontWeight: 800, color: C.bg, background: accent, borderRadius: 99, padding: `${amt * 0.12}px ${amt * 0.3}px`, opacity: showPct}}>
										{pctVal}%
									</div>
								)}
							</div>
						</>
					)}
					{(s.done ?? 0) > 0 && (
						<div style={{position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: 99, background: hexA(C.emerald, 0.2), display: 'grid', placeItems: 'center', opacity: s.done}}>
							<CheckIcon size={22} draw={s.done} />
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

/* ── Donut showing the share of $1,000 ─────────────────────────────────── */
export const Donut: React.FC<{size: number; pct: number; fill: number; color?: string}> = ({size, pct, fill, color = C.mint}) => {
	const r = size / 2 - 12;
	const c = 2 * Math.PI * r;
	const p = (pct / 100) * fill;
	return (
		<div style={{position: 'relative', width: size, height: size, flex: 'none'}}>
			<svg width={size} height={size} style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}>
				<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth={18} />
				<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} style={{filter: `drop-shadow(0 0 10px ${hexA(color, 0.5)})`}} />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: story.font}}>
				<div style={{textAlign: 'center', lineHeight: 1}}>
					<div style={{fontSize: size * 0.27, fontWeight: 900, color: fill < 0.01 ? C.muted : C.white}}>{fill < 0.01 ? '?' : `${Math.round(pct * fill)}%`}</div>
					<div style={{fontSize: 24, fontWeight: 700, color: C.muted, letterSpacing: 2, marginTop: 6}}>OF $1K</div>
				</div>
			</div>
		</div>
	);
};

/* ── Bullet line ──────────────────────────────────────────────────────── */
export const Bullet: React.FC<{text: string; p: number; color?: string}> = ({text, p, color = C.mint}) => (
	<div style={{display: 'flex', alignItems: 'flex-start', gap: 20, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -36}px)`}}>
		<div style={{width: 44, height: 44, borderRadius: 12, background: hexA(color, 0.16), border: `2px solid ${hexA(color, 0.5)}`, display: 'grid', placeItems: 'center', flex: 'none', marginTop: 4}}>
			<CheckIcon size={30} color={color} draw={Math.min(1, p * 1.4)} />
		</div>
		<div style={{fontSize: 44, fontWeight: 800, color: C.white, lineHeight: 1.18, letterSpacing: -0.3}}>{text}</div>
	</div>
);
