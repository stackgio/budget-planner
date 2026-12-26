// DMM-018 · "Your drawer might hold $244." (narrated: creator's "Stack voice")
// A front-view dresser: the top drawer slides open and GIFT CARD cards fan out of it while the drawer front
// counts up to $244, the average unused gift card balance among U.S. adults who have one (Bankrate/YouGov,
// Aug 2024). "Use it instead of cash": a checkout row rises in; on the left the wallet's CASH stays put (KEPT),
// on the right one gift card flies to the terminal and pays an EXAMPLE $40 grocery bill (PAID).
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
import {AVG_UNUSED, EXAMPLE_BILL, SURVEY_YEAR} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GOLD = '#F5C542';
const WOOD = '#8A5A34';
const WOOD_D = '#5E3B20';
const WOOD_L = '#A8744A';
const CARD_COLORS = ['#E8546B', '#4FA3E0', '#F5C542', '#9B6BE0', '#3FB86B'];
const DX = 190; // dresser left
const DW = 700; // dresser width
const TOP = 760; // top drawer front y
const FRONT_H = 150;
const ROW_Y = 1110; // checkout row top
const TERM = {x: 770, y: ROW_Y + 180}; // card lands over the keypad, below the screen
const CW = 190;
const CH = 120;
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const GiftCard: React.FC<{color: string; w?: number; h?: number}> = ({color, w = CW, h = CH}) => (
	<g>
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth={4} />
		<rect x={-w / 2} y={-h / 2 + 20} width={w} height={16} fill="rgba(255,255,255,0.35)" />
		<path d={`M ${w / 2 - 54} ${-h / 2 + 52} q 10 -18 20 0 q 10 -18 20 0`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
		<text x={-w / 2 + 16} y={h / 2 - 18} fontSize={24} fontWeight={900} fill="#fff" fontFamily={dmm.font} letterSpacing={1}>
			GIFT CARD
		</text>
	</g>
);

export const DMM018: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// drawer opens: front slides down and toward the viewer (slight scale), revealing the inside tray
	const openP = sp(frame, fps, T.open, 'snappy');
	const frontY = TOP + 46 * openP;
	const frontS = 1 + 0.05 * openP;
	const pulse = frame >= T.check ? 0.5 + 0.5 * Math.sin(((frame - T.check) / 30) * Math.PI * 2) : 0;
	const glow = fadeIn(frame, T.check, 6) * (0.5 + 0.5 * pulse);

	// counter on the drawer front
	const cntP = prog(frame, T.count, T.countEnd - T.count, E.inOut);
	const shown = Math.round(AVG_UNUSED.value * cntP);
	const counted = frame >= T.countEnd;
	const bump = counted ? 1 + 0.08 * (1 - sp(frame, fps, T.countEnd, 'bouncy')) : 1;

	// fan of cards: rise out of the drawer one after another during the count
	const pivot = {x: 540, y: TOP + 40};
	const fan = CARD_COLORS.map((color, i) => {
		const n = CARD_COLORS.length;
		const p = sp(frame, fps, T.count + i * 6, 'bouncy');
		const ang = (i - (n - 1) / 2) * 15 * p;
		const lift = 150 * p;
		return {color, i, p, ang, lift};
	});
	// the middle card (index 2) is the one that pays
	const flyP = prog(frame, T.instead, 22, E.inOut);
	const inSlot = frame >= T.instead + 22;
	const payer = fan[2];
	const payerStart = {x: pivot.x, y: pivot.y - payer.lift};
	const payerPos = {x: lerp(payerStart.x, TERM.x, flyP), y: lerp(payerStart.y, TERM.y, flyP) - 120 * Math.sin(Math.PI * flyP)};

	// checkout row
	const rowP = sp(frame, fps, T.checkout, 'smooth');
	const rowY = ROW_Y + 80 * (1 - rowP);
	const keptP = sp(frame, fps, T.cash, 'bouncy');
	const paidP = sp(frame, fps, T.paid, 'bouncy');
	const payoff = prog(frame, T.voEnd, 30, E.out);
	const billFan = 4 + 6 * payoff + Math.sin(frame / 10) * 1.5 * payoff;

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={880} light={0.85 + 0.3 * glow} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<defs>
						<radialGradient id="glow18" cx="50%" cy="50%" r="50%">
							<stop offset="0%" stopColor={GOLD} stopOpacity={0.55} />
							<stop offset="100%" stopColor={GOLD} stopOpacity={0} />
						</radialGradient>
					</defs>
					{/* dresser body */}
					<rect x={DX} y={TOP - 40} width={DW} height={360} rx={18} fill={WOOD_D} />
					<rect x={DX - 20} y={TOP - 62} width={DW + 40} height={30} rx={10} fill={WOOD_L} />
					<rect x={DX + 30} y={TOP + 320} width={34} height={44} rx={6} fill={WOOD_D} />
					<rect x={DX + DW - 64} y={TOP + 320} width={34} height={44} rx={6} fill={WOOD_D} />
					{/* drawer cavity (dark) appears as it opens */}
					<rect x={DX + 24} y={TOP - 20} width={DW - 48} height={FRONT_H + 10} rx={10} fill="#1C120A" opacity={openP} />
					{/* glow behind the drawer on "check your drawer" */}
					<ellipse cx={540} cy={TOP + 40} rx={420} ry={260} fill="url(#glow18)" opacity={glow} />
					{/* the fan of cards (behind the drawer front) */}
					{fan.map((c) =>
						c.i === 2 && frame >= T.instead ? null : (
							<g key={c.i} transform={`translate(${pivot.x} ${pivot.y}) rotate(${c.ang}) translate(0 ${-c.lift})`} opacity={Math.min(1, c.p * 3)}>
								<GiftCard color={c.color} />
							</g>
						),
					)}
					{/* drawer front (in front of the cards) */}
					<g transform={`translate(540 ${frontY + FRONT_H / 2}) scale(${frontS}) translate(-540 ${-(frontY + FRONT_H / 2)})`}>
						<rect x={DX + 14} y={frontY} width={DW - 28} height={FRONT_H} rx={14} fill={WOOD} stroke={glow > 0 ? GOLD : WOOD_D} strokeWidth={4 + 6 * glow} />
						<rect x={DX + 34} y={frontY + 16} width={DW - 68} height={FRONT_H - 32} rx={10} fill="none" stroke={WOOD_L} strokeWidth={3} opacity={0.6} />
					</g>
					{/* lower drawer */}
					<rect x={DX + 14} y={TOP + 170} width={DW - 28} height={140} rx={14} fill={WOOD} stroke={WOOD_D} strokeWidth={4} />
					<rect x={540 - 50} y={TOP + 232} width={100} height={16} rx={8} fill={WOOD_D} opacity={1 - fadeIn(frame, T.average - 6, 6)} />

					{/* checkout row */}
					<g transform={`translate(0 ${rowY - ROW_Y})`} opacity={rowP}>
						{/* wallet with cash */}
						<g transform={`translate(290 ${ROW_Y + 112})`}>
							{[0, 1, 2].map((k) => (
								<g key={k} transform={`rotate(${(k - 1) * billFan}) translate(0 ${-60 - k * 4})`}>
									<rect x={-92} y={-40} width={184} height={80} rx={8} fill="#7FCB8A" stroke="#2E6B3A" strokeWidth={4} />
									<circle r={22} fill="none" stroke="#2E6B3A" strokeWidth={4} />
									<text x={0} y={9} textAnchor="middle" fontSize={26} fontWeight={900} fill="#2E6B3A" fontFamily={dmm.font}>$</text>
								</g>
							))}
							<rect x={-130} y={-50} width={260} height={130} rx={22} fill="#3A2A1E" stroke="#1E140C" strokeWidth={5} />
							<rect x={60} y={-6} width={70} height={44} rx={12} fill="#4E3A2A" stroke="#1E140C" strokeWidth={4} />
							<text x={-20} y={30} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.ink} fontFamily={dmm.font} letterSpacing={3}>CASH</text>
						</g>
						{/* card terminal */}
						<g transform={`translate(770 ${ROW_Y + 100})`}>
							<rect x={-120} y={-110} width={240} height={250} rx={28} fill="#2B3138" stroke="#11161B" strokeWidth={5} />
							<rect x={-96} y={-90} width={192} height={96} rx={10} fill={frame >= T.paid ? '#173D26' : '#0E1A22'} />
							<text x={0} y={-56} textAnchor="middle" fontSize={16} fontWeight={800} fill={C.muted} fontFamily={dmm.font} letterSpacing={0.5}>
								GROCERIES · EXAMPLE
							</text>
							<text x={0} y={-16} textAnchor="middle" fontSize={40} fontWeight={900} fill={frame >= T.paid ? C.accent : C.ink} fontFamily={dmm.font}>
								{frame >= T.paid ? 'PAID ✓' : usd(EXAMPLE_BILL.value)}
							</text>
							{[0, 1, 2].map((r) => [0, 1, 2].map((q) => <rect key={`${r}${q}`} x={-66 + q * 48} y={28 + r * 30} width={36} height={20} rx={5} fill="#46505A" />))}
							<rect x={-100} y={12} width={200} height={10} rx={5} fill="#11161B" />
						</g>
					</g>
					{/* the paying card: flies from the fan into the terminal slot */}
					{frame >= T.instead && (
						<g transform={`translate(${payerPos.x} ${payerPos.y + (inSlot ? 6 * paidP : 0)}) rotate(${lerp(0, -8, flyP)}) scale(${lerp(1, 0.62, flyP)})`}>
							<GiftCard color={payer.color} />
						</g>
					)}
				</svg>

				{/* counter on the drawer front */}
				<div
					style={{
						position: 'absolute',
						left: DX,
						width: DW,
						top: frontY + 18 + 4 * openP,
						textAlign: 'center',
						fontSize: 96,
						fontWeight: 900,
						color: GOLD,
						fontVariantNumeric: 'tabular-nums',
						opacity: fadeIn(frame, T.count - 4),
						transform: `scale(${bump * frontS})`,
						textShadow: '0 4px 0 rgba(0,0,0,0.35)',
					}}
				>
					{usd(shown)}
				</div>
				{/* label on the lower drawer */}
				<div style={{position: 'absolute', left: DX, width: DW, top: TOP + 208, textAlign: 'center', opacity: fadeIn(frame, T.average - 2)}}>
					<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: C.ink}}>AVERAGE LEFT ON UNUSED</div>
					<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: GOLD, opacity: fadeIn(frame, T.label - 2)}}>GIFT CARDS · U.S., {SURVEY_YEAR}</div>
				</div>
				{/* checkout labels */}
				<div style={{position: 'absolute', left: 120, width: 340, top: rowY + 238, textAlign: 'center', opacity: rowP}}>
					<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: C.muted}}>YOUR CASH</div>
					<div
						style={{
							display: 'inline-block',
							marginTop: 6,
							fontSize: 34,
							fontWeight: 900,
							letterSpacing: 3,
							color: C.accent,
							border: `4px solid ${C.accent}`,
							borderRadius: 12,
							padding: '2px 16px',
							opacity: Math.min(1, keptP * 2),
							transform: `scale(${1.3 - 0.3 * keptP}) rotate(-4deg)`,
						}}
					>
						STAYS ✓
					</div>
				</div>
				<div style={{position: 'absolute', left: 600, width: 340, top: rowY + 238, textAlign: 'center', opacity: rowP}}>
					<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: C.muted}}>GIFT CARD</div>
					<div style={{display: 'inline-block', marginTop: 6, fontSize: 34, fontWeight: 900, letterSpacing: 3, color: GOLD, opacity: fadeIn(frame, T.instead + 10)}}>PAYS INSTEAD</div>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="YOUR DRAWER" big="$244?" bigSize={150} y={384} out={T.hookOut} bigColor={GOLD} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'GIFT CARDS ARE REAL MONEY.', size: 58},
					{text: 'SPEND THEM BEFORE CASH.', size: 56, color: C.accent},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="CHECK YOUR DRAWER TODAY" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				$244 = average unused gift card balance among U.S. adults who have one (Bankrate/YouGov survey, Aug 2024). The $40 bill is an EXAMPLE. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm018-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-018/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
