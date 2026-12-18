import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {arc, E, kf, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FRACTION_PCT} from '../facts';
import {ArrowUp, font, glow, L, Push, Rise, useSec} from '../kit';
import {BIG_CELL} from './ShareScene';

const CHIPS = [
	{t: 'AAPL', name: 'Apple', word: 'Apple', x: L.cx - 310, y: 880},
	{t: 'MSFT', name: 'Microsoft', word: 'Microsoft', x: L.cx, y: 730},
	{t: 'NVDA', name: 'NVIDIA', word: 'NVIDIA', x: L.cx + 310, y: 880},
];

/**
 * "…like Apple, Microsoft, and NVIDIA, and you still earn the exact same percentage return."
 * Opens on the exact 1% cell the previous scene lifted out (match cut);
 * ticker chips arc out of it on each name; SAME % RETURN badge on "percentage".
 */
export const CompaniesScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const tPct = cue('L7', 'percentage', -0.15);
	const tEarn = cue('L7', 'earn');
	const pulse = 1 + 0.03 * Math.sin((frame / fps) * 5);

	const badge = sp(frame, fps, tPct, 'bouncy');
	const tick = ((frame - tPct) / fps) % 0.9;
	const arrowY = frame > tPct ? -kf(tick, [0, 0.45, 0.9], [0, 14, 0], E.inOut) : 0;

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={BIG_CELL.cy} glow={1.2} />
			<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 70, textAlign: 'center', fontSize: 118, fontWeight: 900, letterSpacing: -3, lineHeight: 1}}>
				<Rise at={-sec(0.05)} spring="bouncy">
					<span style={{color: P.accent, textShadow: glow(0.4, 30)}}>SAME</span> <span style={{color: P.ink}}>COMPANIES</span>
				</Rise>
			</div>
			<Push keys={[[tEarn - sec(0.4), 1], [tPct + sec(0.4), 1.05], [tPct + sec(1.6), 1.0]]} y={960}>
				{/* connector lines */}
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					{CHIPS.map((c) => {
						const p = kf(frame, [cue('L7', c.word, -0.1), cue('L7', c.word, 0.25)], [0, 1], E.out);
						return (
							<line
								key={c.t}
								x1={BIG_CELL.cx}
								y1={BIG_CELL.cy}
								x2={BIG_CELL.cx + (c.x - BIG_CELL.cx) * p}
								y2={BIG_CELL.cy + (c.y - BIG_CELL.cy) * p}
								stroke="rgba(0,230,118,0.45)"
								strokeWidth={4}
								strokeDasharray="10 10"
							/>
						);
					})}
				</svg>
				{/* the 1% cell */}
				<div
					style={{
						position: 'absolute',
						left: BIG_CELL.cx - BIG_CELL.size / 2,
						top: BIG_CELL.cy - BIG_CELL.size / 2,
						width: BIG_CELL.size,
						height: BIG_CELL.size,
						borderRadius: 40,
						background: P.accent,
						boxShadow: glow(0.7, 70),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: BIG_CELL.size * 0.42,
						fontWeight: 900,
						color: P.bg,
						letterSpacing: -2,
						transform: `scale(${frame < sec(0.3) ? 1 : pulse})`,
					}}
				>
					{FRACTION_PCT}%
				</div>
				{/* ticker chips */}
				{CHIPS.map((c) => {
					const t0 = cue('L7', c.word, -0.1);
					const p = sp(frame, fps, t0, 'bouncy');
					const m = Math.min(1, sp(frame, fps, t0, 'smooth') * 1.2);
					const [x, y] = arc(m, [BIG_CELL.cx, BIG_CELL.cy], [c.x, c.y], 120);
					return (
						<div
							key={c.t}
							style={{
								position: 'absolute',
								left: x - 130,
								top: y - 70,
								width: 260,
								height: 140,
								borderRadius: 28,
								background: '#171B20',
								border: '2px solid rgba(0,230,118,0.5)',
								boxShadow: `0 18px 40px rgba(0,0,0,0.5), ${glow(0.18, 30)}`,
								display: 'flex',
								flexDirection: 'column',
								alignItems: 'center',
								justifyContent: 'center',
								opacity: frame < t0 ? 0 : Math.min(1, p * 2),
								transform: `scale(${0.3 + 0.7 * p})`,
							}}
						>
							<div style={{fontSize: 60, fontWeight: 900, color: P.ink, letterSpacing: 1}}>{c.t}</div>
							<div style={{fontSize: 28, fontWeight: 700, color: P.muted}}>{c.name}</div>
						</div>
					);
				})}
				{/* SAME % RETURN */}
				<div style={{position: 'absolute', left: L.left, width: L.width, top: 1200, display: 'flex', justifyContent: 'center'}}>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 18,
							padding: '22px 42px',
							borderRadius: 999,
							background: 'rgba(0,230,118,0.12)',
							border: `3px solid ${P.accent}`,
							boxShadow: glow(0.35, 40),
							fontSize: 56,
							fontWeight: 900,
							color: P.ink,
							letterSpacing: 1,
							opacity: frame < tPct ? 0 : Math.min(1, badge * 2),
							transform: `scale(${0.5 + 0.5 * badge})`,
						}}
					>
						<div style={{transform: `translateY(${arrowY}px)`, display: 'flex'}}>
							<ArrowUp size={58} />
						</div>
						SAME <span style={{color: P.accent}}>%</span> RETURN
					</div>
				</div>
			</Push>
			{CHIPS.map((c) => (
				<Sfx key={c.t} at={cue('L7', c.word, -0.1)} name="pop" volume={0.4} />
			))}
			<Sfx at={tPct} name="chime" volume={0.35} />
		</AbsoluteFill>
	);
};
