// DMM-015 · "In one bad year stocks fell 37%." (narrated: creator's "Stack voice")
// A building cut open: two elevator shafts, floors marked in percent around the START floor.
// 1 YEAR car: the worst single year since 1950 → plunges to the −37% basement (J.P. Morgan Guide to the Markets).
// 20 YEARS car: the worst 20-year stretch since 1950 → still climbs to +6% a year.
// Payoff: EXAMPLE $10,000 at 6% a year for 20 years → $32,071. Past results don't guarantee future returns.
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
import {END, FROM_YEAR, START, WORST_1Y, WORST_20Y, YEARS} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const RED = '#FF5A4E';
const PX = 8; // px per percent
const Y0 = 900; // the START floor (0%)
const yOf = (pct: number) => Y0 - pct * PX;
const FLOORS = [10, 0, -10, -20, -30, -40];
const B_LEFT = 120;
const B_RIGHT = 920;
const SA = 300; // shaft A centre (1 YEAR)
const SB = 680; // shaft B centre (20 YEARS)
const SW = 200; // shaft width
const CAR_W = 168;
const CAR_H = 104;
const TOP_Y = Y0 - 22 * 8; // building top (+22%)
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

const Car: React.FC<{x: number; floorY: number; color: string; value: string; sub: string; tilt: number; glow: number}> = ({x, floorY, color, value, sub, tilt, glow}) => (
	<g transform={`translate(${x} ${floorY}) rotate(${tilt})`}>
		<line x1={0} y1={-CAR_H} x2={0} y2={TOP_Y - floorY} stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
		<rect x={-CAR_W / 2} y={-CAR_H} width={CAR_W} height={CAR_H} rx={10} fill="#1B211E" stroke={color} strokeWidth={5 + 4 * glow} />
		<line x1={0} y1={-CAR_H + 8} x2={0} y2={-8} stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
		<text x={0} y={-CAR_H + 52} textAnchor="middle" fontSize={44} fontWeight={900} fill={color} fontFamily={dmm.font} style={{fontVariantNumeric: 'tabular-nums'}}>
			{value}
		</text>
		<text x={0} y={-CAR_H + 84} textAnchor="middle" fontSize={20} fontWeight={800} letterSpacing={1} fill={C.ink} fontFamily={dmm.font}>
			{sub}
		</text>
	</g>
);

