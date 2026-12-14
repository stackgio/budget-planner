// DMM-014 · "Americans save about four cents of every dollar." (narrated: creator's "Stack voice")
// Two dollars drawn side by side as 10×10 grids of 100 pennies. AVERAGE: 4 pennies turn gold = SAVED
// (BEA personal saving rate, Oct 2026: 4.1%). YOU: 10 pennies saved. EXAMPLE $4,000 a month pay:
// $160 vs $400 a month. Payoff: twelve coin stacks rise, one per month, to $4,800 in a year (no growth).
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
import {AVG_CENTS, AVG_MONTH, MONTHS, PAY, YOU_CENTS, YOU_MONTH, YOU_YEAR} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, STACKS_END, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GOLD = '#F5C542';
const COPPER = '#8C5A34';
const COPPER_RIM = '#5E3B21';
const SP = 36; // penny spacing
const R = 15;
const GY = 700; // top penny row centre
const GA = 105; // AVERAGE grid left penny centre
const GB = 570; // YOU grid left penny centre
const MONTH_L = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

const Grid: React.FC<{x0: number; lit: number; at: number; frame: number; every: number}> = ({x0, lit, at, frame, every}) => (
	<g>
		<rect x={x0 - 30} y={GY - 30} width={SP * 9 + 60} height={SP * 9 + 60} rx={22} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
		{Array.from({length: 100}, (_, i) => {
			const r = Math.floor(i / 10);
			const c = i % 10;
			const on = i < lit ? prog(frame, at + i * every, 6, E.out) : 0;
			const pop = i < lit ? 1 + 0.35 * Math.max(0, 1 - (frame - at - i * every) / 8) * (frame >= at + i * every ? 1 : 0) : 1;
			const cx = x0 + c * SP;
			const cy = GY + r * SP;
			return (
				<g key={i} transform={`translate(${cx} ${cy}) scale(${pop})`}>
					<circle r={R} fill={on > 0.5 ? GOLD : COPPER} stroke={on > 0.5 ? '#8A6D12' : COPPER_RIM} strokeWidth={3} />
					<circle r={R - 6} fill="none" stroke={on > 0.5 ? '#FFE79A' : '#A8714A'} strokeWidth={1.5} opacity={0.8} />
				</g>
			);
		})}
	</g>
);

const Stack: React.FC<{x: number; base: number; p: number; coins: number}> = ({x, base, p, coins}) => {
	const shown = Math.round(coins * p);
	return (
		<g>
			{Array.from({length: shown}, (_, k) => (
				<g key={k}>
					<ellipse cx={x} cy={base - k * 12} rx={26} ry={9} fill={GOLD} stroke="#8A6D12" strokeWidth={2.5} />
				</g>
			))}
		</g>
	);
};

