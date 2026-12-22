import React from 'react';
import {Img, spring, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FPS} from '../lib/theme';

/** Springy 0→1 starting at `sec` (absolute video time). */
export const usePop = () => {
	const frame = useCurrentFrame();
	return (sec: number, damping = 13) => spring({frame: frame - Math.round(sec * FPS), fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});
};

export const Icon: React.FC<{name: string; size: number}> = ({name, size}) => (
	<Img src={staticFile(`icons/${name}.svg`)} style={{width: size, height: size, display: 'block'}} />
);

/** Lab-notebook card with a strip of tape. */
export const Paper: React.FC<{children: React.ReactNode; rotate?: number; tape?: string; style?: React.CSSProperties}> = ({children, rotate = 0, tape = C.gold, style}) => (
	<div
		style={{
			position: 'relative',
			background: C.paper,
			borderRadius: 18,
			boxShadow: `0 18px 44px ${C.shadow}, 0 2px 0 ${C.line}`,
			transform: `rotate(${rotate}deg)`,
			padding: '52px 48px 44px',
			boxSizing: 'border-box',
			fontFamily: FONT,
			color: C.ink,
			...style,
		}}
	>
		<div style={{position: 'absolute', top: -18, left: '50%', width: 150, height: 38, marginLeft: -75, background: tape, opacity: 0.82, transform: 'rotate(-2deg)', borderRadius: 3}} />
		{children}
	</div>
);

/** Picks a font size so a line set in heavy Inter fits `width` over at most `lines` lines. */
export const fit = (text: string, width: number, max: number, lines = 1) => {
	const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
	const perLine = Math.max(longest, lines === 1 ? text.length : text.length / lines + longest * 0.35);
	return Math.min(max, Math.floor(width / (perLine * 0.62)));
};
