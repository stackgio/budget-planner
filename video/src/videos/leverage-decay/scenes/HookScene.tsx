import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EditorialBg} from '../../../story/components/Backgrounds';
import {Camera} from '../../../story/components/Camera';
import {Sfx} from '../../../story/components/Chrome';
import {KineticText} from '../../../story/components/KineticText';
import {Marcus} from '../../../story/components/Marcus';
import {useCues} from '../../../story/lib/cues';
import {E, kf, shake, sp} from '../../../story/lib/motion';
import {editorial as P, story} from '../../../story/theme';
import {FACTS, pctLabel} from '../facts';

const CARD_W = 452;
const CARD_TOP = 330;

const Card: React.FC<{x: number; label: string; badge?: string; value: string; color: string; pulse: number; tone: 'ink' | 'danger'}> = ({x, label, badge, value, color, pulse, tone}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: CARD_TOP,
			width: CARD_W,
			height: 380,
			borderRadius: 34,
			background: P.paper,
			boxShadow: `0 24px 50px ${P.shadow}`,
			border: tone === 'danger' ? `4px solid ${P.danger}` : `4px solid ${P.line}`,
			padding: '34px 36px',
			boxSizing: 'border-box',
			transform: `scale(${1 + 0.06 * pulse})`,
		}}
	>
		<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
			{badge && <div style={{background: P.danger, color: '#fff', fontSize: 30, fontWeight: 900, padding: '4px 14px', borderRadius: 10}}>{badge}</div>}
			<div style={{fontSize: 32, fontWeight: 900, letterSpacing: 4, color: P.muted}}>{label}</div>
		</div>
		<div style={{fontSize: 124, fontWeight: 900, letterSpacing: -5, color, marginTop: 70, fontVariantNumeric: 'tabular-nums'}}>{value}</div>
	</div>
);

/**
 * HOOK — "The market fell 2.5%. This fund fell 20. Same stocks, same month."
 * Viewer feels: "wait, how?" Two numbers that shouldn't belong together, readable on frame 0.
 */
export const HookScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tMarket = cue('L1', '2.5%');
	const t20 = cue('L2', '20');
	const tSame = cue('L3', 'same');
	const pulseL = kf(frame, [tMarket, tMarket + 8, tMarket + 22], [0, 1, 0], E.inOut);
	const slam = sp(frame, fps, t20 - 2, 'heavy');
	const pulseR = (1 - slam) * 0.6 + kf(frame, [t20, t20 + 10, t20 + 30], [0, 1, 0], E.inOut);
	const hit = shake(frame, t20 + 2, 12, 16);
	const sameIn = sp(frame, fps, tSame, 'snappy');

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<EditorialBg />
			<Camera
				keys={[
					{at: 0, zoom: 1.0},
					{at: t20 - 4, zoom: 1.0},
					{at: t20 + 14, zoom: 1.05, x: 600, y: 700},
					{at: tSame, zoom: 1.05, x: 600, y: 700},
					{at: tSame + 18, zoom: 1, x: 540, y: 960},
				]}
				shakeX={hit.x}
				shakeY={hit.y}
			>
				<div style={{position: 'absolute', left: story.safe.left, top: story.safe.top + 30, fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted}}>
					EXAMPLE · ONE MONTH
				</div>
				<Card x={story.safe.left} label="THE MARKET" value={pctLabel(FACTS.endMarketPct.value)} color={P.ink} pulse={pulseL} tone="ink" />
				<Card x={1080 - story.safe.left - CARD_W} badge="3x" label="FUND" value={`${pctLabel(FACTS.endFundPct.value, 0)}`} color={P.danger} pulse={pulseR} tone="danger" />

				{/* "same stocks, same month": an equals sign bridges the two cards */}
				<div
					style={{
						position: 'absolute',
						left: 540 - 44,
						top: CARD_TOP + 150,
						width: 88,
						height: 88,
						borderRadius: 44,
						background: P.ink,
						color: P.bg,
						fontSize: 64,
						fontWeight: 900,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						transform: `scale(${sameIn})`,
					}}
				>
					=
				</div>
				<div style={{position: 'absolute', left: story.safe.left, right: story.safe.left, top: 770}}>
					<KineticText text="SAME STOCKS. SAME MONTH." at={tSame} mode="rise" fontSize={58} color={P.ink} colors={{SAME: P.accent}} align="center" stagger={3} />
				</div>

				<Marcus
					x={540}
					y={story.ground}
					scale={1.0}
					seed={3}
					track={[
						{at: 0, pose: 'idle', face: 'curious'},
						{at: t20 - 2, pose: 'shock', face: 'shock', spring: 'bouncy'},
						{at: tSame + 6, pose: 'think', face: 'focused'},
					]}
				/>
			</Camera>
			<Sfx at={t20} name="thud" volume={0.45} />
			<Sfx at={tSame} name="pop" volume={0.3} />
		</AbsoluteFill>
	);
};
