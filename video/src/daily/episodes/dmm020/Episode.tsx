// DMM-020 · "The 52-week savings challenge is backwards." (v2 · narrated: creator's "Stack voice")
// Two staircases of 52 thin weekly steps side by side. A (classic) climbs $1 → $52; B (reverse) steps
// down $52 → $1. A week scrubber fills both: at the halfway mark A has $351, B has $1,027; both end at the
// same $1,378. HARD WEEKS brackets sit at the END of A (December) and at the START of B (January).
// All numbers are EXAMPLE arithmetic (simple sums, no interest).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../../fonts';
import {E, prog, sp} from '../../../story/lib/motion';
import {SafeZoneOverlay} from '../../components/Chrome';
import {ChunkCaptions, buildChunks} from '../../components/ChunkCaptions';
import {CTACard} from '../../components/CTA';
import {FilmFinish} from '../../components/FilmLook';
import {HookStamp} from '../../components/Hook';
import {CharcoalStage, Narration} from '../../components/V2';
import {dmm, usd} from '../../theme';
import {HALF_A, HALF_B, TOTAL, WEEKS, amountA, amountB, savedA, savedB} from './facts';
import {FPS, MERGE, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const CHUNKS = buildChunks(WORDS, FPS, VO_OFFSET, {maxWords: 3, merge: MERGE});
const GOLD = '#F5C542';
const BASE = 1250; // stair baseline
const UNIT = 7.6; // px per $1 of weekly saving
const PANEL_W = 400;
type Panel = {x: number; c: string; name: string; sub: string};
const PA: Panel = {x: 90, c: C.accent as string, name: 'A · CLASSIC', sub: '$1 → $52 A WEEK'};
const PB: Panel = {x: 570, c: GOLD, name: 'B · REVERSE', sub: '$52 → $1 A WEEK'};
const BW = PANEL_W / WEEKS;
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

export const DMM020: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 80 * (1 - prog(frame, 0, 40, (t) => t));
	const drift = -30 * prog(frame, 40, T.end - 40, (t) => t);

	// weeks filled: 0 → 26 during "At the halfway mark…", 26 → 52 during "Same money…"
	const w1 = 26 * prog(frame, T.halfway, T.fill1End - T.halfway, E.inOut);
	const w2 = 26 * prog(frame, T.same, T.fill2End - T.same, E.inOut);
	const weeks = Math.min(WEEKS, w1 + w2);
	const wInt = Math.floor(weeks + 1e-6);

	// sweeps (before any filling): a light runs up A's ghost stairs, then down B's
	const sweepA = prog(frame, T.sweepA, 26, E.inOut);
	const sweepB = prog(frame, T.sweepB, 26, E.inOut);

	const labelA = sp(frame, fps, T.labelA, 'bouncy');
	const labelB = sp(frame, fps, T.labelB, 'bouncy');
	const totalOn = fadeIn(frame, T.total, 8) * (1 - prog(frame, T.halfway - 12, 8));
	const sameOn = fadeIn(frame, T.fill2End - 4, 8); // light lift when both reach the same total
	const hardOn = fadeIn(frame, T.hard, 10);
	const motiv = sp(frame, fps, T.motivated, 'bouncy');
	const halfLine = fadeIn(frame, T.halfway, 8);
	const pulseA = frame >= T.a351 && frame < T.a351 + 40 ? 1 + 0.08 * Math.sin(((frame - T.a351) / 40) * Math.PI) : 1;
	const pulseB = frame >= T.b1027 && frame < T.b1027 + 40 ? 1 + 0.12 * Math.sin(((frame - T.b1027) / 40) * Math.PI) : 1;
	const headOn = sp(frame, fps, T.headline, 'smooth');

	const stairs = (p: Panel, amount: (w: number) => number, sweep: number, start: number, reverse: boolean) => (
		<g>
			{Array.from({length: WEEKS}, (_, i) => {
				const wk = i + 1;
				const h = amount(wk) * UNIT;
				const filled = wk <= wInt;
				const sweepPos = reverse ? sweep * WEEKS : sweep * WEEKS; // both sweep left → right
				const lit = sweep > 0 && sweep < 1 && Math.abs(wk - sweepPos) < 4 ? 1 - Math.abs(wk - sweepPos) / 4 : 0;
				const first = frame >= start && frame < start + 40 && wk === 1 ? 1 : 0;
				return (
					<rect
						key={wk}
						x={p.x + i * BW + 0.6}
						y={BASE - h}
						width={BW - 1.2}
						height={h}
						rx={1.5}
						fill={filled ? p.c : lit || first ? p.c : 'rgba(255,255,255,0.13)'}
						opacity={filled ? 1 : lit ? 0.35 + 0.65 * lit : first ? 1 : 1}
					/>
				);
			})}
			<line x1={p.x - 6} y1={BASE + 2} x2={p.x + PANEL_W + 6} y2={BASE + 2} stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
			{/* halfway line */}
			<line x1={p.x + 26 * BW} y1={BASE - 430} x2={p.x + 26 * BW} y2={BASE + 14} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 8" opacity={0.75 * halfLine} />
		</g>
	);

	// counters
	const vA = savedA(wInt);
	const vB = savedB(wInt);
	const counter = (p: Panel, v: number, pulse: number, pop: number) => (
		<div style={{position: 'absolute', left: p.x - 10, width: PANEL_W + 20, top: 640, textAlign: 'center', opacity: Math.min(1, pop * 2), transform: `scale(${0.85 + 0.15 * pop})`}}>
			<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 3, color: p.c}}>{p.name}</div>
			<div style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, color: C.muted, marginTop: 2}}>{p.sub}</div>
			<div style={{marginTop: 6, fontSize: 30, fontWeight: 800, letterSpacing: 2, color: wInt >= WEEKS ? C.ink : C.muted, opacity: fadeIn(frame, T.halfway - 4)}}>{wInt >= WEEKS ? 'SAME TOTAL' : 'SAVED'}</div>
			<div style={{fontSize: 72, fontWeight: 900, color: C.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1.05, transform: `scale(${pulse})`, opacity: fadeIn(frame, T.halfway - 4)}}>{usd(v)}</div>
		</div>
	);

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<CharcoalStage lightY={1000} light={0.8 + 0.4 * sameOn} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{stairs(PA, amountA, sweepA, T.startA, false)}
					{stairs(PB, amountB, sweepB, T.startB, true)}
					{/* HARD WEEKS brackets: end of A, start of B */}
					<g opacity={hardOn}>
						<path d={`M ${PA.x + 40 * BW} ${BASE + 14} l 0 14 l ${12 * BW} 0 l 0 -14`} fill="none" stroke={C.accent} strokeWidth={4} />
						<path d={`M ${PB.x} ${BASE + 14} l 0 14 l ${12 * BW} 0 l 0 -14`} fill="none" stroke={GOLD} strokeWidth={4} />
					</g>
				</svg>
				{counter(PA, vA, pulseA, labelA)}
				{counter(PB, vB, pulseB, labelB)}

				{/* first-step tags during "one dollar" / "fifty-two" */}
				<div style={{position: 'absolute', left: PA.x - 30, top: BASE - 70, fontSize: 30, fontWeight: 900, color: C.accent, opacity: fadeIn(frame, T.startA + 6) * (1 - prog(frame, T.halfway, 8))}}>$1</div>
				<div style={{position: 'absolute', left: PB.x - 78, top: BASE - 52 * UNIT + 6, fontSize: 30, fontWeight: 900, color: GOLD, opacity: fadeIn(frame, T.startB + 6) * (1 - prog(frame, T.halfway, 8))}}>$52</div>

				{/* both save the same total (setup), and again at the end */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: 762, textAlign: 'center', opacity: totalOn}}>
					<span style={{display: 'inline-block', padding: '8px 24px', borderRadius: 30, border: `3px solid ${C.ink}`, fontSize: 34, fontWeight: 900, letterSpacing: 2, color: C.ink, background: dmm.v2.bg}}>BOTH SAVE {usd(TOTAL.value)} IN A YEAR</span>
				</div>

				{/* HARD WEEKS labels */}
				<div style={{position: 'absolute', left: PA.x + 46 * BW - 80, width: 160, top: BASE + 36, textAlign: 'center', fontSize: 22, fontWeight: 900, letterSpacing: 2, color: C.accent, opacity: hardOn}}>HARD · DEC</div>
				<div style={{position: 'absolute', left: PB.x + 6 * BW - 80, width: 160, top: BASE + 36, textAlign: 'center', fontSize: 22, fontWeight: 900, letterSpacing: 2, color: GOLD, opacity: hardOn}}>HARD · JAN</div>
				<div style={{position: 'absolute', left: PB.x + 6 * BW, top: BASE + 72, fontSize: 24, fontWeight: 900, letterSpacing: 1, color: '#0B140F', background: GOLD, borderRadius: 10, padding: '3px 10px', whiteSpace: 'nowrap', transform: `translateX(-50%) scale(${motiv})`, transformOrigin: 'center center'}}>
					✓ WHILE MOTIVATED
				</div>

				{/* week scrubber */}
				<div style={{position: 'absolute', left: 90, width: 860, top: BASE + 118, opacity: fadeIn(frame, T.halfway - 6)}}>
					<div style={{height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.15)'}}>
						<div style={{height: 8, borderRadius: 4, width: `${(weeks / WEEKS) * 100}%`, background: C.ink}} />
					</div>
					<div style={{marginTop: 10, textAlign: 'center', fontSize: 30, fontWeight: 900, letterSpacing: 3, color: C.ink, fontVariantNumeric: 'tabular-nums'}}>
						WEEK {Math.max(1, wInt)} OF {WEEKS}
						{wInt >= 26 && wInt < 27 ? <span style={{color: C.muted}}> · HALFWAY</span> : null}
					</div>
				</div>

			</AbsoluteFill>

			{/* the "aha" payoff frame (right before the CTA) */}
			<div style={{position: 'absolute', left: dmm.safe.left, width: 936, top: 400, textAlign: 'center', opacity: Math.min(1, headOn * 1.5), transform: `translateY(${24 * (1 - headOn)}px)`}}>
				<div style={{fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.08}}>DO THE BIG WEEKS FIRST.</div>
				<div style={{fontSize: 44, fontWeight: 900, color: C.accent, lineHeight: 1.15, marginTop: 6}}>
					{usd(HALF_B.value)} BY HALFWAY, NOT {usd(HALF_A.value)}.
				</div>
			</div>

			<ChunkCaptions chunks={CHUNKS} y={210} size={88} />
			<HookStamp small="THE 52-WEEK CHALLENGE" big="IS BACKWARDS" bigSize={112} y={400} out={T.hookOut} bigColor={GOLD} />
			<CTACard at={T.cta} y={1434} prompt="SAVE THIS FOR YOUR JANUARY RESET" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				EXAMPLE: the 52-week money challenge ($1 to $52 a week, or $52 to $1). Simple sums, before any interest. Not advice.
			</div>

			<FilmFinish grain={0.04} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && <Narration ep="DMM-020" offset={VO_OFFSET} sfx="daily/audio/dmm020-sfx-v01.wav" />}
		</AbsoluteFill>
	);
};
