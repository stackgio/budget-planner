// DMM-009 · "Miss ten days and lose more than half." (narrated: creator's "Stack voice")
// Two people (A, B) each in a hot-air balloon; altitude = their money. Both start with the same
// $10,000 (J.P. Morgan, S&P 500 TR, 20 years to Dec 31 2025). Storms (the worst days) push both
// down; 10 golden gusts (the 10 best days) lift ONLY A, because B was out of the market on those
// days. They land at the verified values: A $80,619, B $35,866. The flight path between start and
// end is an ILLUSTRATION (labelled); no intermediate dollar values are shown.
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
import {BEST_DAYS, FIRST_YEAR, GAP, GUST, GUSTS, LAST_YEAR, LOSS_PCT, MISSED, PATH_A, RATIO, START, STAYED} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GROUND = 1250;
const TOP = 700; // basket bottom at $80,619 (envelope clears the headline)
const XA = 320;
const XB = 770;
const GOLD = '#F5C542';
const STORMS = [2008.8, 2020.2, 2022.6, 2025.27];
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

const yearAt = (f: number) => FIRST_YEAR + (LAST_YEAR + 1 - FIRST_YEAR) * Math.min(1, Math.max(0, (f - T.flightStart) / (T.flightEnd - T.flightStart)));
const frameOfYear = (y: number) => T.flightStart + ((y - FIRST_YEAR) / (LAST_YEAR + 1 - FIRST_YEAR)) * (T.flightEnd - T.flightStart);
const GUST_YEARS = 0.35; // a gust takes ~0.35 "years" of flight (≈ 4.5 frames)
// cumulative gust factor at year y (smooth), and the integer count
const gustFactor = (y: number) => GUSTS.reduce((acc, g) => acc * Math.pow(GUST, smooth((y - g) / GUST_YEARS)), 1);
const lerpPath = (path: [number, number][], y: number) => {
	if (y <= path[0][0]) return path[0][1];
	for (let i = 1; i < path.length; i++) {
		if (y <= path[i][0]) {
			const [y0, v0] = path[i - 1];
			const [y1, v1] = path[i];
			const t = smooth((y - y0) / (y1 - y0));
			return v0 + (v1 - v0) * t;
		}
	}
	return path[path.length - 1][1];
};
// B's base path = A's illustrative path without the gusts; A = B × gusts (so A visibly jumps on a gust)
const PATH_B: [number, number][] = PATH_A.map(([y, v]) => [y, v / gustFactor(y)]);
const valB = (y: number) => lerpPath(PATH_B, y);
const valA = (y: number) => valB(y) * gustFactor(y);
const yOf = (v: number) => GROUND - 80 - (v / STAYED.value) * (GROUND - 80 - TOP);

const Balloon: React.FC<{x: number; y: number; color: string; stripe: string; letter: string; dim?: boolean}> = ({x, y, color, stripe, letter, dim}) => {
	const r = 96;
	const cy = y - 46 - 30 - r; // envelope centre above ropes and basket
	return (
		<g opacity={dim ? 0.92 : 1}>
			{/* envelope */}
			<path d={`M${x} ${cy + r + 34}C${x - r * 1.25} ${cy + r * 0.6} ${x - r * 1.15} ${cy - r} ${x} ${cy - r}C${x + r * 1.15} ${cy - r} ${x + r * 1.25} ${cy + r * 0.6} ${x} ${cy + r + 34}Z`} fill={color} stroke={C.ink} strokeWidth={4} />
			<path d={`M${x} ${cy - r}C${x - r * 0.45} ${cy - r * 0.4} ${x - r * 0.45} ${cy + r * 0.6} ${x} ${cy + r + 34}C${x + r * 0.45} ${cy + r * 0.6} ${x + r * 0.45} ${cy - r * 0.4} ${x} ${cy - r}Z`} fill={stripe} opacity={0.9} />
			{/* ropes */}
			<line x1={x - 20} y1={cy + r + 26} x2={x - 24} y2={y - 46} stroke={C.ink} strokeWidth={3} />
			<line x1={x + 20} y1={cy + r + 26} x2={x + 24} y2={y - 46} stroke={C.ink} strokeWidth={3} />
			{/* basket with the person's letter */}
			<rect x={x - 32} y={y - 46} width={64} height={46} rx={6} fill="#3A2E22" stroke={C.ink} strokeWidth={4} />
			<text x={x} y={y - 12} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.ink} fontFamily={dmm.font}>
				{letter}
			</text>
		</g>
	);
};

