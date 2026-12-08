// DMM-012 · "Eating out: $4,142 a year." (narrated: creator's "Stack voice")
// A kraft takeout bag tagged $4,142 A YEAR (BLS CE 2025 avg household, food away from home) ≈ $80 a week.
// Swap ONE takeout night a week (EXAMPLE $25) for a home meal (EXAMPLE $8) → saves $17 a week.
// Payoff: a dinner-plate ring fills one slice per week, 52 slices → $884 saved in a year.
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
import {EAT_OUT_YEAR, HOME_MEAL, PER_WEEK, SAVE_WEEK, SAVE_YEAR, TAKEOUT, WEEKS} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const KRAFT = '#C98F55';
const KRAFT_D = '#9E6A39';
const TOMATO = '#FF6B4A';
const RING_CX = 540;
const RING_CY = 1185;
const RING_R = 165;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

// Takeout bag, centred on (0,0), ~260 × 330.
const Bag: React.FC<{frame: number; steam: number}> = ({frame, steam}) => (
	<g>
		{[-50, 0, 50].map((dx, i) => {
			const t = ((frame / 40 + i * 0.33) % 1);
			return (
				<path
					key={i}
					d={`M ${dx} -190 q 18 -30 0 -60 q -18 -30 0 -60`}
					fill="none"
					stroke="rgba(255,255,255,0.55)"
					strokeWidth={8}
					strokeLinecap="round"
					opacity={steam * Math.sin(Math.PI * t)}
					transform={`translate(0 ${-40 * t})`}
				/>
			);
		})}
		<path d="M -60 -150 q 0 -60 60 -60 q 60 0 60 60" fill="none" stroke={KRAFT_D} strokeWidth={14} strokeLinecap="round" />
		<path d="M -130 -150 L 130 -150 L 112 170 L -112 170 Z" fill={KRAFT} stroke="#3A2610" strokeWidth={5} strokeLinejoin="round" />
		<path d="M -130 -150 L 130 -150 L 126 -110 L -126 -110 Z" fill={KRAFT_D} />
		{Array.from({length: 13}, (_, i) => (
			<path key={i} d={`M ${-130 + i * 20} -150 l 10 -14 l 10 14`} fill={KRAFT} stroke="#3A2610" strokeWidth={3} strokeLinejoin="round" />
		))}
		<circle cx={0} cy={30} r={62} fill={TOMATO} stroke="#3A2610" strokeWidth={4} />
		<text x={0} y={22} textAnchor="middle" fontSize={26} fontWeight={900} fill="#FFF6EC" fontFamily={dmm.font}>
			TAKE
		</text>
		<text x={0} y={52} textAnchor="middle" fontSize={26} fontWeight={900} fill="#FFF6EC" fontFamily={dmm.font}>
			OUT
		</text>
	</g>
);

// Home dinner plate, centred on (0,0), r 130.
const Plate: React.FC = () => (
	<g>
		<circle r={130} fill="#F4F1EA" stroke="#3A3A34" strokeWidth={5} />
		<circle r={96} fill="#E6DFD1" />
		<ellipse cx={-30} cy={20} rx={46} ry={32} fill="#B9773E" stroke="#6E4218" strokeWidth={4} />
		<circle cx={36} cy={-30} r={34} fill="#3FB86B" stroke="#1E6B3A" strokeWidth={4} />
		{[0, 1, 2].map((i) => (
			<rect key={i} x={28 + i * 14} y={24 + i * 6} width={12} height={40} rx={6} fill="#FF9A3C" stroke="#A8571A" strokeWidth={3} transform={`rotate(${-20 + i * 12} ${34 + i * 14} ${44 + i * 6})`} />
		))}
	</g>
);

