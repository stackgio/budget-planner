import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {E, kf, sp} from '../../story/lib/motion';
import {noir as P, story} from '../../story/theme';

/**
 * Layout for this video (1080×1920), centred on the frame (x = 540).
 * Bands: headline 200–580 · hero 620–1390 · captions from 1430 (standard band).
 */
export const L = {
	cx: 540,
	left: 72,
	right: 1008,
	width: 936,
	headTop: 200,
	heroTop: 620,
	heroBottom: 1390,
};

/** seconds → frames at the composition fps */
export const useSec = () => {
	const {fps} = useVideoConfig();
	return (s: number) => Math.round(s * fps);
};

export const font = story.font;

export const glow = (a = 0.55, r = 36) => `0 0 ${r}px rgba(0,230,118,${a}), 0 0 ${r / 3}px rgba(0,230,118,${a * 0.8})`;

/** Small uppercase label chip. */
export const Chip: React.FC<{children: React.ReactNode; tone?: 'muted' | 'accent' | 'ink'; style?: React.CSSProperties; size?: number}> = ({children, tone = 'muted', style, size = 28}) => {
	const c = tone === 'accent' ? P.accent : tone === 'ink' ? P.ink : P.muted;
	return (
		<div
			style={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: 10,
				padding: `${size * 0.35}px ${size * 0.75}px`,
				borderRadius: 999,
				border: `2px solid ${tone === 'accent' ? 'rgba(0,230,118,0.55)' : 'rgba(156,163,175,0.35)'}`,
				background: tone === 'accent' ? 'rgba(0,230,118,0.10)' : 'rgba(255,255,255,0.04)',
				color: c,
				fontFamily: font,
				fontSize: size,
				fontWeight: 800,
				letterSpacing: size * 0.12,
				textTransform: 'uppercase',
				whiteSpace: 'nowrap',
				...style,
			}}
		>
			{children}
		</div>
	);
};

/** "EXAMPLE" tag for hypothetical numbers. */
export const ExampleTag: React.FC<{at?: number; style?: React.CSSProperties}> = ({at = 0, style}) => {
	const frame = useCurrentFrame();
	const sec = useSec();
	const p = kf(frame, [at, at + sec(0.3)], [0, 1], E.out);
	return (
		<div style={{position: 'absolute', opacity: p, transform: `translateY(${(1 - p) * -12}px)`, ...style}}>
			<Chip size={24}>Example</Chip>
		</div>
	);
};

/** Simple camera push around a focus point. keys: [frame, zoom]. */
export const Push: React.FC<{keys: [number, number][]; x?: number; y?: number; children: React.ReactNode}> = ({keys, x = L.cx, y = 1100, children}) => {
	const frame = useCurrentFrame();
	const z = keys.length < 2 ? (keys[0]?.[1] ?? 1) : kf(frame, keys.map((k) => k[0]), keys.map((k) => k[1]), E.inOut);
	return <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${x}px ${y}px`}}>{children}</div>;
};

// ── icons (simple line art, palette-aware) ─────────────────────────────

export const CheckIcon: React.FC<{size: number; draw?: number; color?: string}> = ({size, draw = 1, color = P.bg}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<path d="M27 52 L44 68 L74 35" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
	</svg>
);

export const ArrowUp: React.FC<{size: number; color?: string}> = ({size, color = P.accent}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<path d="M50 86 V18 M22 44 L50 16 L78 44" fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export const LockIcon: React.FC<{size: number; open?: number; color?: string}> = ({size, open = 0, color = P.muted}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
		<g transform={`translate(${open * 18} ${-open * 14}) rotate(${open * 28} 70 40)`}>
			<path d="M30 46 V32 a20 20 0 0 1 40 0 V46" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
		</g>
		<rect x={18} y={44} width={64} height={46} rx={10} fill={color} />
		<circle cx={50} cy={64} r={6} fill={P.bg} />
		<rect x={47} y={64} width={6} height={13} rx={3} fill={P.bg} />
	</svg>
);

/** Takeout bag with folded top and handles. */
export const BagIcon: React.FC<{w: number}> = ({w}) => (
	<svg width={w} height={w * 1.15} viewBox="0 0 200 230">
		<path d="M70 52 Q70 18 100 18 Q130 18 130 52" fill="none" stroke="#C9CDD3" strokeWidth={9} strokeLinecap="round" />
		<path d="M30 60 H170 L160 220 H40 Z" fill="#E7E2D6" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
		<path d="M30 60 H170 L166 84 H34 Z" fill="#CFC8B8" />
		<path d="M64 125 q36 26 72 0" fill="none" stroke="#9C9381" strokeWidth={8} strokeLinecap="round" />
		<circle cx={80} cy={112} r={6} fill="#9C9381" />
		<circle cx={120} cy={112} r={6} fill="#9C9381" />
	</svg>
);

export const BookmarkIcon: React.FC<{size: number; fill?: number}> = ({size, fill = 0}) => (
	<svg width={size} height={size * 1.25} viewBox="0 0 80 100">
		<defs>
			<clipPath id="bm-clip">
				<path d="M12 8 H68 a6 6 0 0 1 6 6 V92 L40 70 L6 92 V14 a6 6 0 0 1 6 -6 Z" />
			</clipPath>
		</defs>
		<rect x={0} y={100 - 100 * fill} width={80} height={100} fill={P.accent} clipPath="url(#bm-clip)" />
		<path d="M12 8 H68 a6 6 0 0 1 6 6 V92 L40 70 L6 92 V14 a6 6 0 0 1 6 -6 Z" fill="none" stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
	</svg>
);

/** Masked rise-in / rise-out text line. Pass a negative `at` to be fully visible on frame 0. */
export const Rise: React.FC<{at: number; exitAt?: number; children: React.ReactNode; style?: React.CSSProperties; spring?: 'snappy' | 'bouncy' | 'heavy'}> = ({at, exitAt, children, style, spring = 'snappy'}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = sp(frame, fps, at, spring);
	const out = exitAt === undefined ? 0 : sp(frame, fps, exitAt, 'snappy');
	return (
		<div style={{overflow: 'hidden', paddingBottom: 6, ...style}}>
			<div style={{transform: `translateY(${(1 - p) * 112 - out * 112}%)`}}>{children}</div>
		</div>
	);
};