const Cloud: React.FC<{x: number; y: number; s?: number; opacity?: number}> = ({x, y, s = 1, opacity = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
		{[
			[-70, 10, 48],
			[-20, -18, 62],
			[45, -4, 54],
			[90, 16, 38],
		].map(([cx, cy, r], i) => (
			<circle key={i} cx={cx} cy={cy} r={r} fill="#2A322E" stroke="rgba(255,255,255,0.28)" strokeWidth={3} />
		))}
		<rect x={-110} y={8} width={230} height={50} rx={25} fill="#2A322E" />
	</g>
);

export const DMM009: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const y = yearAt(frame);
	const flying = frame >= T.flightStart;
	const landed = frame >= T.flightEnd;
	const landFlash = landed ? Math.max(0, 1 - (frame - T.flightEnd) / 18) : 0;
	const intro = 120 * (1 - prog(frame, 0, 60, (t) => t));
	const drift = -40 * prog(frame, 60, 449 - 60, (t) => t);
	const bob = (k: number) => Math.sin(frame / 14 + k) * 6;
	const ya = yOf(valA(y)) + bob(0);
	const yb = yOf(valB(y)) + bob(1.7);
	const peopleIn = 1; // balloons A and B are the frame-0 subject (hook visual)
	const labelPulse = 1 + 0.12 * Math.max(0, 1 - Math.abs(frame - T.people - 6) / 10);

	// the storm nearest in time (worst days) and the gust nearest in time (best days)
	const stormT = STORMS.map((s) => (y - s) / 0.9).find((d) => d > -0.6 && d < 0.6);
	const gustNow = GUSTS.find((g) => y >= g - 0.05 && y < g + 0.55);
	const firstStorm = y < 2010;

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={760} light={0.9 + 0.4 * prog(frame, T.flightStart, T.flightEnd - T.flightStart, (t) => t)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{/* far clouds, always drifting */}
					<Cloud x={200 + ((frame * 0.6) % 700)} y={700} s={0.55} opacity={0.35} />
					<Cloud x={880 - ((frame * 0.45) % 700)} y={980} s={0.45} opacity={0.3} />
					{/* ground */}
					<line x1={110} y1={GROUND} x2={940} y2={GROUND} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
					{/* storm (worst days): a dark cloud with rain over both balloons */}
					{stormT !== undefined &&
						(() => {
							const a = Math.min(1, (0.6 - Math.abs(stormT)) * 3);
							const sy = Math.min(ya, yb) - 330;
							return (
								<g opacity={a}>
									{Array.from({length: 18}, (_, i) => {
										const rx = 380 + (i * 47) % 360;
										const ry = sy + 40 + ((frame * 16 + i * 53) % 240);
										return <line key={i} x1={rx} y1={ry} x2={rx - 4} y2={ry + 22} stroke="rgba(255,255,255,0.4)" strokeWidth={3} strokeLinecap="round" />;
									})}
									<Cloud x={545 + stormT * 40} y={sy} s={1.05} />
								</g>
							);
						})()}
					{/* gust (best day): golden wind lifting A only */}
					{gustNow !== undefined &&
						(() => {
							const p = (y - gustNow) / 0.55;
							const a = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
							return (
								<g opacity={a}>
									{[-40, 0, 40].map((dx, i) => (
										<path key={i} d={`M${XA + dx - 30} ${ya + 120 - p * 60}q30 -40 0 -80q-30 -40 0 -80`} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
									))}
								</g>
							);
						})()}
					{/* payoff: the gap between A and B after landing = the 10 missed days */}
					{landed &&
						(() => {
							const g = prog(frame, T.flightEnd + 4, 16);
							const yTop = ya - 20;
							const yBot = yTop + (yb - 20 - yTop) * g;
							return (
								<g>
									<line x1={545} y1={yTop} x2={545} y2={yBot} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
									<line x1={520} y1={yTop} x2={570} y2={yTop} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
									<line x1={520} y1={yBot} x2={570} y2={yBot} stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={g} />
									<line x1={430} y1={yTop} x2={520} y2={yTop} stroke={GOLD} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
									<line x1={570} y1={yb - 20} x2={660} y2={yb - 20} stroke={GOLD} strokeWidth={2} strokeDasharray="6 8" opacity={0.7 * g} />
								</g>
							);
						})()}
					<g opacity={peopleIn}>
						<Balloon x={XB} y={yb} color="#4B5563" stripe="#6B7280" letter="B" dim />
						<Balloon x={XA} y={ya} color="#1E7F4A" stripe={C.accent} letter="A" />
					</g>
				</svg>

				{/* storm / gust labels (first time they appear, then compact) */}
				{stormT !== undefined && (
					<div style={{position: 'absolute', left: 345, width: 400, top: Math.min(ya, yb) - 352, textAlign: 'center', fontSize: firstStorm ? 26 : 22, fontWeight: 900, letterSpacing: 2, color: C.ink, opacity: Math.min(1, (0.6 - Math.abs(stormT)) * 3)}}>
						WORST DAYS
					</div>
				)}
				{gustNow !== undefined && (
					<>
						<div style={{position: 'absolute', left: XA - 180, width: 160, top: ya - 120, textAlign: 'right'}}>
							<span style={{display: 'inline-block', padding: '4px 12px', borderRadius: 999, background: GOLD, color: C.bg, fontSize: 22, fontWeight: 900, whiteSpace: 'nowrap'}}>BEST DAY ↑</span>
						</div>
						<div style={{position: 'absolute', left: XB - 80, width: 160, top: yb + 10, textAlign: 'center'}}>
							<span style={{display: 'inline-block', padding: '4px 12px', borderRadius: 999, background: 'rgba(156,163,175,0.35)', color: C.ink, fontSize: 22, fontWeight: 900, whiteSpace: 'nowrap'}}>✕ MISSED</span>
						</div>
					</>
				)}

				{landed && (
					<div style={{position: 'absolute', left: 445, width: 200, top: (ya + yb) / 2 - 70, textAlign: 'center', opacity: fadeIn(frame, T.flightEnd + 14, 10), transform: `scale(${0.6 + 0.4 * sp(frame, fps, T.flightEnd + 14, 'bouncy')})`}}>
						<div style={{display: 'inline-block', padding: '8px 14px', borderRadius: 16, background: GOLD, color: C.bg, textAlign: 'center'}}>
							<div style={{fontSize: 24, fontWeight: 900, letterSpacing: 1, whiteSpace: 'nowrap'}}>{BEST_DAYS.value} DAYS =</div>
							<div style={{fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.05}}>{usd(GAP.value)}</div>
						</div>
					</div>
				)}

				{/* label the metaphor: balloon height = money */}
				<div style={{position: 'absolute', left: 445, width: 200, top: 770, textAlign: 'center', opacity: Math.min(fadeIn(frame, T.people + 6, 10), 1 - prog(frame, T.thirtysix - 20, 12))}}>
					<span style={{display: 'inline-block', padding: '6px 14px', borderRadius: 999, background: 'rgba(8,13,10,0.75)', border: '2px solid rgba(255,255,255,0.25)', color: C.ink, fontSize: 22, fontWeight: 900, letterSpacing: 1, whiteSpace: 'nowrap'}}>↑ HEIGHT = MONEY</span>
				</div>

				{/* year ticker */}
				<div style={{position: 'absolute', left: 390, width: 300, top: GROUND + 14, textAlign: 'center', fontVariantNumeric: 'tabular-nums', opacity: fadeIn(frame, T.flightStart - 6)}}>
					<span style={{fontSize: 22, fontWeight: 800, letterSpacing: 3, color: C.muted}}>YEAR </span>
					<span style={{fontSize: 40, fontWeight: 900, color: C.ink}}>{Math.min(LAST_YEAR, Math.floor(y))}</span>
				</div>

				{/* scoreboard: the two people and where they end */}
				{[
					{x: XA, label: 'A · STAYED IN', at: T.stays, valAt: T.eighty, val: STAYED.value, color: C.accent},
					{x: XB, label: `B · MISSED ${BEST_DAYS.value} BEST DAYS`, at: T.misses, valAt: T.thirtysix, val: MISSED.value, color: C.ink},
				].map((s, i) => (
					<div key={i} style={{position: 'absolute', left: s.x - 200, width: 400, top: GROUND + 70, textAlign: 'center', opacity: Math.max(fadeIn(frame, s.at - 2), 0.0)}}>
						<div style={{fontSize: 23, fontWeight: 900, letterSpacing: 2, color: i === 0 ? C.accent : C.muted, whiteSpace: 'nowrap'}}>{s.label}</div>
						<div style={{fontSize: 62, fontWeight: 900, color: s.color, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', opacity: fadeIn(frame, s.valAt - 2), transform: `scale(${(1 + 0.18 * landFlash) * (0.7 + 0.3 * sp(frame, fps, s.valAt - 2, 'bouncy'))})`}}>
							{usd(s.val)}
						</div>
						<div style={{fontSize: 20, fontWeight: 800, letterSpacing: 2, color: C.muted, opacity: fadeIn(frame, s.valAt + 6)}}>{landed ? 'AFTER 20 YEARS' : 'WHERE IT ENDS'}</div>
					</div>
				))}

				{/* start label: both begin with the same $10,000 */}
				<div style={{position: 'absolute', left: 300, width: 480, top: GROUND - 64, textAlign: 'center', opacity: 1 - prog(frame, T.flightStart + 30, 10)}}>
					<span style={{display: 'inline-block', fontSize: 26, fontWeight: 900, letterSpacing: 2, color: C.ink, whiteSpace: 'nowrap', transform: `scale(${labelPulse})`}}>BOTH START WITH {usd(START.value)}</span>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={72} />
			<HookStamp small="MISS JUST" big={`${BEST_DAYS.value} DAYS?`} y={392} out={T.hookOut} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: `${BEST_DAYS.value} MISSED DAYS = ${LOSS_PCT.value}% LESS.`, size: 54},
					{text: `STAYING IN ENDED ${RATIO.value}× HIGHER.`, size: 54, color: C.accent},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="SAVE THIS FOR THE NEXT SCARY DAY" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				*J.P. Morgan Guide to Retirement 2026: hypothetical {usd(START.value)} in the S&P 500 TR, 20 yrs to 12/31/2025, dividends reinvested. Flight path is an illustration. Past results don't guarantee future ones. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm009-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-009/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
