// DMM-016 · "The average new car payment is $787." (narrated: creator's "Stack voice")
// A cart of cash rolls along a rail track every month to the LENDER (Edmunds Q3 2026 average new-vehicle
// payment: $787). The CAR LOAN bar hits 100%: PAID OFF. A lever flips the track switch: the same $787 cart now
// rolls into the YOU vault. EXAMPLE: 24 months → $18,888 saved (no interest shown).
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
import {MONTHS, PAYMENT, SAVED} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS, YOU_END} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GOLD = '#F5C542';
const STEEL = '#8E9AA6';
const ORANGE = '#FF8A3D';
const START = {x: 165, y: 1060};
const JUNC = {x: 470, y: 1060};
const LEND = {x: 760, y: 860};
const YOU = {x: 760, y: 1250};
const BS = 1.3; // building / vault scale
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

// position along START→JUNC→end, t in [0,1]
const along = (t: number, end: {x: number; y: number}) => {
	const L1 = JUNC.x - START.x;
	const L2 = Math.hypot(end.x - JUNC.x, end.y - JUNC.y);
	const d = t * (L1 + L2);
	if (d <= L1) return {x: START.x + d, y: START.y, a: 0};
	const u = (d - L1) / L2;
	return {x: lerp(JUNC.x, end.x, u), y: lerp(JUNC.y, end.y, u), a: (Math.atan2(end.y - JUNC.y, end.x - JUNC.x) * 180) / Math.PI};
};

const Rail: React.FC<{from: {x: number; y: number}; to: {x: number; y: number}; on: number}> = ({from, to, on}) => {
	const a = Math.atan2(to.y - from.y, to.x - from.x);
	const nx = -Math.sin(a) * 12;
	const ny = Math.cos(a) * 12;
	const n = Math.floor(Math.hypot(to.x - from.x, to.y - from.y) / 34);
	return (
		<g opacity={0.35 + 0.65 * on}>
			{Array.from({length: n}, (_, i) => {
				const t = (i + 0.5) / n;
				const x = lerp(from.x, to.x, t);
				const y = lerp(from.y, to.y, t);
				return <line key={i} x1={x - nx * 1.6} y1={y - ny * 1.6} x2={x + nx * 1.6} y2={y + ny * 1.6} stroke="#6B4E2E" strokeWidth={8} strokeLinecap="round" />;
			})}
			<line x1={from.x + nx} y1={from.y + ny} x2={to.x + nx} y2={to.y + ny} stroke={STEEL} strokeWidth={6} strokeLinecap="round" />
			<line x1={from.x - nx} y1={from.y - ny} x2={to.x - nx} y2={to.y - ny} stroke={STEEL} strokeWidth={6} strokeLinecap="round" />
		</g>
	);
};

const Cart: React.FC<{x: number; y: number; a: number; o: number}> = ({x, y, a, o}) => (
	<g transform={`translate(${x} ${y}) rotate(${a}) scale(1.4)`} opacity={o}>
		<path d="M -46 -62 L 46 -62 L 38 -14 L -38 -14 Z" fill={ORANGE} stroke="#5A2E10" strokeWidth={4} strokeLinejoin="round" />
		<rect x={-34} y={-82} width={68} height={22} rx={4} fill="#3FB86B" stroke="#1E6B3A" strokeWidth={3} />
		<text x={0} y={-36} textAnchor="middle" fontSize={24} fontWeight={900} fill="#2A1405" fontFamily={dmm.font}>
			${PAYMENT.value}
		</text>
		<circle cx={-24} cy={-8} r={9} fill="#222" stroke={STEEL} strokeWidth={3} />
		<circle cx={24} cy={-8} r={9} fill="#222" stroke={STEEL} strokeWidth={3} />
	</g>
);

