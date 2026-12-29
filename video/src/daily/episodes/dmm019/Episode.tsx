// DMM-019 · "More than half of Americans feel overwhelmed by money." (narrated: creator's "Stack voice")
// A tangled knot of coloured threads labelled MONEY WORRIES, each thread ending in a tag (BILLS, PRICES, DEBT,
// RENT, SURPRISES, SAVINGS). 53% of U.S. adults feel overwhelmed by their personal finances (Fidelity 2027
// Financial Resolutions study). "Don't try to fix everything": a FIX EVERYTHING? stamp is struck out. "Pick one
// goal and take one step": one green thread pulls free, straightens into a line ending at ONE GOAL, STEP 1 ✓.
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
import {dmm} from '../../theme';
import {NEXT_YEAR, OVERWHELMED, SURVEY_N} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GOLD = '#F5C542';
const RED = '#FF6B5A';
const GREEN = '#3FD07A';
const K = {x: 540, y: 925}; // knot centre
const N = 90; // samples per thread
const LINE = {x0: 150, x1: 690, y: 1215}; // the straight goal line
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);
// mix a hex colour toward the dark background (keeps tags opaque so the thread lines never show through)
const dimmed = (hex: string, o: number) => {
	const n = parseInt(hex.slice(1), 16);
	const bg = [12, 17, 14];
	const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.round(bg[i] + (v - bg[i]) * o));
	return `rgb(${c.join(',')})`;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

type Thread = {color: string; tag: string; tx: number; ty: number; a: number; b: number; ph: number; rx: number; ry: number; turns: number};
const THREADS: Thread[] = [
	{color: '#E8546B', tag: 'BILLS', tx: 225, ty: 735, a: 3, b: 2, ph: 0.3, rx: 190, ry: 150, turns: 1},
	{color: '#4FA3E0', tag: 'PRICES', tx: 855, ty: 735, a: 2, b: 3, ph: 1.1, rx: 170, ry: 165, turns: 1},
	{color: '#F08A3C', tag: 'DEBT', tx: 175, ty: 920, a: 5, b: 4, ph: 0.7, rx: 150, ry: 140, turns: 1},
	{color: '#9B6BE0', tag: 'RENT', tx: 885, ty: 920, a: 4, b: 5, ph: 2.0, rx: 160, ry: 150, turns: 1},
	{color: '#E0C04F', tag: 'SURPRISES', tx: 265, ty: 1100, a: 3, b: 4, ph: 2.6, rx: 175, ry: 130, turns: 1},
	{color: '#5FC8C0', tag: 'SAVINGS', tx: 815, ty: 1100, a: 4, b: 3, ph: 1.7, rx: 180, ry: 140, turns: 1},
];
const GOAL_THREAD: Thread = {color: GREEN, tag: 'ONE GOAL', tx: 0, ty: 0, a: 5, b: 3, ph: 0.9, rx: 120, ry: 110, turns: 1};

const knotPoints = (t: Thread, wob: number, scale: number, cy: number) => {
	const pts: [number, number][] = [];
	for (let i = 0; i < N; i++) {
		const u = (i / (N - 1)) * Math.PI * 2 * t.turns;
		const r = 0.5 + 0.5 * Math.sin(t.a * u + t.ph + wob);
		const ang = t.b * u + t.ph * 2 + wob * 0.7;
		const x = K.x + scale * t.rx * r * Math.cos(ang);
		const y = cy + scale * t.ry * r * Math.sin(ang);
		pts.push([x, y]);
	}
	return pts;
};
const toPath = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

const Tag: React.FC<{x: number; y: number; color: string; text: string; opacity?: number; scale?: number; strong?: boolean}> = ({x, y, color, text, opacity = 1, scale = 1, strong}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y,
			transform: `translate(-50%, -50%) scale(${scale})`,
			opacity: strong ? opacity : 1,
			padding: strong ? '10px 22px' : '6px 16px',
			borderRadius: 14,
			background: strong ? color : '#0C110E',
			border: `3px solid ${strong ? color : dimmed(color, opacity)}`,
			color: strong ? '#0B140F' : dimmed(color, opacity),
			fontSize: strong ? 38 : 28,
			fontWeight: 900,
			letterSpacing: 2,
			whiteSpace: 'nowrap',
		}}
	>
		{text}
	</div>
);

