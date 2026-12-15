import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {wobble} from '../../story/lib/motion';
import {story, type Palette} from '../../story/theme';

/** Obsidian finance palette (creator brief). */
export const C = {
	bg: '#0B0D10',
	grid: '#161B22',
	card: '#12161D',
	cardBorder: '#1E293B',
	white: '#FFFFFF',
	slate: '#94A3B8',
	emerald: '#10B981',
	emeraldDeep: '#059669',
	steel: '#64748B',
	amber: '#F59E0B',
	red: '#EF4444',
} as const;

/** Palette object for NarratedVideo (base background + caption fallback). */
export const obsidian: Palette = {
	name: 'cinematic',
	bg: C.bg,
	bg2: C.card,
	paper: C.card,
	ink: C.white,
	body: '#CBD5E1',
	muted: C.slate,
	line: C.cardBorder,
	accent: C.emerald,
	accentDeep: C.emeraldDeep,
	accentSoft: 'rgba(16,185,129,0.15)',
	danger: C.red,
	dangerSoft: 'rgba(239,68,68,0.14)',
	gold: C.amber,
	shadow: 'rgba(0,0,0,0.6)',
};

/** Strict cross-platform safe zone (TikTok / Reels / FB Reels / Shorts). */
export const SAFE = {x0: 90, x1: 990, y0: 240, y1: 1500} as const;
export const FONT = story.font;

/** Matte obsidian with faint grid and a slow, subtle radial glow. */
export const ObsidianBg: React.FC<{glowX?: number; glowY?: number; glow?: string}> = ({glowX = 540, glowY = 760, glow = 'rgba(16,185,129,0.10)'}) => {
	const frame = useCurrentFrame();
	const gx = glowX + wobble(frame, 1, 0.6, 40);
	const gy = glowY + wobble(frame, 4, 0.6, 30);
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<AbsoluteFill
				style={{
					backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
					backgroundSize: '90px 90px',
					backgroundPosition: '0 0',
					opacity: 0.85,
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(900px 900px at ${gx}px ${gy}px, ${glow}, transparent 70%)`}} />
			<AbsoluteFill style={{background: 'radial-gradient(1400px 1700px at 540px 900px, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};

/** Rounded pill (badges, ticker chips). */
export const Pill: React.FC<{children: React.ReactNode; bg?: string; border?: string; color?: string; fontSize?: number; style?: React.CSSProperties}> = ({
	children,
	bg = C.card,
	border = C.emerald,
	color = C.white,
	fontSize = 28,
	style,
}) => (
	<div
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			gap: 12,
			padding: `${fontSize * 0.42}px ${fontSize * 0.9}px`,
			borderRadius: 999,
			background: bg,
			border: `2px solid ${border}`,
			color,
			fontSize,
			fontWeight: 800,
			letterSpacing: 2.5,
			lineHeight: 1,
			whiteSpace: 'nowrap',
			...style,
		}}
	>
		{children}
	</div>
);

/** Persistent compliance banner, centred on y = 1460 (bottom of the safe zone). */
export const Disclaimer: React.FC<{opacity?: number}> = ({opacity = 1}) => (
	<div style={{position: 'absolute', left: SAFE.x0, right: 1080 - SAFE.x1, top: 1460 - 26, height: 52, display: 'flex', justifyContent: 'center', opacity}}>
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				padding: '0 26px',
				borderRadius: 14,
				background: 'rgba(18,22,29,0.92)',
				border: `1px solid ${C.cardBorder}`,
				color: C.slate,
				fontFamily: FONT,
				fontSize: 24,
				fontWeight: 700,
				letterSpacing: 0.5,
			}}
		>
			Educational purposes only. Not financial advice.
		</div>
	</div>
);
