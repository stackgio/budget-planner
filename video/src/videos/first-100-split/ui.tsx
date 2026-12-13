import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {cinematic, type Palette} from '../../story/theme';

/** Dark luxury / emerald look for this video (creator brief). */
export const P: Palette = {
	...cinematic,
	bg: '#090D0B',
	bg2: '#0E1512',
	paper: '#0F1714',
	ink: '#FFFFFF',
	body: '#D5DED9',
	muted: '#7E8F87',
	line: 'rgba(52,211,153,0.18)',
	accent: '#34D399',
	accentDeep: '#10B981',
	accentSoft: 'rgba(16,185,129,0.16)',
	gold: '#F5B83D',
};

/** Safe zone: top 14%, bottom 22%, right 12% kept clear of dense text. */
export const SAFE = {top: 269, bottom: 1498, left: 80, right: 940};
export const COL_W = SAFE.right - SAFE.left;
export const CX = SAFE.left + COL_W / 2;

export const Bg: React.FC<{glowX?: number; glowY?: number; glow?: number}> = ({glowX = CX, glowY = 900, glow = 1}) => {
	const frame = useCurrentFrame();
	const drift = Math.sin(frame / 140) * 30;
	return (
		<AbsoluteFill style={{background: P.bg}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(900px 900px at ${glowX + drift}px ${glowY}px, rgba(16,185,129,${0.16 * glow}), rgba(16,185,129,0) 70%)`,
				}}
			/>
			{/* fine grid, barely there */}
			<AbsoluteFill
				style={{
					backgroundImage:
						'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
					backgroundSize: '72px 72px',
					maskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 75%)',
					WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 75%)',
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};

/** Glass card surface. */
export const glass = (hi = 0): React.CSSProperties => ({
	background: `linear-gradient(160deg, rgba(255,255,255,${0.075 + hi * 0.03}) 0%, rgba(255,255,255,0.025) 45%, rgba(16,185,129,${0.05 + hi * 0.07}) 100%), ${P.paper}`,
	border: `2px solid rgba(52,211,153,${0.22 + hi * 0.5})`,
	boxShadow: `0 30px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)${hi ? `, 0 0 ${60 * hi}px rgba(16,185,129,${0.35 * hi})` : ''}`,
	borderRadius: 36,
});

export const Check: React.FC<{size?: number}> = ({size = 46}) => (
	<svg width={size} height={size} viewBox="0 0 46 46" style={{flex: 'none'}}>
		<circle cx="23" cy="23" r="22" fill="rgba(16,185,129,0.18)" stroke={P.accentDeep} strokeWidth="2" />
		<path d="M13 23.5 L20 30 L33 16" fill="none" stroke={P.accent} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = P.muted, size = 26, style}) => (
	<div style={{fontSize: size, fontWeight: 800, letterSpacing: 4, textTransform: 'uppercase', color, ...style}}>{children}</div>
);