export const DMM019: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// stress wobble: fast and jittery until "pick", then calm
	const calm = prog(frame, T.pick, 30, E.inOut);
	const wob = Math.sin(frame / 7) * 0.16 * (1 - calm) + Math.sin(frame / 23) * 0.05 + frame * 0.004 * (1 - calm);
	const shake = (1 - calm) * Math.sin(frame * 1.7) * 2.2;
	const pullP = prog(frame, T.pull, 34, E.inOut);
	const dimP = prog(frame, T.pull, 24, E.out);
	const knotScale = 1 - 0.14 * dimP;
	const knotCy = K.y - 30 * dimP;

	// the goal thread: knot points → straight line, the free end first
	const gKnot = knotPoints(GOAL_THREAD, wob, knotScale, knotCy);
	const gPts: [number, number][] = gKnot.map((p, i) => {
		const lp = clamp01(pullP * 1.6 - 0.6 * (1 - i / (N - 1)));
		const lx = LINE.x0 + ((LINE.x1 - LINE.x0) * i) / (N - 1);
		return [p[0] + (lx - p[0]) * lp, p[1] + (LINE.y - p[1]) * lp];
	});

	const statOn = fadeIn(frame, T.stat, 10);
	const aloneP = sp(frame, fps, T.alone, 'bouncy');
	const fixOn = fadeIn(frame, T.fix, 6) * (1 - prog(frame, T.pick, 10));
	const strikeP = prog(frame, T.fix + 14, 10, E.out);
	const goalP = sp(frame, fps, T.goal + 4, 'bouncy');
	const stepP = sp(frame, fps, T.step, 'bouncy');
	const travel = frame >= T.voEnd ? ((frame - T.voEnd) % 50) / 50 : -1; // light dot travelling the line

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={0.8 + 0.35 * calm} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<g transform={`translate(${shake} 0)`} opacity={1 - 0.6 * dimP}>
						{THREADS.map((t, k) => {
							const pts = knotPoints(t, wob + k * 0.05, knotScale, knotCy);
							const end = pts[N - 1];
							return (
								<g key={t.tag}>
									<line x1={end[0]} y1={end[1]} x2={t.tx} y2={t.ty + 25} stroke={t.color} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
									<path d={toPath(pts)} fill="none" stroke={t.color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />
								</g>
							);
						})}
					</g>
					{/* the goal thread, drawn last so it sits on top */}
					<path d={toPath(gPts)} fill="none" stroke={GREEN} strokeWidth={pullP > 0 ? 12 : 8} opacity={0.75 + 0.25 * Math.min(1, pullP * 4)} strokeLinecap="round" strokeLinejoin="round" style={{filter: pullP > 0 ? `drop-shadow(0 0 ${10 * pullP}px ${GREEN})` : undefined}} />
					{travel >= 0 && <circle cx={LINE.x0 + (LINE.x1 - LINE.x0) * travel} cy={LINE.y} r={12} fill="#EFFFF4" opacity={Math.sin(Math.PI * travel)} />}
					{/* STEP 1 marker */}
					<g transform={`translate(${LINE.x0 + 0.42 * (LINE.x1 - LINE.x0)} ${LINE.y}) scale(${stepP})`}>
						<circle r={26} fill={GREEN} stroke="#0B140F" strokeWidth={4} />
						<path d="M -11 1 L -3 9 L 12 -8" fill="none" stroke="#0B140F" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
					</g>
				</svg>

				{/* knot label + worry tags */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: 688, textAlign: 'center', fontSize: 28, fontWeight: 900, letterSpacing: 4, color: C.muted, opacity: (1 - 0.5 * dimP) * fadeIn(frame, 2, 10)}}>
					MONEY WORRIES
				</div>
				{THREADS.map((t) => (
					<Tag key={t.tag} x={t.tx} y={t.ty + 25} color={t.color} text={t.tag} opacity={1 - 0.6 * dimP} />
				))}

				{/* FIX EVERYTHING? — struck out */}
				<div style={{position: 'absolute', left: K.x, top: K.y, transform: `translate(-50%, -50%) rotate(-6deg) scale(${1 + 0.12 * (1 - fadeIn(frame, T.fix, 8))})`, opacity: fixOn}}>
					<div style={{position: 'relative', padding: '10px 26px', borderRadius: 16, background: 'rgba(12,16,14,0.92)', border: `4px solid ${RED}`, color: RED, fontSize: 46, fontWeight: 900, letterSpacing: 2, whiteSpace: 'nowrap'}}>
						FIX EVERYTHING?
						<div style={{position: 'absolute', left: 18, right: 18, top: '50%', height: 7, borderRadius: 4, background: RED, transformOrigin: 'left center', transform: `scaleX(${strikeP})`}} />
					</div>
				</div>

				{/* the goal line's label */}
				<Tag x={LINE.x1 + 92} y={LINE.y} color={GREEN} text="ONE GOAL" strong scale={goalP} opacity={Math.min(1, goalP * 2)} />
				<div style={{position: 'absolute', left: LINE.x0 + 0.42 * (LINE.x1 - LINE.x0) - 100, width: 200, top: LINE.y + 40, textAlign: 'center', fontSize: 30, fontWeight: 900, letterSpacing: 3, color: GREEN, opacity: fadeIn(frame, T.step + 4)}}>
					STEP 1
				</div>
				{/* the statistic, settling where the hook was */}
				<div style={{position: 'absolute', left: dmm.safe.left, width: 936, top: 392, textAlign: 'center', opacity: statOn, transform: `translateY(${20 * (1 - statOn)}px)`}}>
					<div style={{fontSize: 104, fontWeight: 900, color: GOLD, lineHeight: 1}}>{OVERWHELMED.value}%</div>
					<div style={{marginTop: 8, fontSize: 30, fontWeight: 900, letterSpacing: 2, color: C.ink}}>OF U.S. ADULTS FEEL OVERWHELMED</div>
					<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: C.ink}}>BY THEIR FINANCES</div>
				</div>
				<div style={{position: 'absolute', left: 540, top: 604, transform: `translate(-50%, 0) scale(${aloneP})`, opacity: Math.min(1, aloneP * 2), padding: '6px 22px', borderRadius: 30, background: GOLD, color: '#0B140F', fontSize: 30, fontWeight: 900, letterSpacing: 2, whiteSpace: 'nowrap'}}>
					YOU'RE NOT ALONE
				</div>

			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="OVERWHELMED BY MONEY?" big={`${OVERWHELMED.value}% ARE`} bigSize={140} y={384} out={T.hookOut} bigColor={GOLD} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: "DON'T FIX EVERYTHING.", size: 60},
					{text: `ONE GOAL. ONE STEP. ${NEXT_YEAR}.`, size: 56, color: C.accent},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt={`COMMENT YOUR ONE GOAL FOR ${NEXT_YEAR}`} />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				{OVERWHELMED.value}% say they feel overwhelmed by their personal finances (Fidelity 2027 Financial Resolutions study, online survey of {SURVEY_N.toLocaleString('en-US')} U.S. adults, Oct 2026). Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm019-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-019/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
