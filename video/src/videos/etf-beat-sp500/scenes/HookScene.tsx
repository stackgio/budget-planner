import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../story/components/Chrome';
import {RaceChart} from '../../../story/components/RaceChart';
import {useCues} from '../../../story/lib/cues';
import {E, kf, mix, prog, sp} from '../../../story/lib/motion';
import {SERIES} from '../facts';
import {C, FONT, ObsidianBg, Pill, SAFE} from '../ui';

/** A struck-through row: the amber/red bar sweeps across on `p` (0..1). */
const StruckRow: React.FC<{text: string; p: number}> = ({text, p}) => (
	<span style={{position: 'relative', display: 'inline-block'}}>
		{text}
		<span
			style={{
				position: 'absolute',
				left: -10,
				top: '50%',
				height: 9,
				marginTop: -3,
				width: `calc(${p * 100}% + ${p * 20}px)`,
				borderRadius: 6,
				background: `linear-gradient(90deg, ${C.red}, ${C.amber})`,
				boxShadow: '0 0 0 3px rgba(11,13,16,0.9)',
			}}
		/>
	</span>
);

/**
 * HOOK (L1–L3). Frame 0: "EVERYONE SAYS BUY THE S&P 500" punches in and is
 * struck through on "nothing (beats)"; "THESE 3 ETFs CRUSHED IT" holds the
 * promise. Then a real 5-year race: VOO vs three mystery (???) lines.
 * Viewer feels: "wait — something beat the S&P by that much?"
 */
export const HookScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();

	// --- kinetic hook (readable on frame 0, already moving) ---
	const in1 = sp(frame, fps, -5, 'heavy');
	const in2 = sp(frame, fps, -3, 'bouncy');
	const inBadge = sp(frame, fps, -4, 'snappy');
	const tStrike = cue('L1', 'nothing');
	const s1 = prog(frame, tStrike, 7, E.out);
	const s2 = prog(frame, tStrike + 5, 7, E.out);
	const struckDim = kf(frame, [tStrike + 10, tStrike + 22], [1, 0.5]);
	const thump = kf(frame, [tStrike + 9, tStrike + 15, tStrike + 27], [1, 1.07, 1], E.soft);

	// --- race chart ---
	const tAxis = cue('L2', 'Over');
	const tDraw0 = cue('L2', 'five');
	const tDraw1 = cue('L3', '16,100', 0, 'end');
	const axisIn = prog(frame, Math.min(tAxis, tStrike + 24), 18);
	const draw = kf(frame, [tDraw0, tDraw1], [0, 1], E.soft);
	const tagsIn = prog(frame, tDraw0, 10);
	const tHere = cue('L3', 'here');
	const vooDim = prog(frame, tHere, 14);
	const pulseAt = (t: number) => kf(frame, [t, t + 7, t + 22], [0, 1, 0.25], E.soft);
	const tThese = cue('L3', 'these');
	const tThree = cue('L3', 'three');
	const tInstead = cue('L3', 'instead');

	return (
		<AbsoluteFill style={{fontFamily: FONT}}>
			<ObsidianBg glowY={900} />

			{/* Line 1 — the conventional wisdom, struck out */}
			<div
				style={{
					position: 'absolute',
					left: SAFE.x0,
					right: 1080 - SAFE.x1,
					top: 252,
					textAlign: 'center',
					color: C.white,
					fontSize: 56,
					fontWeight: 900,
					letterSpacing: -0.5,
					lineHeight: 1.12,
					opacity: struckDim,
					transform: `scale(${mix(1.22, 1, in1)})`,
					transformOrigin: '50% 40%',
				}}
			>
				<StruckRow text="EVERYONE SAYS BUY" p={s1} />
				<br />
				<StruckRow text="THE S&P 500" p={s2} />
			</div>

			{/* Line 2 — the promise */}
			<div
				style={{
					position: 'absolute',
					left: SAFE.x0,
					right: 1080 - SAFE.x1,
					top: 392,
					textAlign: 'center',
					color: C.emerald,
					fontSize: 76,
					fontWeight: 900,
					letterSpacing: -1.5,
					lineHeight: 1.04,
					transform: `translateY(${(1 - in2) * 40}px) scale(${mix(1.3, 1, in2) * thump})`,
					transformOrigin: '50% 50%',
					textShadow: '0 6px 30px rgba(16,185,129,0.25)',
				}}
			>
				THESE 3 ETFs
				<br />
				CRUSHED IT
			</div>

			{/* Badge */}
			<div style={{position: 'absolute', left: SAFE.x0, right: 1080 - SAFE.x1, top: 582, display: 'flex', justifyContent: 'center'}}>
				<Pill fontSize={26} style={{transform: `scale(${mix(0.6, 1, inBadge)})`, opacity: inBadge}}>
					5-YEAR TOTAL RETURNS
				</Pill>
			</div>

			{/* Chart header */}
			<div style={{position: 'absolute', left: SAFE.x0, right: 1080 - SAFE.x1, top: 668, textAlign: 'center', fontSize: 26, fontWeight: 800, letterSpacing: 2, color: C.slate, opacity: axisIn}}>
				$10,000 INVESTED · DEC 2021 → DEC 2026
			</div>

			<RaceChart
				x={196}
				y={736}
				w={560}
				h={420}
				progress={draw}
				axisIn={axisIn}
				tagsIn={tagsIn}
				yMin={5000}
				yMax={45000}
				yTicks={[10000, 20000, 30000, 40000]}
				baseline={10000}
				xLabels={[
					{index: 0, text: '2021'},
					{index: 24, text: '2023'},
					{index: 48, text: '2025'},
					{index: 60, text: '2026'},
				]}
				tagX={800}
				tagMinGap={74}
				font={FONT}
				colors={{grid: C.grid, axisText: C.slate, tagLabel: C.slate, nodeRing: C.bg}}
				series={[
					{id: 'VOO', label: 'VOO · S&P', values: SERIES.VOO, color: C.steel, strokeWidth: 7, dim: vooDim * 0.6},
					{id: 'HACK', label: '???', values: SERIES.HACK, color: C.emerald, glow: true, strokeWidth: 5, pulse: pulseAt(tInstead)},
					{id: 'PPA', label: '???', values: SERIES.PPA, color: C.emerald, glow: true, strokeWidth: 5, pulse: pulseAt(tThree)},
					{id: 'SMH', label: '???', values: SERIES.SMH, color: C.emerald, glow: true, strokeWidth: 5, pulse: pulseAt(tThese)},
				]}
			/>

			{/* Footnote (assumptions) */}
			<div style={{position: 'absolute', left: SAFE.x0, right: 1080 - SAFE.x1, top: 1232, textAlign: 'center', fontSize: 24, fontWeight: 600, color: C.slate, opacity: axisIn * 0.85}}>
				Total return, dividends reinvested · Yahoo Finance
			</div>

			<Sfx at={tStrike} name="stamp" volume={0.35} />
			<Sfx at={tAxis} name="whoosh-soft" volume={0.3} />
			<Sfx at={tDraw1 + 4} name="tick" volume={0.35} />
			<Sfx at={tThese} name="chime" volume={0.25} />
		</AbsoluteFill>
	);
};
