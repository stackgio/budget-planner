import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {noir} from '../theme';

/**
 * Matte black background for the `noir` look: flat #0B0D0F, a soft emerald
 * glow that can follow the hero object, a faint dot grid and a vignette.
 * Deliberately quiet — it should never compete with the type.
 */
export const NoirBg: React.FC<{glowX?: number; glowY?: number; glow?: number; grid?: number}> = ({glowX = 495, glowY = 1050, glow = 0.5, grid = 0.05}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const breathe = 1 + 0.04 * Math.sin((frame / fps) * 1.3);
	return (
		<AbsoluteFill style={{background: noir.bg}}>
			<AbsoluteFill
				style={{
					backgroundImage: `radial-gradient(rgba(255,255,255,${grid}) 1.6px, transparent 1.6px)`,
					backgroundSize: '44px 44px',
					backgroundPosition: `22px ${22 - ((frame / fps) * 6) % 44}px`,
					maskImage: 'radial-gradient(ellipse 70% 55% at 50% 50%, black 30%, transparent 100%)',
					WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 50%, black 30%, transparent 100%)',
				}}
			/>
			<AbsoluteFill
				style={{
					background: `radial-gradient(circle ${620 * breathe}px at ${glowX}px ${glowY}px, rgba(0,230,118,${0.13 * glow}) 0%, rgba(0,230,118,0) 70%)`,
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};
