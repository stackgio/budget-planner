import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, mix, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FACTS, FRACTION_PCT} from '../facts';
import {Chip, ExampleTag, font, glow, L, Push, useSec} from '../kit';

/** The 10×10 share grid and the lit 1% cell — shared with CompaniesScene for the match cut. */
export const GRID = {size: 540, x: L.cx - 270, y: 705, n: 10, gap: 6, litR: 4, litC: 5};
export const BIG_CELL = {cx: L.cx, cy: 960, size: 260};

/**
 * "S&P 500 index fund costs $500 a share … you only have 5 … buy 1% of that share …"
 * Card (headline band) → one share as a block → it splits into 100 slices →
 * one slice lights up = $5 → the slice lifts out toward the next scene.
 */
export const ShareScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const tCard = cue('L4', undefined, -0.1);
	const t500 = cue('L4', 8);
	const t500e = cue('L4', 9, 0, 'end');
	const tVoo = cue('L4', 'VOO');
	const tSpy = cue('L4', 'SPY');
	const tShare = cue('L4', 'share', -0.1);
	const tHave = cue('L5', 'have', -0.05);
	const tFrac = cue('L6', 'fractional');
	const tPct = cue('L6', '1%');
	const tLift = cue('L6', 'same', -0.05);

	const card = sp(frame, fps, tCard, 'bouncy');
	const price = kf(frame, [t500 - sec(0.1), t500e], [0, FACTS.sharePrice.value], E.out);
	const voo = sp(frame, fps, tVoo, 'bouncy');
	const spy = sp(frame, fps, tSpy, 'bouncy');
	const block = sp(frame, fps, tShare, 'heavy');
	const pill = sp(frame, fps, tHave, 'bouncy');
	const lines = kf(frame, [tFrac, tFrac + sec(0.55)], [0, 1], E.out);
	const lit = sp(frame, fps, tPct, 'bouncy');
	const lift = sp(frame, fps, tLift, 'smooth');
	const fadeRest = kf(frame, [tLift, tLift + sec(0.35)], [1, 0]);
	const pillFly = sp(frame, fps, tPct + sec(0.15), 'smooth');

	const cell = (GRID.size - GRID.gap * (GRID.n + 1)) / GRID.n;
	const litX = GRID.x + GRID.gap + GRID.litC * (cell + GRID.gap);
	const litY = GRID.y + GRID.gap + GRID.litR * (cell + GRID.gap);
	const s = mix(cell, BIG_CELL.size, lift);
	const lx = mix(litX + cell / 2, BIG_CELL.cx, lift) - s / 2;
	const ly = mix(litY + cell / 2, BIG_CELL.cy, lift) - s / 2;

	const labelStage = frame >= tPct ? 2 : frame >= tFrac ? 1 : 0;

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={lit > 0.1 ? 960 : 380} glow={0.6 + lit * 0.6} />
			<Push keys={[[tPct - sec(0.1), 1], [tPct + sec(0.6), 1.07], [tLift, 1.07], [tLift + sec(0.5), 1]]} x={litX + cell / 2} y={litY + cell / 2}>
				{/* ETF card */}
				<div
					style={{
						position: 'absolute',
						left: L.left,
						width: L.width,
						top: L.headTop,
						height: 370,
						borderRadius: 36,
						background: 'linear-gradient(160deg, #181C21 0%, #111417 100%)',
						border: `2px solid ${P.line}`,
						boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
						padding: '36px 44px',
						boxSizing: 'border-box',
						opacity: Math.min(1, card * 1.4) * fadeRest,
						transform: `translateY(${(1 - card) * 80}px)`,
					}}
				>
					<div style={{fontSize: 28, fontWeight: 800, letterSpacing: 4, color: P.muted}}>INDEX FUND · 1 SHARE</div>
					<div style={{fontSize: 96, fontWeight: 900, color: P.ink, letterSpacing: -3, marginTop: 4}}>S&amp;P 500</div>
					<div style={{position: 'absolute', right: 44, top: 40, display: 'flex', gap: 14}}>
						<div style={{transform: `scale(${voo})`}}><Chip tone="ink" size={30}>VOO</Chip></div>
						<div style={{transform: `scale(${spy})`}}><Chip tone="ink" size={30}>SPY</Chip></div>
					</div>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 10}}>
						<NumberCounter value={price} fontSize={120} color={P.accent} fixedDigits={3} style={{textShadow: glow(0.35, 30), opacity: frame < t500 - sec(0.1) ? 0 : 1}} />
						<div style={{fontSize: 50, fontWeight: 800, color: P.ink}}>/ share</div>
					</div>
					<ExampleTag at={t500 + sec(0.3)} style={{right: 40, bottom: 40}} />
				</div>

				{/* you have $5 */}
				<div
					style={{
						position: 'absolute',
						left: mix(L.left, litX - 40, pillFly * (frame >= tPct ? 1 : 0)),
						top: mix(622, litY - 70, pillFly * (frame >= tPct ? 1 : 0)),
						opacity: Math.min(1, pill * 1.5) * (frame >= tPct ? 1 - pillFly : 1),
						transform: `translateX(${(1 - pill) * -120}px) scale(${frame >= tPct ? 1 - pillFly * 0.6 : 1})`,
					}}
				>
					<Chip tone="accent" size={34}>
						You have: <span style={{color: P.ink, fontWeight: 900}}>${FACTS.cash.value}</span>
					</Chip>
				</div>

				{/* one share block → 100 slices */}
				<div
					style={{
						position: 'absolute',
						left: GRID.x,
						top: GRID.y,
						width: GRID.size,
						height: GRID.size,
						borderRadius: 26,
						background: '#14181C',
						border: `3px solid ${frame >= tPct ? 'rgba(0,230,118,0.45)' : '#2C3239'}`,
						opacity: Math.min(1, block * 1.5) * fadeRest,
						transform: `scale(${0.85 + 0.15 * block})`,
						overflow: 'hidden',
					}}
				>
					{Array.from({length: GRID.n * GRID.n}).map((_, i) => {
						const r = Math.floor(i / GRID.n);
						const c = i % GRID.n;
						const d = (r + c) / (2 * GRID.n - 2);
						const p = kf(lines, [d * 0.6, d * 0.6 + 0.4], [0, 1], E.out);
						return (
							<div
								key={i}
								style={{
									position: 'absolute',
									left: GRID.gap + c * (cell + GRID.gap) - 3,
									top: GRID.gap + r * (cell + GRID.gap) - 3,
									width: cell,
									height: cell,
									borderRadius: 7,
									background: `rgba(255,255,255,${0.02 + 0.06 * p})`,
									border: `1.5px solid rgba(156,163,175,${0.45 * p})`,
									transform: `scale(${0.6 + 0.4 * p})`,
								}}
							/>
						);
					})}
					{frame < tShare + sec(0.9) && labelStage === 0 && (
						<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: P.ink, opacity: block * (1 - lines)}}>
							1 SHARE
						</div>
					)}
				</div>

				{/* label under the grid */}
				<div style={{position: 'absolute', left: L.left, width: L.width, top: GRID.y + GRID.size + 26, textAlign: 'center', fontSize: 44, fontWeight: 900, letterSpacing: 1, opacity: block * fadeRest}}>
					{labelStage === 0 && <span style={{color: P.ink}}>1 SHARE = ${FACTS.sharePrice.value}</span>}
					{labelStage === 1 && <span style={{color: P.muted}}>100 SLICES</span>}
					{labelStage === 2 && (
						<span style={{color: P.ink, opacity: Math.min(1, lit * 1.5)}}>
							FRACTIONAL SHARE = <span style={{color: P.accent, textShadow: glow(0.4, 20)}}>${FACTS.cash.value} ({FRACTION_PCT}%)</span>
						</span>
					)}
				</div>
			</Push>

			{/* the lit 1% cell — outside Push once lifting so it lands at exact screen coords */}
			{frame >= tPct && (
				<Push keys={[[tPct - sec(0.1), 1], [tPct + sec(0.6), 1.07], [tLift, 1.07], [tLift + sec(0.5), 1]]} x={litX + cell / 2} y={litY + cell / 2}>
					<div
						style={{
							position: 'absolute',
							left: lx,
							top: ly,
							width: s,
							height: s,
							borderRadius: mix(7, 40, lift),
							background: P.accent,
							boxShadow: glow(0.7, mix(24, 70, lift)),
							transform: `scale(${mix(0.4 + 0.6 * lit, 1, lift) * (lift < 0.05 ? 1 + 0.25 * Math.max(0, 1 - Math.abs(lit - 1) * 4) : 1)})`,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: s * 0.42,
							fontWeight: 900,
							color: P.bg,
							letterSpacing: -2,
						}}
					>
						{s > 110 ? `${FRACTION_PCT}%` : ''}
					</div>
				</Push>
			)}
			<Sfx at={tCard} name="whoosh-soft" volume={0.35} />
			<Sfx at={t500} name="tick" volume={0.3} />
			<Sfx at={tHave} name="pop" volume={0.4} />
			<Sfx at={tFrac} name="click" volume={0.35} />
			<Sfx at={tPct} name="coin" volume={0.45} />
		</AbsoluteFill>
	);
};
