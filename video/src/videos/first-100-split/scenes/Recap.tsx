import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../story/components/Chrome';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {useCues} from '../../../story/lib/cues';
import {sp} from '../../../story/lib/motion';
import {story} from '../../../story/theme';
import {FACTS} from '../facts';
import {Bg, COL_W, glass, Label, P, SAFE} from '../ui';

const FUNDS = FACTS.funds;
const GAP = 22;
const CELL_W = (COL_W - GAP) / 2;
const CELL_H = 300;
const GRID_Y = 430;

/** RECAP — the four cards land in a 2x2 grid, total badge, closing line, disclaimer. */
export const Recap: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const s = (sec: number) => Math.round(sec * fps);
	const tStart = cue('L10', undefined, -0.12);
	const tSmall = cue('L10', 'starting');
	const tCons = cue('L10', 'consistently');
	const badge = sp(frame, fps, s(0.05), 'bouncy');
	const total = FACTS.total.value * Math.min(1, sp(frame, fps, s(0.15), 'heavy'));
	const line1 = sp(frame, fps, tSmall, 'snappy');
	const line2 = sp(frame, fps, tCons, 'snappy');
	const foot = sp(frame, fps, tSmall + s(0.6), 'smooth');
	return (
		<AbsoluteFill style={{fontFamily: story.font, color: P.ink}}>
			<Bg glowY={760} />
			<Sequence name="B19 RECAP grid" from={Math.max(0, tStart)} durationInFrames={1} layout="none"><></></Sequence>
			<Sequence name="B20 Start small" from={tSmall} durationInFrames={1} layout="none"><></></Sequence>
			<Sequence name="B21 Stay consistent" from={tCons} durationInFrames={1} layout="none"><></></Sequence>

			{/* TOTAL BADGE */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: SAFE.top + 20, display: 'flex', justifyContent: 'center', opacity: Math.min(1, badge * 2), transform: `scale(${0.7 + 0.3 * badge})`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 4, padding: '18px 44px', borderRadius: 999, background: P.accentDeep, boxShadow: '0 0 60px rgba(16,185,129,0.45)', color: '#04140D', fontSize: 62, fontWeight: 900, letterSpacing: 1}}>
					<NumberCounter value={total} fontSize={62} color="#04140D" roll={false} />
					<span style={{marginLeft: 16}}>SPLIT</span>
				</div>
			</div>

			{/* 2x2 GRID */}
			<div style={{position: 'absolute', inset: 0, perspective: 2000}}>
				{FUNDS.map((f, i) => {
					const a = sp(frame, fps, s(0.08) + i * s(0.09), {damping: 14, stiffness: 140, mass: 0.85});
					const x = SAFE.left + (i % 2) * (CELL_W + GAP);
					const y = GRID_Y + Math.floor(i / 2) * (CELL_H + GAP);
					return (
						<div key={f.ticker} style={{position: 'absolute', left: x, top: y, width: CELL_W, height: CELL_H, ...glass(i === 3 ? 0.5 : 0.15), padding: '30px 34px', display: 'flex', flexDirection: 'column',
							opacity: Math.min(1, a * 2), transform: `rotateY(${(1 - a) * 90}deg) scale(${0.9 + 0.1 * a})`}}>
							<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
								<Label size={24} color={i === 3 ? P.gold : P.muted}>{i === 3 ? '⚠️ #4' : `#${i + 1}`}</Label>
								<span style={{fontSize: 28, fontWeight: 900, color: P.accent}}>{f.pct}%</span>
							</div>
							<div style={{fontSize: 92, fontWeight: 900, letterSpacing: -3, lineHeight: 1, marginTop: 20}}>{f.ticker}</div>
							<div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 'auto'}}>
								<span style={{fontSize: 74, fontWeight: 900, color: P.accent, letterSpacing: -2}}>${f.amount}</span>
								<span style={{fontSize: 38, fontWeight: 800, color: P.muted}}>({f.pct}%)</span>
							</div>
						</div>
					);
				})}
			</div>

			{/* allocation bar */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: GRID_Y + 2 * CELL_H + GAP + 34, display: 'flex', gap: 8, height: 16}}>
				{FUNDS.map((f, i) => {
					const g = sp(frame, fps, s(0.4) + i * s(0.1), 'smooth');
					return (
						<div key={i} style={{flex: f.pct, borderRadius: 8, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${100 * g}%`, background: i === 0 ? P.accent : i === 3 ? P.gold : P.accentDeep}} />
						</div>
					);
				})}
			</div>

			{/* closing line */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 1150, textAlign: 'center', fontSize: 80, fontWeight: 900, letterSpacing: -2, lineHeight: 1.1}}>
				<div style={{opacity: line1, transform: `translateY(${(1 - line1) * 30}px)`}}>Start small.</div>
				<div style={{opacity: line2, transform: `translateY(${(1 - line2) * 30}px)`, color: P.accent}}>Stay consistent.</div>
			</div>

			{/* disclaimer */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 1408, textAlign: 'center', fontSize: 26, fontWeight: 600, color: P.muted, opacity: 0.85 * foot}}>
				My plan, not financial advice.
			</div>

			<Sfx at={s(0.05)} name="chime" volume={0.25} />
			<Sfx at={tSmall} name="whoosh-soft" volume={0.2} />
		</AbsoluteFill>
	);
};
