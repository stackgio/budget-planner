import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EditorialBg} from '../../../story/components/Backgrounds';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, mix, prog, shake, sp} from '../../../story/lib/motion';
import {editorial as P, story} from '../../../story/theme';
import {FACTS, pctLabel, usd} from '../facts';

const COL_W = 452;
const TOP = 340;

const Chip: React.FC<{text: string; color: string; p: number; solid?: boolean}> = ({text, color, p, solid}) => (
	<div
		style={{
			display: 'inline-block',
			fontSize: 40,
			fontWeight: 900,
			padding: '6px 18px',
			borderRadius: 14,
			color: solid ? '#fff' : color,
			background: solid ? color : 'transparent',
			border: `4px solid ${color}`,
			opacity: Math.min(1, p * 1.5),
			transform: `scale(${0.6 + 0.4 * p})`,
			transformOrigin: '0 50%',
		}}
	>
		{text}
	</div>
);

const Column: React.FC<{x: number; label: string; badge?: boolean; value: number; chip: React.ReactNode; total: React.ReactNode; danger?: boolean; shakeXY?: {x: number; y: number}}> = ({x, label, badge, value, chip, total, danger, shakeXY}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: TOP,
			width: COL_W,
			height: 680,
			borderRadius: 34,
			background: P.paper,
			border: `4px solid ${danger ? P.danger : P.line}`,
			boxShadow: `0 24px 50px ${P.shadow}`,
			padding: '34px 30px',
			boxSizing: 'border-box',
			transform: shakeXY ? `translate(${shakeXY.x}px, ${shakeXY.y}px)` : undefined,
		}}
	>
		<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
			{badge && <div style={{background: P.danger, color: '#fff', fontSize: 30, fontWeight: 900, padding: '4px 14px', borderRadius: 10}}>3x</div>}
			<div style={{fontSize: 32, fontWeight: 900, letterSpacing: 4, color: P.muted}}>{label}</div>
		</div>
		<div style={{marginTop: 60}}>
			<div style={{opacity: value > 0 ? 1 : 0}}>
				<div style={{fontSize: 104, fontWeight: 900, color: P.ink, letterSpacing: -4, fontVariantNumeric: 'tabular-nums', lineHeight: 1.08}}>{usd(value)}</div>
			</div>
		</div>
		<div style={{marginTop: 30, height: 70}}>{chip}</div>
		<div style={{position: 'absolute', left: 30, right: 30, top: 380, height: 120}}>
			<div style={{fontSize: 24, fontWeight: 800, letterSpacing: 3, color: P.muted}}>VS. $10,000 START</div>
			<div style={{position: 'relative', marginTop: 14, height: 44, borderRadius: 12, background: P.bg2, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, (value / 12000) * 100)}%`, background: value >= 10000 ? P.accent : P.danger, borderRadius: 12}} />
			</div>
			<div style={{position: 'absolute', left: `${(10000 / 12000) * 100}%`, top: 30, width: 5, height: 70, background: P.ink, borderRadius: 3}} />
		</div>
		<div style={{position: 'absolute', left: 30, bottom: 34}}>{total}</div>
	</div>
);

/**
 * WALK — day 1 up 5%, day 2 down 5%. Both columns keep score.
 * Viewer learns: after one up-and-down, the market is nearly flat but the 3x fund is already down 2.25%.
 */
export const BodyScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tStart = cue('L7', '10,000');
	const tUp = cue('L8', 'up');
	const tFundUp = cue('L9', 'up');
	const tDown = cue('L10', 'drops');
	const tFundDown = cue('L11', 'drops');
	const tQuarter = cue('L12', 'quarter');
	const tOver = cue('L13', 'down');

	const s0 = prog(frame, tStart - 4, 14, E.out);
	const m1 = prog(frame, tUp, 12, E.out);
	const f1 = prog(frame, tFundUp, 12, E.out);
	const m2 = prog(frame, tDown + 4, 12, E.out);
	const f2 = prog(frame, tFundDown + 4, 12, E.out);
	const S = FACTS.start.value;
	const market = mix(mix(mix(0, S, s0), FACTS.day1Market.value, m1), FACTS.day2Market.value, m2);
	const fund = mix(mix(mix(0, S, s0), FACTS.day1Fund.value, f1), FACTS.day2Fund.value, f2);
	const day2 = frame >= tDown - 6;
	const dayP = sp(frame, fps, day2 ? tDown - 6 : 0, 'snappy');
	const mv = FACTS.move.value;
	const lev = FACTS.lev.value;

	const mChip = day2 ? <Chip text={pctLabel(-mv, 0)} color={P.danger} p={sp(frame, fps, tDown, 'bouncy')} /> : <Chip text={pctLabel(mv, 0)} color={P.accent} p={sp(frame, fps, tUp, 'bouncy')} />;
	const fChip = frame >= tFundDown - 2 ? <Chip text={pctLabel(-mv * lev, 0)} color={P.danger} p={sp(frame, fps, tFundDown, 'bouncy')} /> : <Chip text={pctLabel(mv * lev, 0)} color={P.accent} p={sp(frame, fps, tFundUp, 'bouncy')} />;
	const fundHit = shake(frame, tOver + 4, 10, 14);

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<EditorialBg tint="#FAFAF7" />
			<div style={{position: 'absolute', left: story.safe.left, top: story.safe.top + 30, fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted}}>
				EXAMPLE · $10,000 EACH
			</div>
			<div
				style={{
					position: 'absolute',
					right: story.safe.left,
					top: story.safe.top + 14,
					background: P.ink,
					color: P.bg,
					fontSize: 40,
					fontWeight: 900,
					letterSpacing: 3,
					padding: '8px 24px',
					borderRadius: 16,
					opacity: Math.min(1, s0 * 2),
					transform: `translateY(${(1 - dayP) * -16}px)`,
				}}
			>
				DAY {day2 ? 2 : 1}
			</div>

			<Column
				x={story.safe.left}
				label="MARKET"
				value={market}
				chip={frame >= tUp - 2 ? mChip : null}
				total={<Chip text={`${pctLabel(FACTS.day2MarketPct.value, 2)} TOTAL`} color={P.muted} p={sp(frame, fps, tQuarter, 'bouncy')} />}
			/>
			<Column
				x={1080 - story.safe.left - COL_W}
				label="FUND"
				badge
				danger={frame >= tOver}
				value={fund}
				chip={frame >= tFundUp - 2 ? fChip : null}
				total={<Chip text={`${pctLabel(FACTS.day2FundPct.value, 2)} TOTAL`} color={P.danger} solid p={sp(frame, fps, tOver, 'bouncy')} />}
				shakeXY={fundHit}
			/>

			<div style={{position: 'absolute', left: story.safe.left, right: story.safe.left, top: 1110, textAlign: 'center', fontSize: 48, fontWeight: 800, color: P.body, opacity: sp(frame, fps, tOver + 10, 'smooth')}}>
				Up, then down… and you're behind.
			</div>

			<Sfx at={tStart - 4} name="cash" volume={0.3} />
			<Sfx at={tUp} name="tick" volume={0.35} />
			<Sfx at={tFundUp} name="tick" volume={0.35} />
			<Sfx at={tDown} name="click" volume={0.35} />
			<Sfx at={tFundDown} name="click" volume={0.35} />
			<Sfx at={tOver + 4} name="thud" volume={0.4} />
		</AbsoluteFill>
	);
};
