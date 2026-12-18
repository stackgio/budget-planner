import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FACTS, YEAR_TOTAL} from '../facts';
import {font, glow, L, Rise, useSec} from '../kit';

const BOX = {x: 540 - 360, y: 715, w: 720, h: 640, pad: 18, cols: 4, gapX: 10, gapY: 7};

/**
 * "That thousand dollars you thought you needed … You just built it, 20 dollars at a time."
 * The hook's $1,000 returns as an empty dashed target; 52 $20 bricks stack up and fill it.
 */
export const BuiltScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const tNeeded = cue('L10', 'needed');
	const tBuilt = cue('L11', 'built', -0.1);
	const tFull = cue('L11', 'time', 0, 'end');

	const box = sp(frame, fps, sec(0.2), 'bouncy');
	const strike = kf(frame, [tNeeded + sec(0.25), tNeeded + sec(0.5)], [0, 1], E.out);
	const fill = kf(frame, [tBuilt, tFull], [0, 1], E.in);
	const n = FACTS.weeks.value;
	const rows = n / BOX.cols;
	const placed = fill * n;
	const full = frame >= tFull;
	const done = sp(frame, fps, tFull, 'bouncy');
	const bw = (BOX.w - 2 * BOX.pad - (BOX.cols - 1) * BOX.gapX) / BOX.cols;
	const bh = (BOX.h - 2 * BOX.pad - (rows - 1) * BOX.gapY) / rows;
	const total = Math.min(n, Math.floor(placed + 0.0001)) * FACTS.weekly.value;

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={1030} glow={0.4 + fill} />
			<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 30, textAlign: 'center', fontSize: 104, fontWeight: 900, letterSpacing: -3, lineHeight: 1.02}}>
				<div style={{position: 'absolute', left: 0, right: 0}}>
					<Rise at={sec(0.05)} exitAt={tBuilt - sec(0.05)}>
						<div style={{color: P.ink}}>
							THE <span style={{color: P.accent, textShadow: glow(0.35, 26)}}>${FACTS.myth.value.toLocaleString('en-US')}</span>
						</div>
					</Rise>
					<Rise at={sec(0.12)} exitAt={tBuilt}>
						<div style={{color: P.ink, position: 'relative', display: 'inline-block'}}>
							YOU “NEEDED”
							<div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 14, borderRadius: 7, background: P.danger, transformOrigin: '0 50%', transform: `scaleX(${strike}) rotate(-4deg)`}} />
						</div>
					</Rise>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0}}>
					<Rise at={tBuilt + sec(0.05)} spring="bouncy">
						<div style={{color: P.ink}}>BUILT</div>
					</Rise>
					<Rise at={tBuilt + sec(0.12)} spring="bouncy">
						<div>
							<span style={{color: P.accent, textShadow: glow(0.4, 26)}}>${FACTS.weekly.value}</span>
							<span style={{color: P.ink}}> AT A TIME</span>
						</div>
					</Rise>
				</div>
			</div>

			{/* running total */}
			<div style={{position: 'absolute', left: L.left, width: L.width, top: 630, textAlign: 'center', fontSize: 52, fontWeight: 900, color: full ? P.accent : P.ink, opacity: frame >= tBuilt ? 1 : 0, letterSpacing: 1, textShadow: full ? glow(0.4, 20) : 'none', transform: `scale(${1 + 0.08 * done * (full ? 1 : 0)})`}}>
				{full ? `52 × $${FACTS.weekly.value} = $${YEAR_TOTAL.toLocaleString('en-US')} ✓` : `$${total.toLocaleString('en-US')}`}
			</div>

			{/* target box */}
			<div
				style={{
					position: 'absolute',
					left: BOX.x,
					top: BOX.y,
					width: BOX.w,
					height: BOX.h,
					borderRadius: 30,
					border: full ? `4px solid ${P.accent}` : '4px dashed rgba(156,163,175,0.55)',
					boxShadow: full ? glow(0.4, 50) : 'none',
					boxSizing: 'border-box',
					opacity: Math.min(1, box * 1.4),
					transform: `scale(${(0.85 + 0.15 * box) * (1 + 0.03 * done * (full ? 1 : 0))})`,
				}}
			>
				<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, color: 'rgba(156,163,175,0.35)', letterSpacing: -3, opacity: 1 - fill * 1.6}}>
					${FACTS.myth.value.toLocaleString('en-US')}
				</div>
				{Array.from({length: n}).map((_, i) => {
					const r = Math.floor(i / BOX.cols);
					const c = i % BOX.cols;
					const p = Math.max(0, Math.min(1, (placed - i) * 1.4));
					if (p <= 0) return null;
					const y0 = BOX.h - BOX.pad - (r + 1) * bh - r * BOX.gapY - 4;
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: BOX.pad + c * (bw + BOX.gapX) - 4,
								top: y0 - (1 - E.out(p)) * 160,
								width: bw,
								height: bh,
								borderRadius: 7,
								background: 'linear-gradient(180deg, #3DFF9C 0%, #00E676 55%, #00B85C 100%)',
								opacity: Math.min(1, p * 2),
								boxShadow: '0 3px 0 rgba(0,0,0,0.25)',
							}}
						/>
					);
				})}
			</div>
			{[0, 0.2, 0.4, 0.6, 0.8].map((q) => (
				<Sfx key={q} at={Math.round(tBuilt + (tFull - tBuilt) * Math.sqrt(q))} name="tick" volume={0.25} />
			))}
			<Sfx at={tFull} name="stamp" volume={0.4} />
		</AbsoluteFill>
	);
};