const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
	const p = (a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
	return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`;
};

export const DMM012: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// layout phases: 0 = hero bag; 1 = side by side swap; 2 = shrunk above the plate ring
	const toSwap = prog(frame, T.swap, 26, E.inOut);
	const toRing = prog(frame, T.ringStart - 12, 24, E.inOut);
	const bagX = lerp(lerp(540, 300, toSwap), 300, toRing);
	const bagY = lerp(lerp(960, 900, toSwap), 700, toRing);
	const bagS = lerp(lerp(1.4, 0.92, toSwap), 0.62, toRing);
	const plateIn = sp(frame, fps, T.plate, 'bouncy');
	const plateX = 770;
	const plateY = lerp(900, 700, toRing);
	const plateS = lerp(0.92, 0.62, toRing) * Math.min(1, plateIn);
	const sway = Math.sin(frame / 11) * 2.2;

	const tagOn = frame < T.swap + 14 ? fadeIn(frame, T.bagTag - 30, 10) * (1 - prog(frame, T.swap, 12)) : 0;
	const tagPop = 1 + 0.12 * (1 - sp(frame, fps, T.bagTag, 'bouncy'));
	const weekOn = fadeIn(frame, T.week) * (1 - prog(frame, T.swap, 10));
	const priceOn = fadeIn(frame, T.prices);
	const priceSwap = sp(frame, fps, T.eightAt, 'bouncy');
	const savesP = sp(frame, fps, T.saves, 'bouncy');
	const savesY = lerp(1160, 895, toRing);
	const arrowOn = fadeIn(frame, T.plate - 2, 12);

	const ringOn = fadeIn(frame, T.ringStart + 8, 10);
	const ringP = prog(frame, T.ringStart + 10, T.ringEnd - T.ringStart - 10, E.inOut);
	const slices = Math.min(WEEKS, Math.floor(ringP * WEEKS + 1e-6));
	const saved = slices * SAVE_WEEK.value;
	const done = frame >= T.ringEnd;
	const doneFlash = done ? Math.max(0, 1 - (frame - T.ringEnd) / 18) : 0;
	const lastSlice = Math.floor(ringP * WEEKS * 4) % 4 === 0 ? 1 : 0.6;

	const priceText = (x: number, y: number, s: number, label: string, price: string, color: string, op: number, scale = 1) => (
		<g opacity={op}>
			<text x={x} y={y - 215 * s} textAnchor="middle" fontSize={34 * Math.max(s / 0.92, 0.85)} fontWeight={900} letterSpacing={2} fill={C.ink} fontFamily={dmm.font}>
				{label}
			</text>
			<text x={x} y={y + 250 * s} textAnchor="middle" fontSize={78 * s / 0.92 * scale} fontWeight={900} fill={color} fontFamily={dmm.font}>
				{price}
			</text>
		</g>
	);

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={0.9 + 0.35 * prog(frame, T.ringStart, 80)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{/* swap arrow between bag and plate */}
					<g opacity={arrowOn * (1 - toRing * 0.35)}>
						<path d={`M 430 ${bagY - 30} Q 535 ${bagY - 110} 640 ${bagY - 30}`} fill="none" stroke={C.accent} strokeWidth={8} strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - arrowOn)} />
						<path d={`M 640 ${bagY - 30} l -30 -6 m 30 6 l -10 -28`} stroke={C.accent} strokeWidth={8} strokeLinecap="round" fill="none" />
						<text x={535} y={bagY - 112} textAnchor="middle" fontSize={30 * lerp(1, 0.75, toRing)} fontWeight={900} letterSpacing={3} fill={C.accent} fontFamily={dmm.font}>
							SWAP
						</text>
					</g>

					{/* the takeout bag */}
					<g transform={`translate(${bagX} ${bagY}) rotate(${sway}) scale(${bagS})`}>
						<Bag frame={frame} steam={prog(frame, T.hookOut, 15) * (1 - toSwap)} />
					</g>
					{/* price tag hanging from the bag (hero phase only) */}
					{tagOn > 0 && (
						<g opacity={tagOn} transform={`translate(${bagX + 110 * bagS} ${bagY - 100 * bagS}) rotate(${8 + Math.sin(frame / 9) * 3}) scale(${tagPop})`}>
							<line x1={-40} y1={-20} x2={0} y2={0} stroke={C.ink} strokeWidth={3} />
							<rect x={0} y={-34} width={200} height={104} rx={14} fill="#FFF6EC" stroke="#3A2610" strokeWidth={4} />
							<circle cx={18} cy={-16} r={6} fill="#3A2610" />
							<text x={110} y={14} textAnchor="middle" fontSize={44} fontWeight={900} fill={TOMATO} fontFamily={dmm.font}>
								{usd(EAT_OUT_YEAR.value)}
							</text>
							<text x={110} y={50} textAnchor="middle" fontSize={22} fontWeight={900} letterSpacing={2} fill="#3A2610" fontFamily={dmm.font}>
								A YEAR
							</text>
						</g>
					)}
					{priceText(bagX, bagY, bagS, 'TAKEOUT NIGHT', usd(TAKEOUT.value), TOMATO, priceOn * toSwap)}

					{/* the home plate */}
					{plateIn > 0.01 && (
						<g transform={`translate(${plateX} ${plateY}) rotate(${frame * 0.15}) scale(${plateS})`}>
							<Plate />
						</g>
					)}
					{priceText(plateX, plateY, lerp(0.92, 0.62, toRing), 'HOME MEAL', usd(HOME_MEAL.value), C.accent, Math.min(1, plateIn) * (frame < T.prices ? 0 : 1) * prog(frame, T.eightAt - 2, 8), 1 + 0.15 * (1 - priceSwap))}
					{/* label above the plate appears before the price */}
					<text x={plateX} y={plateY - 215 * lerp(0.92, 0.62, toRing)} textAnchor="middle" fontSize={34 * lerp(1, 0.85, toRing)} fontWeight={900} letterSpacing={2} fill={C.ink} fontFamily={dmm.font} opacity={fadeIn(frame, T.plate + 4) * (frame >= T.eightAt ? 0 : 1)}>
						HOME MEAL
					</text>

					{/* plate ring: one slice per week */}
					<g opacity={ringOn}>
						<circle cx={RING_CX} cy={RING_CY} r={RING_R - 26} fill="#F4F1EA" opacity={0.08} />
						{Array.from({length: WEEKS}, (_, i) => {
							const a0 = -Math.PI / 2 + (i / WEEKS) * Math.PI * 2 + 0.012;
							const a1 = -Math.PI / 2 + ((i + 1) / WEEKS) * Math.PI * 2 - 0.012;
							const on = i < slices;
							return <path key={i} d={arcPath(RING_CX, RING_CY, RING_R, a0, a1)} fill="none" stroke={on ? C.accent : 'rgba(255,255,255,0.13)'} strokeWidth={on && i === slices - 1 && !done ? 52 * lastSlice + 40 * (1 - lastSlice) : 44} />;
						})}
						<text x={RING_CX} y={RING_CY - 40} textAnchor="middle" fontSize={24} fontWeight={900} letterSpacing={3} fill={C.muted} fontFamily={dmm.font}>
							SAVED
						</text>
						<text x={RING_CX} y={RING_CY + 30} textAnchor="middle" fontSize={78 * (1 + 0.18 * doneFlash)} fontWeight={900} fill={C.accent} fontFamily={dmm.font} style={{fontVariantNumeric: 'tabular-nums'}}>
							{usd(saved)}
						</text>
						<text x={RING_CX} y={RING_CY + 72} textAnchor="middle" fontSize={22} fontWeight={800} letterSpacing={2} fill={C.ink} fontFamily={dmm.font}>
							{done ? 'IN ONE YEAR' : `WEEK ${Math.max(1, slices)} OF ${WEEKS}`}
						</text>
					</g>
				</svg>

				{/* ≈ $80 a week */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: 1250, display: 'flex', justifyContent: 'center', opacity: weekOn}}>
					<div style={{padding: '10px 28px', borderRadius: 999, border: `4px solid ${TOMATO}`, fontSize: 44, fontWeight: 900, color: C.ink, transform: `scale(${1 + 0.1 * (1 - sp(frame, fps, T.week, 'bouncy'))})`}}>
						≈ {usd(Math.round(PER_WEEK.value / 10) * 10)} A WEEK
					</div>
				</div>

				{/* saves $17 a week */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: savesY - 34, display: 'flex', justifyContent: 'center', opacity: Math.min(1, savesP * 1.5)}}>
					<div style={{padding: '8px 26px', borderRadius: 999, background: C.accent, color: C.bg, fontSize: lerp(40, 32, toRing), fontWeight: 900, letterSpacing: 1, transform: `scale(${0.7 + 0.3 * savesP})`}}>
						SAVES {usd(SAVE_WEEK.value)} EVERY WEEK
					</div>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="EATING OUT, AVERAGE HOME" big={`${usd(EAT_OUT_YEAR.value)}?`} bigSize={136} y={384} out={T.hookOut} bigColor={TOMATO} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'SAME DINNERS. ONE SWAP.', size: 58},
					{text: `+${usd(SAVE_YEAR.value)} A YEAR.`, size: 66, color: C.accent},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="SAVE THIS FOR YOUR NEXT TAKEOUT NIGHT" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				Avg U.S. household spent $4,142 on food away from home in 2025 (BLS Consumer Expenditure Surveys). <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · $25 takeout vs $8 home meal, once a week for 52 weeks. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm012-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-012/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
