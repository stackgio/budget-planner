// DMM-013 · "Feel behind on retirement?" (narrated: creator's "Stack voice")
// A red running track, three lanes. Only one runner is ON TRACK (Fed SHED 2025: 35% of non-retirees think
// their retirement saving is on track ≈ 1 in 3). Two sit behind the start line: FEEL BEHIND.
// "Behind is not the end": one of them, YOU, stands up and steps onto the track; each footprint is a month
// of +$50 (EXAMPLE), 12 steps → $600 in a year (no growth shown).
import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../../fonts';
import {E, prog, sp} from '../../../story/lib/motion';
import {SafeZoneOverlay} from '../../components/Chrome';
import {CTACard} from '../../components/CTA';
import {FilmFinish, Stage} from '../../components/FilmLook';
import {Headline} from '../../components/Headline';
import {HookStamp} from '../../components/Hook';
import {buildPages, WordCaptions} from '../../components/WordCaptions';
import {dmm, usd} from '../../theme';
import {MONTHS, STEP, YEAR_TOTAL} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, STEPS_END, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const TRACK = '#B8472C';
const TRACK_D = '#8E3520';
const GOLD = '#F5C542';
const GREY = '#9AA19D';
const LANE_H = 185;
const TOP = 720; // top of lane 1
const X0 = 90;
const X1 = 935;
const START_X = 270;
const SIT_X = 172;
const RS = 1.22; // runner scale
const laneY = (i: number) => TOP + (i + 1) * LANE_H - 26; // runner feet line
const STEP_X = (k: number) => START_X + 44 + k * 50; // footprint k (0..11)

// Runner figure: feet at (0,0), ~150 tall. pose: 'sit' | 'stand' | 'run'
const Runner: React.FC<{color: string; pose: 'sit' | 'stand' | 'run'; phase: number}> = ({color, pose, phase}) => {
	const sw = Math.sin(phase);
	const head = pose === 'sit' ? -92 : -142;
	const hip = pose === 'sit' ? -24 : -64;
	const lean = pose === 'run' ? 10 : 0;
	const legs =
		pose === 'sit'
			? `M 0 ${hip} L 44 ${hip + 4} L 60 0 M 0 ${hip} L 38 ${hip + 10} L 50 0`
			: pose === 'run'
				? `M 0 ${hip} L ${20 * sw} ${hip + 34} L ${30 * sw} 0 M 0 ${hip} L ${-20 * sw} ${hip + 34} L ${-30 * sw - 6} ${-4 * Math.abs(sw)}`
				: `M 0 ${hip} L -12 0 M 0 ${hip} L 12 0`;
	const arms =
		pose === 'run'
			? `M ${lean * 0.6} ${hip - 50} L ${-26 * sw} ${hip - 22} M ${lean * 0.6} ${hip - 50} L ${26 * sw + 6} ${hip - 30}`
			: pose === 'sit'
				? `M 0 ${hip - 44} L 30 ${hip - 14} M 0 ${hip - 44} L 26 ${hip - 10}`
				: `M 0 ${hip - 50} L -20 ${hip - 12} M 0 ${hip - 50} L 20 ${hip - 12}`;
	return (
		<g stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none">
			<path d={legs} />
			<path d={`M 0 ${hip} L ${lean} ${head + 26}`} />
			<path d={arms} />
			<circle cx={lean} cy={head} r={20} fill={color} stroke="none" />
		</g>
	);
};

const Footprint: React.FC<{x: number; y: number; up: boolean; on: number}> = ({x, y, up, on}) => (
	<g opacity={on} transform={`translate(${x} ${y + (up ? -14 : 10)}) scale(${0.6 + 0.4 * on})`}>
		<ellipse cx={0} cy={0} rx={15} ry={9} fill={GOLD} />
		<circle cx={14} cy={-7} r={4} fill={GOLD} />
		<circle cx={16} cy={1} r={3.6} fill={GOLD} />
	</g>
);