export const DMM014: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);
	const breathe = Math.sin(frame / 14) * 3;

	const avgValP = sp(frame, fps, T.avgVal, 'bouncy');
	const youValP = sp(frame, fps, T.youVal, 'bouncy');
	const payOn = fadeIn(frame, T.pay) * (1 - prog(frame, T.stacks - 6, 10));
	const stacksDone = frame < T.stacks ? 0 : Math.min(MONTHS, Math.floor((frame - T.stacks) / T.stackEvery) + 1);
	const yearSaved = stacksDone * YOU_MONTH.value;
	const done = frame >= STACKS_END;
	const doneFlash = done ? Math.max(0, 1 - (frame - STACKS_END) / 18) : 0;
	const STACK_BASE = 1352;

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={0.8 + 0.4 * prog(frame, T.youLight, 60)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<g transform={`translate(0 ${breathe})`}>
						<Grid x0={GA} lit={AVG_CENTS.value} at={T.avgLight} frame={frame} every={3} />
						<Grid x0={GB} lit={YOU_CENTS.value} at={T.youLight} frame={frame} every={2} />
					</g>
					{/* twelve monthly stacks */}
					<g opacity={fadeIn(frame, T.stacks - 4)}>
						{Array.from({length: MONTHS}, (_, m) => {
							const x = 135 + m * 70;
							const p = prog(frame, T.stacks + m * T.stackEvery, 8, E.out);
							return (
								<g key={m}>
									<Stack x={x} base={STACK_BASE} p={p} coins={7} />
									<text x={x} y={STACK_BASE + 40} textAnchor="middle" fontSize={22} fontWeight={900} fill={p > 0 ? C.ink : C.muted} fontFamily={dmm.font}>
										{MONTH_L[m]}
									</text>
								</g>
							);
						})}
					</g>
				</svg>

				{/* grid titles */}
				{[
					{x: GA, title: 'AVERAGE', sub: `SAVES ${AVG_CENTS.value}¢ OF $1`, color: C.ink, at: T.avgLight - 4},
					{x: GB, title: 'YOU', sub: `SAVE ${YOU_CENTS.value}¢ OF $1`, color: GOLD, at: T.youLight - 4},
				].map((g, i) => (
					<div key={i} style={{position: 'absolute', left: g.x - 30, width: SP * 9 + 60, top: GY - 100 + breathe, textAlign: 'center'}}>
						<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 3, color: g.color}}>{g.title}</div>
						<div style={{fontSize: 22, fontWeight: 800, letterSpacing: 1, color: C.muted, opacity: fadeIn(frame, g.at)}}>{g.sub}</div>
					</div>
				))}
				{/* legend under the grids */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: GY + SP * 9 + 42, display: 'flex', justifyContent: 'center', gap: 34, fontSize: 22, fontWeight: 800, letterSpacing: 1, color: C.muted}}>
					<span>$1 = 100 PENNIES</span>
					<span><span style={{color: GOLD}}>●</span> SAVED</span>
					<span><span style={{color: '#B07A4E'}}>●</span> SPENT</span>
				</div>
				{/* monthly values under each grid */}
				{[
					{x: GA, v: AVG_MONTH.value, p: avgValP, color: C.ink},
					{x: GB, v: YOU_MONTH.value, p: youValP, color: GOLD},
				].map((g, i) => (
					<div key={i} style={{position: 'absolute', left: g.x - 30, width: SP * 9 + 60, top: GY + SP * 9 + 82, textAlign: 'center', opacity: Math.min(1, g.p * 1.5), transform: `scale(${0.7 + 0.3 * g.p})`}}>
						<span style={{fontSize: 54, fontWeight: 900, color: g.color}}>{usd(g.v)}</span>
						<span style={{fontSize: 24, fontWeight: 800, color: C.muted}}> /MONTH</span>
					</div>
				))}
				{/* EXAMPLE pay pill, then the year counter */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: 1196, display: 'flex', justifyContent: 'center', opacity: payOn}}>
					<div style={{padding: '8px 26px', borderRadius: 999, border: `3px solid ${C.muted}`, fontSize: 26, fontWeight: 800, letterSpacing: 1, color: C.ink}}>
						<span style={{letterSpacing: 2, fontWeight: 900}}>EXAMPLE</span> · PAY {usd(PAY.value)} A MONTH
					</div>
				</div>
				<div style={{position: 'absolute', left: 0, width: 1080, top: 1180, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14, opacity: fadeIn(frame, T.stacks), fontVariantNumeric: 'tabular-nums'}}>
					<span style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, color: C.muted}}>{done ? 'SAVED IN 1 YEAR' : `MONTH ${Math.max(1, stacksDone)} · SAVED`}</span>
					<span style={{fontSize: 52, fontWeight: 900, color: GOLD, display: 'inline-block', transform: `scale(${1 + 0.2 * doneFlash})`}}>{usd(yearSaved)}</span>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="AMERICANS SAVE ABOUT" big="4¢ PER $1?" bigSize={132} y={384} out={T.hookOut} bigColor={GOLD} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'SAVE 10¢ OF EVERY $1.', size: 60},
					{text: `= ${usd(YOU_YEAR.value)} A YEAR.`, size: 64, color: GOLD},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="SAVE THIS FOR YOUR NEXT PAYDAY" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				U.S. personal saving rate 4.1% of disposable income, Oct 2026 (BEA via FRED). <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · $4,000 a month pay, 12 months, no growth. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm014-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-014/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