export const DMM015: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// 1-YEAR car: idle bob, then a fast drop with a bounce at the bottom
	const dropP = prog(frame, T.drop, T.dropEnd - T.drop, (t) => t * t);
	const landed = frame >= T.dropEnd;
	const bounce = landed ? Math.sin((frame - T.dropEnd) / 2.2) * 14 * Math.exp(-(frame - T.dropEnd) / 8) : 0;
	const shake = frame >= T.scary && frame < T.scary + 16 ? Math.sin(frame * 2.3) * 3 : 0;
	const aPct = WORST_1Y.value * dropP;
	const idle = Math.sin(frame / 10) * 3;
	const aY = yOf(aPct) + bounce + (frame < T.drop ? idle : 0);
	// 20-YEAR car: steady climb
	const riseP = prog(frame, T.rise, T.riseEnd - T.rise, E.inOut);
	const bPct = WORST_20Y.value * riseP;
	const bY = yOf(bPct) + (frame < T.rise ? -idle : 0);
	const hl20 = fadeIn(frame, T.look20, 10);
	const riseDone = frame >= T.riseEnd;
	const riseFlash = riseDone ? Math.max(0, 1 - (frame - T.riseEnd) / 18) : 0;

	// EXAMPLE counter
	const exP = prog(frame, T.example, T.exampleEnd - T.example, E.inOut);
	const exVal = START.value * Math.pow(1 + WORST_20Y.value / 100, YEARS * exP);
	const exDone = frame >= T.exampleEnd;
	const exYear = Math.round(YEARS * exP);

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={0.8 + 0.4 * prog(frame, T.rise, 60)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px) translateX(${shake}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{/* building: above START tinted green, basement tinted red */}
					<rect x={B_LEFT} y={yOf(22)} width={B_RIGHT - B_LEFT} height={22 * PX} fill="rgba(54,217,121,0.07)" />
					<rect x={B_LEFT} y={Y0} width={B_RIGHT - B_LEFT} height={44 * PX} fill="rgba(255,90,78,0.08)" />
					<rect x={B_LEFT} y={yOf(22)} width={B_RIGHT - B_LEFT} height={66 * PX} rx={14} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={4} />
					{/* shafts */}
					{[SA, SB].map((x, i) => (
						<rect key={i} x={x - SW / 2} y={yOf(22)} width={SW} height={66 * PX} fill="rgba(0,0,0,0.25)" stroke={i === 1 ? `rgba(54,217,121,${0.25 + 0.6 * hl20})` : 'rgba(255,255,255,0.18)'} strokeWidth={3} />
					))}
					{/* floors */}
					{FLOORS.map((p) => (
						<g key={p}>
							<line x1={B_LEFT} y1={yOf(p)} x2={B_RIGHT} y2={yOf(p)} stroke={p === 0 ? '#F6EDE6' : 'rgba(255,255,255,0.2)'} strokeWidth={p === 0 ? 5 : 2} strokeDasharray={p === 0 ? undefined : '10 10'} />
							<text x={B_LEFT + 14} y={yOf(p) - 8} fontSize={22} fontWeight={900} fill={p === 0 ? C.ink : p > 0 ? C.accent : RED} fontFamily={dmm.font}>
								{p === 0 ? 'START' : `${p > 0 ? '+' : ''}${p}%`}
							</text>
						</g>
					))}
					{/* target marks */}
					<line x1={SA - SW / 2} y1={yOf(WORST_1Y.value)} x2={SA + SW / 2} y2={yOf(WORST_1Y.value)} stroke={RED} strokeWidth={4} opacity={fadeIn(frame, T.dropEnd - 4)} />
					<line x1={SB - SW / 2} y1={yOf(WORST_20Y.value)} x2={SB + SW / 2} y2={yOf(WORST_20Y.value)} stroke={C.accent} strokeWidth={4} opacity={fadeIn(frame, T.riseEnd - 4)} />
					{/* cars */}
					<Car x={SA} floorY={aY} color={frame >= T.drop + 2 ? RED : C.ink} value={`${Math.round(aPct)}%`} sub="IN 1 YEAR" tilt={landed ? bounce * 0.15 : 0} glow={0} />
					<Car x={SB} floorY={bY} color={frame >= T.look20 ? C.accent : C.ink} value={`+${bPct.toFixed(0)}%`} sub="A YEAR" tilt={0} glow={riseFlash} />
				</svg>

				{/* shaft titles */}
				{[
					{x: SA, title: '1 YEAR', sub: 'WORST SINGLE YEAR', color: RED, at: T.dropEnd - 6},
					{x: SB, title: '20 YEARS', sub: 'WORST 20-YEAR STRETCH', color: C.accent, at: T.look20 + 4},
				].map((s, i) => (
					<div key={i} style={{position: 'absolute', left: s.x - 170, width: 340, top: yOf(22) - 84, textAlign: 'center'}}>
						<div style={{fontSize: 34, fontWeight: 900, letterSpacing: 2, color: C.ink}}>{s.title}</div>
						<div style={{fontSize: 21, fontWeight: 900, letterSpacing: 1, color: s.color, opacity: fadeIn(frame, s.at)}}>{s.sub}</div>
					</div>
				))}
				<div style={{position: 'absolute', left: 0, width: 1080, top: yOf(-44) + 14, textAlign: 'center', fontSize: 22, fontWeight: 800, letterSpacing: 2, color: C.muted, opacity: fadeIn(frame, T.look20)}}>
					S&amp;P 500 RETURNS SINCE {FROM_YEAR}
				</div>

				{/* EXAMPLE payoff */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: 1316, display: 'flex', justifyContent: 'center', opacity: fadeIn(frame, T.example - 2)}}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 14, padding: '8px 26px', borderRadius: 18, border: `3px solid ${C.accent}`, background: 'rgba(54,217,121,0.08)', fontVariantNumeric: 'tabular-nums'}}>
						<span style={{fontSize: 22, fontWeight: 900, letterSpacing: 2, color: C.ink}}>EXAMPLE</span>
						<span style={{fontSize: 28, fontWeight: 800, color: C.muted}}>{usd(START.value)} AT +{WORST_20Y.value}%/YR</span>
						<span style={{fontSize: 22, fontWeight: 800, color: C.muted}}>{exDone ? `${YEARS} YRS` : `YR ${exYear}`} →</span>
						<span style={{fontSize: 48, fontWeight: 900, color: C.accent}}>{usd(exDone ? END.value : Math.round(exVal))}</span>
					</div>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="STOCKS IN ONE BAD YEAR" big={`${WORST_1Y.value}%`} bigSize={150} y={384} out={T.hookOut} bigColor={RED} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: '1 YEAR CAN HURT.', size: 60},
					{text: `WORST 20 YEARS: +${WORST_20Y.value}% A YEAR.`, size: 52, color: C.accent},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="GIVE YOUR MONEY TIME" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				S&amp;P 500 calendar-year total returns 1950–2025 (J.P. Morgan Guide to the Markets). <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · $10,000 at 6% a year. Past results don't guarantee future returns. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm015-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-015/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