export const DMM013: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// lane 0: ON TRACK runner — jogs in place at the start, sprints ahead at runA, then keeps jogging far ahead
	const aRun = prog(frame, T.runA, 40, E.inOut);
	const aX = START_X + 70 + 400 * aRun;
	const aPhase = frame / (aRun > 0 && aRun < 1 ? 2.4 : 4.5);
	// lane 1: YOU — sits, stands at standUp, then steps along the footprints
	const standP = sp(frame, fps, T.standUp, 'bouncy');
	const stepsDone = frame < T.stepsStart ? 0 : Math.min(MONTHS, Math.floor((frame - T.stepsStart) / T.stepEvery) + 1);
	const stepFrac = frame < T.stepsStart ? 0 : Math.min(MONTHS - 1, (frame - T.stepsStart) / T.stepEvery);
	const youX = frame < T.stepsStart ? SIT_X + 60 * prog(frame, T.standUp + 6, 20, E.inOut) : STEP_X(stepFrac) + 6;
	const youPose: 'sit' | 'stand' | 'run' = frame < T.standUp ? 'sit' : frame < T.stepsStart ? 'stand' : 'run';
	const youPhase = frame < STEPS_END ? ((frame - T.stepsStart) / T.stepEvery) * Math.PI : frame / 4.5;
	const youColor = frame < T.standUp ? GREY : GOLD;
	const saved = stepsDone * STEP.value;
	const done = frame >= STEPS_END;
	const doneFlash = done ? Math.max(0, 1 - (frame - STEPS_END) / 18) : 0;
	const lastStep = stepsDone > 0 ? T.stepsStart + (stepsDone - 1) * T.stepEvery : -99;
	const tick = Math.max(0, 1 - (frame - lastStep) / 6);

	const pillP = sp(frame, fps, T.pill, 'bouncy');
	const behindOn = prog(frame, T.behindLbl, 10, E.out);
	const youLbl = prog(frame, T.standUp + 4, 10, E.out);

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={1000} light={0.8 + 0.4 * prog(frame, T.stepsStart, 80)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{/* the track: three red lanes with white lane lines */}
					<rect x={X0} y={TOP} width={X1 - X0} height={LANE_H * 3} rx={26} fill={TRACK} />
					<rect x={X0} y={TOP + LANE_H * 3 - 16} width={X1 - X0} height={16} rx={8} fill={TRACK_D} />
					{[0, 1, 2, 3].map((i) => (
						<line key={i} x1={X0 + 10} y1={TOP + i * LANE_H} x2={X1 - 10} y2={TOP + i * LANE_H} stroke="#F6EDE6" strokeWidth={5} opacity={i === 0 || i === 3 ? 0.5 : 0.9} />
					))}
					{/* start line */}
					<rect x={START_X - 4} y={TOP} width={10} height={LANE_H * 3} fill="#F6EDE6" />
					<text x={START_X + 1} y={TOP - 18} textAnchor="middle" fontSize={24} fontWeight={900} letterSpacing={3} fill={C.ink} fontFamily={dmm.font}>
						START
					</text>
					{/* lane 1 (YOU): footprints, one per month */}
					{Array.from({length: MONTHS}, (_, k) => {
						const at = T.stepsStart + k * T.stepEvery;
						return <Footprint key={k} x={STEP_X(k)} y={laneY(1) + 6} up={k % 2 === 0} on={prog(frame, at, 5, E.out)} />;
					})}

					{/* runners */}
					<g transform={`translate(${aX} ${laneY(0)}) scale(${RS})`}>
						<Runner color={C.accent} pose="run" phase={aPhase} />
					</g>
					<g transform={`translate(${youX} ${laneY(1)}) scale(${RS * (frame >= T.standUp ? 1 + 0.05 * (1 - standP) : 1)})`}>
						<Runner color={youColor} pose={youPose} phase={youPhase} />
					</g>
					<g transform={`translate(${SIT_X} ${laneY(2)}) scale(${RS})`}>
						<Runner color={GREY} pose="sit" phase={0} />
					</g>

					{/* labels on the runners */}
					<g opacity={prog(frame, T.runA + 8, 10)}>
						<rect x={aX - 92} y={laneY(0) - 246} width={184} height={44} rx={22} fill={C.accent} />
						<text x={aX} y={laneY(0) - 215} textAnchor="middle" fontSize={24} fontWeight={900} letterSpacing={1} fill={C.bg} fontFamily={dmm.font}>
							ON TRACK
						</text>
					</g>
					<g opacity={behindOn * (1 - youLbl)}>
						<text x={SIT_X} y={laneY(1) - 136} textAnchor="middle" fontSize={22} fontWeight={900} letterSpacing={1} fill="#F6EDE6" fontFamily={dmm.font}>
							FEEL BEHIND
						</text>
					</g>
					<g opacity={behindOn}>
						<text x={SIT_X} y={laneY(2) - 136} textAnchor="middle" fontSize={22} fontWeight={900} letterSpacing={1} fill="#F6EDE6" fontFamily={dmm.font}>
							FEEL BEHIND
						</text>
					</g>
					<g opacity={youLbl} transform={`translate(${youX} ${laneY(1) - 236})`}>
						<rect x={-50} y={0} width={100} height={42} rx={21} fill={GOLD} />
						<text x={0} y={30} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.bg} fontFamily={dmm.font}>
							YOU
						</text>
					</g>
				</svg>

				{/* 1 IN 3 pill above the track */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: 500, display: 'flex', justifyContent: 'center', opacity: Math.min(1, pillP * 1.5)}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px', borderRadius: 999, border: `4px solid ${C.accent}`, background: 'rgba(8,13,10,0.7)', transform: `scale(${0.7 + 0.3 * pillP})`}}>
						<span style={{fontSize: 54, fontWeight: 900, color: C.accent}}>1 IN 3</span>
						<span style={{fontSize: 30, fontWeight: 900, letterSpacing: 1, color: C.ink}}>FEEL ON TRACK</span>
					</div>
				</div>

				{/* month counter under the track */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: TOP + LANE_H * 3 + 34, display: 'flex', justifyContent: 'center', opacity: prog(frame, T.stepsStart - 4, 8)}}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 18, padding: '8px 30px', borderRadius: 18, background: 'rgba(245,197,66,0.12)', border: `3px solid ${GOLD}`, fontVariantNumeric: 'tabular-nums'}}>
						<span style={{fontSize: 26, fontWeight: 900, letterSpacing: 2, color: C.ink}}>{done ? '1 YEAR' : `MONTH ${Math.max(1, stepsDone)}`}</span>
						<span style={{fontSize: 30, fontWeight: 800, color: C.muted}}>·</span>
						<span style={{fontSize: 30, fontWeight: 900, color: C.ink}}>+{usd(STEP.value)}/MO</span>
						<span style={{fontSize: 30, fontWeight: 800, color: C.muted}}>=</span>
						<span style={{fontSize: 54, fontWeight: 900, color: GOLD, transform: `scale(${1 + 0.08 * tick + 0.2 * doneFlash})`, display: 'inline-block'}}>{usd(saved)}</span>
					</div>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="ON RETIREMENT" big="FEEL BEHIND?" bigSize={128} y={384} out={T.hookOut} bigColor={GOLD} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'BEHIND IS NOT THE END.', size: 58},
					{text: `ONE STEP: +${usd(YEAR_TOTAL.value)} A YEAR.`, size: 62, color: GOLD},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="TAKE YOUR FIRST STEP THIS WEEK" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				35% of adults not yet retired say their retirement savings are on track (Federal Reserve, SHED 2025). <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · $50 a month, 12 months, no growth. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm013-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-013/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