export const DMM016: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// trips: to LENDER every tripSlow frames until the switch; to YOU every tripFast frames from youStart
	const toYou = frame >= T.flip;
	let cartT = 0;
	let target = LEND;
	let cartO = 1;
	if (!toYou) {
		cartT = (frame % T.tripSlow) / T.tripSlow;
	} else if (frame < T.youStart) {
		cartT = 0; // waiting at the start while the lever flips
		target = YOU;
		cartO = fadeIn(frame, T.flip + 6);
	} else if (frame < YOU_END) {
		cartT = ((frame - T.youStart) % T.tripFast) / T.tripFast;
		target = YOU;
	} else {
		cartT = 0;
		target = YOU;
		cartO = 0;
	}
	const pos = along(E.inOut(cartT), target);
	const lenderTrips = Math.min(Math.floor(frame / T.tripSlow), Math.floor(T.flip / T.tripSlow));
	const youTrips = frame < T.youStart ? 0 : Math.min(MONTHS, Math.floor((frame - T.youStart) / T.tripFast) + 1);
	const vaultFill = youTrips / MONTHS;
	const saved = youTrips * PAYMENT.value;
	const done = frame >= YOU_END;
	const doneFlash = done ? Math.max(0, 1 - (frame - YOU_END) / 18) : 0;
	const lenderFlash = !toYou ? Math.max(0, 1 - (frame % T.tripSlow) / 8) * (frame > T.tripSlow ? 1 : 0) : 0;

	// loan bar 80% → 100% at paidOff
	const loan = lerp(0.8, 1, prog(frame, 0, T.paidOff, (t) => t));
	const stampP = sp(frame, fps, T.paidOff, 'bouncy');
	const lever = prog(frame, T.flip, 12, E.inOut); // 0 = up (LENDER) → 1 = down (YOU)
	const switchOn = lever;

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={1000} light={0.8 + 0.4 * prog(frame, T.youStart, 60)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{/* loan bar */}
					<g>
						<text x={130} y={652} fontSize={26} fontWeight={900} letterSpacing={2} fill={C.ink} fontFamily={dmm.font}>
							CAR LOAN
						</text>
						<rect x={130} y={668} width={800} height={34} rx={17} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
						<rect x={133} y={671} width={794 * loan} height={28} rx={14} fill={loan >= 1 ? C.accent : STEEL} />
						<text x={930} y={652} textAnchor="end" fontSize={26} fontWeight={900} fill={loan >= 1 ? C.accent : C.ink} fontFamily={dmm.font}>
							{Math.round(loan * 100)}% PAID
						</text>
					</g>
					{frame >= T.paidOff - 1 && (
						<g transform={`translate(540 760) rotate(-8) scale(${0.6 + 0.4 * stampP})`} opacity={Math.min(1, stampP * 1.4) * (1 - prog(frame, T.youStart - 8, 8))}>
							<rect x={-150} y={-42} width={300} height={84} rx={12} fill="none" stroke={C.accent} strokeWidth={7} />
							<text x={0} y={18} textAnchor="middle" fontSize={54} fontWeight={900} letterSpacing={3} fill={C.accent} fontFamily={dmm.font}>
								PAID OFF
							</text>
						</g>
					)}

					{/* rails */}
					<Rail from={START} to={JUNC} on={1} />
					<Rail from={JUNC} to={LEND} on={1 - switchOn * 0.8} />
					<Rail from={JUNC} to={YOU} on={0.2 + switchOn * 0.8} />

					{/* LENDER building */}
					<g opacity={1 - 0.5 * switchOn} transform={`translate(${LEND.x} ${LEND.y}) scale(${BS}) translate(${-LEND.x} ${-LEND.y})`}>
						<path d={`M ${LEND.x + 10} ${LEND.y - 70} L ${LEND.x + 75} ${LEND.y - 112} L ${LEND.x + 140} ${LEND.y - 70} Z`} fill="#4A525A" stroke={STEEL} strokeWidth={4} strokeLinejoin="round" />
						<rect x={LEND.x + 14} y={LEND.y - 70} width={122} height={86} fill="#2C3237" stroke={lenderFlash > 0 ? ORANGE : STEEL} strokeWidth={4 + 4 * lenderFlash} />
						{[0, 1, 2, 3].map((i) => (
							<rect key={i} x={LEND.x + 26 + i * 28} y={LEND.y - 60} width={12} height={66} fill={STEEL} opacity={0.7} />
						))}
					</g>
					{/* YOU vault */}
					<g transform={`translate(${YOU.x} ${YOU.y}) scale(${BS}) translate(${-YOU.x} ${-YOU.y})`}>
						<rect x={YOU.x + 6} y={YOU.y - 84} width={134} height={124} rx={16} fill="#1B211E" stroke={GOLD} strokeWidth={5 + 4 * doneFlash} opacity={0.4 + 0.6 * switchOn} />
						<rect x={YOU.x + 14} y={YOU.y + 32 - 108 * vaultFill} width={118} height={108 * vaultFill} rx={10} fill={GOLD} opacity={0.85} />
						<circle cx={YOU.x + 73} cy={YOU.y - 22} r={22} fill="none" stroke={switchOn > 0.5 && vaultFill < 0.45 ? GOLD : '#3A2E10'} strokeWidth={6} opacity={0.4 + 0.6 * switchOn} />
					</g>

					{/* switch lever */}
					<g transform={`translate(${JUNC.x - 10} ${JUNC.y + 74})`}>
						<rect x={-26} y={-8} width={52} height={22} rx={6} fill="#3A3F44" stroke={STEEL} strokeWidth={3} />
						<g transform={`rotate(${lerp(-35, 35, lever)})`}>
							<line x1={0} y1={0} x2={0} y2={-70} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
							<circle cx={0} cy={-74} r={13} fill={lever > 0.5 ? GOLD : '#E05B4E'} />
						</g>
					</g>

					{/* the cart */}
					<Cart x={pos.x} y={pos.y} a={pos.a} o={cartO} />
				</svg>

				{/* labels */}
				<div style={{position: 'absolute', left: LEND.x - 10, width: 200, top: LEND.y + 28, textAlign: 'center', fontSize: 26, fontWeight: 900, letterSpacing: 2, color: STEEL, opacity: 1 - 0.5 * switchOn}}>LENDER</div>
				<div style={{position: 'absolute', left: YOU.x - 10, width: 200, top: YOU.y + 60, textAlign: 'center', fontSize: 30, fontWeight: 900, letterSpacing: 2, color: GOLD, opacity: 0.4 + 0.6 * switchOn}}>YOU</div>
				<div style={{position: 'absolute', left: JUNC.x - 140, width: 260, top: JUNC.y + 112, textAlign: 'center', fontSize: 20, fontWeight: 900, letterSpacing: 2, color: C.muted, opacity: fadeIn(frame, T.dontStop)}}>SWITCH THE TRACK</div>
				{/* month counters */}
				<div style={{position: 'absolute', left: 120, width: 400, top: 880, fontSize: 28, fontWeight: 800, letterSpacing: 1, color: C.ink, opacity: fadeIn(frame, T.months - 4) * (1 - switchOn), fontVariantNumeric: 'tabular-nums'}}>
					{usd(PAYMENT.value)} TO LENDER
					<div style={{fontSize: 22, color: C.muted, letterSpacing: 2}}>EVERY MONTH · TRIP {Math.max(1, lenderTrips)}</div>
				</div>
				<div style={{position: 'absolute', left: 80, width: 640, top: 1226, display: 'flex', justifyContent: 'flex-start', opacity: fadeIn(frame, T.youStart - 4)}}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 14, padding: '8px 26px', borderRadius: 18, border: `3px solid ${GOLD}`, background: 'rgba(245,197,66,0.1)', fontVariantNumeric: 'tabular-nums'}}>
						<span style={{fontSize: 22, fontWeight: 900, letterSpacing: 2, color: C.ink}}>EXAMPLE</span>
						<span style={{fontSize: 24, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap'}}>{done ? `${MONTHS} MONTHS` : `MONTH ${Math.max(1, youTrips)}`} · TO YOU</span>
						<span style={{fontSize: 50, fontWeight: 900, color: GOLD, display: 'inline-block', transform: `scale(${1 + 0.2 * doneFlash + (done ? 0.03 * Math.sin((frame - YOU_END) / 7) : 0)})`}}>{usd(saved)}</span>
					</div>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="AVERAGE NEW CAR PAYMENT" big={`${usd(PAYMENT.value)}`} bigSize={150} y={384} out={T.hookOut} bigColor={ORANGE} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'LOAN PAID OFF?', size: 60},
					{text: `KEEP PAYING YOU: ${usd(SAVED.value)}.`, size: 58, color: GOLD},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="SEND THIS TO SOMEONE WITH A CAR LOAN" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				Avg monthly payment on financed new vehicles, Q3 2026: $787 (Edmunds). <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · keep paying $787 to yourself for 24 months, no interest. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm016-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-016/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
