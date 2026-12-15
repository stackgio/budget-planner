import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../story/components/Chrome';
import {Donut} from '../../../story/components/Donut';
import {useCues} from '../../../story/lib/cues';
import {E, mix, prog, sp} from '../../../story/lib/motion';
import {FEES, SPLIT} from '../facts';
import {C, Disclaimer, FONT, ObsidianBg, Pill, SAFE} from '../ui';

const ROWS: {t: keyof typeof FEES; color: string}[] = [
	{t: 'VOO', color: C.steel},
	{t: 'SMH', color: C.amber},
	{t: 'PPA', color: C.amber},
	{t: 'HACK', color: C.amber},
];
const FEE_MAX = 0.6;
const BAR_X = 240;
const BAR_W = 560;

/**
 * THE CATCH (L10–L13): real expense ratios as bars (VOO's is a sliver), an
 * amber risk badge, then an EXAMPLE 75/25 core-satellite donut. The
 * disclaimer banner stays on screen for the whole scene.
 */
export const CatchScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();

	const tCatch = cue('L10', 'catch');
	const head = sp(frame, fps, tCatch - 3, 'heavy');
	const tRows = cue('L11', 'sector');
	const tFees = cue('L11', 'higher');
	const tVoo = cue('L11', 'VOO');
	const tDrop = cue('L11', 'drop');
	const badge = sp(frame, fps, tDrop - 2, 'bouncy');
	const tL12 = cue('L12');
	const tCore = cue('L12', 'core');
	const tSlices = cue('L12', 'smaller');
	const donutIn = sp(frame, fps, tL12, 'smooth');
	const coreP = prog(frame, tCore - 4, 22, E.inOut);
	const satP = prog(frame, tSlices - 4, 22, E.inOut);
	const coreRow = sp(frame, fps, tCore, 'snappy');
	const satRow = sp(frame, fps, tSlices, 'snappy');
	const disc = sp(frame, fps, 6, 'smooth');

	return (
		<AbsoluteFill style={{fontFamily: FONT}}>
			<ObsidianBg glowY={700} glow="rgba(245,158,11,0.07)" />

			{/* heading */}
			<div
				style={{
					position: 'absolute',
					left: SAFE.x0,
					right: 1080 - SAFE.x1,
					top: 262,
					textAlign: 'center',
					fontSize: 84,
					fontWeight: 900,
					letterSpacing: -2,
					color: C.white,
					lineHeight: 1,
					opacity: head,
					transform: `scale(${mix(1.3, 1, head)})`,
				}}
			>
				THE <span style={{color: C.amber}}>CATCH?</span>
			</div>

			{/* fee bars */}
			<div style={{position: 'absolute', left: SAFE.x0, top: 384, fontSize: 24, fontWeight: 800, letterSpacing: 2.5, color: C.slate, opacity: prog(frame, tRows, 10)}}>
				EXPENSE RATIO · PER YEAR
			</div>
			{ROWS.map((r, i) => {
				const y = 432 + i * 76;
				const rowIn = sp(frame, fps, tRows + i * 3, 'snappy');
				const growAt = r.t === 'VOO' ? tVoo : tFees + (i - 1) * 4;
				const g = sp(frame, fps, growAt, 'heavy');
				const fee = FEES[r.t].value;
				const w = Math.max(8, (fee / FEE_MAX) * BAR_W) * g;
				return (
					<div key={r.t} style={{opacity: rowIn, transform: `translateX(${(1 - rowIn) * -30}px)`}}>
						<div style={{position: 'absolute', left: SAFE.x0, top: y, fontSize: 36, fontWeight: 900, color: C.white, lineHeight: '48px'}}>{r.t}</div>
						<div style={{position: 'absolute', left: BAR_X, top: y + 6, width: BAR_W, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.04)'}} />
						<div style={{position: 'absolute', left: BAR_X, top: y + 6, width: w, height: 36, borderRadius: 10, background: r.color}} />
						<div style={{position: 'absolute', left: BAR_X + BAR_W + 16, width: SAFE.x1 - (BAR_X + BAR_W + 16), top: y, textAlign: 'right', fontSize: 36, fontWeight: 900, lineHeight: '48px', color: r.t === 'VOO' ? '#CBD5E1' : C.amber, opacity: g}}>
							{fee.toFixed(2)}%
						</div>
					</div>
				);
			})}

			{/* risk badge */}
			<div style={{position: 'absolute', left: SAFE.x0, right: 1080 - SAFE.x1, top: 748, display: 'flex', justifyContent: 'center'}}>
				<Pill bg="rgba(245,158,11,0.12)" border={C.amber} color={C.amber} fontSize={30} style={{opacity: badge, transform: `scale(${mix(0.6, 1, badge)})`}}>
					HIGHER FEES & BIGGER DROPS
				</Pill>
			</div>

			{/* core / satellite donut — EXAMPLE allocation */}
			<div style={{opacity: donutIn, transform: `translateY(${(1 - donutIn) * 30}px)`}}>
				<div style={{position: 'absolute', left: SAFE.x0, top: 856, fontSize: 24, fontWeight: 800, letterSpacing: 2.5, color: C.slate}}>
					CORE + SATELLITES · <span style={{color: C.amber}}>EXAMPLE</span>
				</div>
				<Donut
					cx={300}
					cy={1086}
					r={140}
					thickness={54}
					segments={[
						{value: SPLIT.core.value, color: C.steel, progress: coreP},
						{value: SPLIT.satellite.value, color: C.emerald, progress: satP},
					]}
				>
					<div style={{fontSize: 46, fontWeight: 900, color: C.white, letterSpacing: -1}}>
						{SPLIT.core.value}/{SPLIT.satellite.value}
					</div>
				</Donut>
				<div style={{position: 'absolute', left: 520, top: 960, opacity: coreRow, transform: `translateX(${(1 - coreRow) * 30}px)`}}>
					<div style={{fontSize: 64, fontWeight: 900, color: C.white, lineHeight: 1}}>{SPLIT.core.value}%</div>
					<div style={{fontSize: 30, fontWeight: 800, color: '#CBD5E1', marginTop: 6}}>
						<span style={{display: 'inline-block', width: 18, height: 18, borderRadius: 4, background: C.steel, marginRight: 10}} />
						VOO (Core)
					</div>
				</div>
				<div style={{position: 'absolute', left: 520, top: 1110, opacity: satRow, transform: `translateX(${(1 - satRow) * 30}px)`}}>
					<div style={{fontSize: 64, fontWeight: 900, color: C.emerald, lineHeight: 1}}>{SPLIT.satellite.value}%</div>
					<div style={{fontSize: 30, fontWeight: 800, color: '#CBD5E1', marginTop: 6}}>
						<span style={{display: 'inline-block', width: 18, height: 18, borderRadius: 4, background: C.emerald, marginRight: 10}} />
						Sector ETFs (Satellites)
					</div>
				</div>
			</div>

			<Disclaimer opacity={disc} />

			<Sfx at={tCatch} name="thud" volume={0.35} />
			<Sfx at={tDrop} name="stamp" volume={0.3} />
			<Sfx at={tCore} name="whoosh-soft" volume={0.28} />
		</AbsoluteFill>
	);
};
