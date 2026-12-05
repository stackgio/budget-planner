// DMM-011 · "Your job may offer free money you're skipping." (narrated: creator's "Stack voice")
// Two coworkers, A and B, same $50,000 (EXAMPLE). A saves 6% ($3,000 block); the COMPANY drops a gold
// $1,500 block on top (Vanguard HAS 2026: most common match is $0.50 per $1 on the first 6% of pay).
// B saves nothing: an empty dashed slot, and B's gold block hovers UNCLAIMED, then falls away.
// Payoff: years 2–10 keep stacking gold blocks for A → $15,000 from the company (no growth shown).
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
import {A_MATCH, A_MATCH_10Y, A_SAVES, MATCH_RATE, MATCH_UP_TO_PCT, SALARY, YEARS} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GOLD = '#F5C542';
const GROUND = 1240;
const XA = 330;
const XB = 770;
const BW = 170; // block width
const OWN_H = 110;
const GOLD_H = 50;
const SRC_Y = 470; // the COMPANY briefcase
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

const Person: React.FC<{x: number; letter: string}> = ({x, letter}) => (
	<g>
		<circle cx={x} cy={GROUND - 150} r={30} fill="#262D29" stroke={C.ink} strokeWidth={4} />
		<rect x={x - 36} y={GROUND - 112} width={72} height={112} rx={30} fill="#262D29" stroke={C.ink} strokeWidth={4} />
		<text x={x} y={GROUND - 42} textAnchor="middle" fontSize={36} fontWeight={900} fill={C.ink} fontFamily={dmm.font}>
			{letter}
		</text>
	</g>
);

const Briefcase: React.FC<{x: number; opacity: number; glow: number}> = ({x, opacity, glow}) => (
	<g opacity={opacity}>
		<rect x={x - 26} y={SRC_Y - 22} width={52} height={16} rx={6} fill="none" stroke={C.ink} strokeWidth={4} />
		<rect x={x - 60} y={SRC_Y - 8} width={120} height={70} rx={10} fill="#3A3324" stroke={glow > 0 ? GOLD : C.ink} strokeWidth={4 + 4 * glow} />
		<line x1={x - 60} y1={SRC_Y + 20} x2={x + 60} y2={SRC_Y + 20} stroke={C.ink} strokeWidth={3} />
	</g>
);

export const DMM011: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 110 * (1 - prog(frame, 0, 55, (t) => t));
	const drift = -34 * prog(frame, 55, 449 - 55, (t) => t);
	const ownIn = sp(frame, fps, T.aSaves, 'bouncy');
	const srcIn = fadeIn(frame, T.hookOut + 10, 10); // briefcases appear as the hook stamp lifts
	const hover = (k: number) => Math.sin(frame / 9 + k) * 6;
	const HOVER_Y = SRC_Y + 100;
	// gold block k (1..10) for A lands at: year 1 → aMatch; years 2..10 → yearsStart + (k-2)*perYear
	const landAt = (k: number) => (k === 1 ? T.aMatch : T.yearsStart + (k - 2) * T.perYear);
	const landed = Array.from({length: YEARS.value}, (_, i) => frame >= landAt(i + 1)).filter(Boolean).length;
	const year = Math.max(1, landed);
	const companyMoneyA = landed * A_MATCH.value;
	const lastLand = landed > 0 ? landAt(landed) : -99;
	const landFlash = Math.max(0, 1 - (frame - lastLand) / 10);
	const bGoldA = frame < T.bLost ? 1 : Math.max(0, 1 - (frame - T.bLost) / 14);
	const bUnclaimed = frame >= T.bNothing - 4;
	const bGoldFall = frame >= T.bLost ? (frame - T.bLost) * 9 : 0;
	const yearsDone = frame >= T.yearsEnd;
	const doneFlash = yearsDone ? Math.max(0, 1 - (frame - T.yearsEnd) / 18) : 0;

	const goldBlock = (x: number, k: number, label: string) => {
		const at = landAt(k);
		const p = prog(frame, at - 10, 10, (t) => t * t); // falls with gravity
		if (frame < at - 10) return null;
		const yTarget = GROUND - OWN_H - k * GOLD_H;
		const y0 = k === 1 ? HOVER_Y : SRC_Y + 70;
		const y = y0 + (yTarget - y0) * p;
		return (
			<g key={k}>
				<rect x={x - BW / 2} y={y} width={BW} height={GOLD_H - 4} rx={6} fill={GOLD} stroke="#8A6D12" strokeWidth={3} />
				<text x={x} y={y + 33} textAnchor="middle" fontSize={k === 1 ? 26 : 20} fontWeight={900} fill={C.bg} fontFamily={dmm.font}>
					{label}
				</text>
			</g>
		);
	};

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={0.9 + 0.4 * prog(frame, T.aMatch, 60)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<line x1={110} y1={GROUND} x2={940} y2={GROUND} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
					{/* the company, above each stack */}
					<Briefcase x={XA} opacity={srcIn} glow={landFlash * (landed > 0 ? 1 : 0)} />
					<Briefcase x={XB} opacity={srcIn * (frame < T.bLost ? 1 : 0.5)} glow={0} />
					{/* A: own block, then gold blocks */}
					<g opacity={Math.min(1, ownIn * 1.5)} transform={`translate(0 ${(1 - ownIn) * -60})`}>
						<rect x={XA - BW / 2} y={GROUND - OWN_H} width={BW} height={OWN_H - 2} rx={8} fill="#1E7F4A" stroke={C.ink} strokeWidth={4} />
						<text x={XA} y={GROUND - 66} textAnchor="middle" fontSize={22} fontWeight={900} fill={C.ink} fontFamily={dmm.font}>
							A SAVES
						</text>
						<text x={XA} y={GROUND - 30} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.ink} fontFamily={dmm.font}>
							{usd(A_SAVES.value)}
						</text>
					</g>
					{frame < T.aMatch - 10 && (
						<g transform={`translate(0 ${hover(0)})`}>
							<rect x={XA - BW / 2} y={HOVER_Y} width={BW} height={GOLD_H - 4} rx={6} fill={GOLD} stroke="#8A6D12" strokeWidth={3} />
							<text x={XA} y={HOVER_Y + 33} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.bg} fontFamily={dmm.font}>+{usd(A_MATCH.value)}</text>
						</g>
					)}
					{Array.from({length: YEARS.value}, (_, i) => goldBlock(XA, i + 1, i === 0 ? `+${usd(A_MATCH.value)}` : `+${usd(A_MATCH.value)} · YR ${i + 1}`))}
					{/* B: empty dashed slot and an UNCLAIMED gold block that falls away */}
					<g opacity={fadeIn(frame, T.bNothing - 4)}>
						<rect x={XB - BW / 2} y={GROUND - OWN_H} width={BW} height={OWN_H - 2} rx={8} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" />
						<text x={XB} y={GROUND - 66} textAnchor="middle" fontSize={22} fontWeight={900} fill={C.muted} fontFamily={dmm.font}>
							B SAVES
						</text>
						<text x={XB} y={GROUND - 30} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.muted} fontFamily={dmm.font}>
							$0
						</text>
					</g>
					{bGoldA > 0 && (
						<g opacity={bGoldA} transform={`translate(0 ${bGoldFall + hover(1.7)}) rotate(${frame >= T.bLost ? (frame - T.bLost) * 2 : 0} ${XB} ${HOVER_Y})`}>
							<rect x={XB - BW / 2} y={HOVER_Y} width={BW} height={GOLD_H - 4} rx={6} fill={bUnclaimed ? 'rgba(245,197,66,0.18)' : GOLD} stroke={bUnclaimed ? GOLD : '#8A6D12'} strokeWidth={3} strokeDasharray={bUnclaimed ? '10 8' : undefined} />
							<text x={XB} y={HOVER_Y + 33} textAnchor="middle" fontSize={bUnclaimed ? 22 : 26} fontWeight={900} fill={bUnclaimed ? GOLD : C.bg} fontFamily={dmm.font}>
								{bUnclaimed ? 'UNCLAIMED' : `+${usd(A_MATCH.value)}`}
							</text>
						</g>
					)}
					<Person x={XA - 160} letter="A" />
					<Person x={XB - 160} letter="B" />
				</svg>

				{/* labels on the briefcases */}
				{[XA, XB].map((x, i) => (
					<div key={i} style={{position: 'absolute', left: x - 100, width: 200, top: SRC_Y + 70, textAlign: 'center', fontSize: 20, fontWeight: 900, letterSpacing: 2, color: GOLD, opacity: srcIn * (i === 1 && frame >= T.bLost ? 0.5 : 1)}}>
						COMPANY
					</div>
				))}
				{/* match rule under A's briefcase */}
				<div style={{position: 'absolute', left: 430, width: 220, top: SRC_Y - 6, textAlign: 'center', fontSize: 21, fontWeight: 800, lineHeight: 1.3, letterSpacing: 1, color: C.ink, opacity: fadeIn(frame, T.people)}}>
					COMPANY ADDS<br />
					<span style={{color: GOLD, fontSize: 26, fontWeight: 900}}>{usd(MATCH_RATE.value, 2)} PER $1</span>
					<br />
					UP TO {MATCH_UP_TO_PCT.value}% OF PAY
				</div>

				{/* year counter between the stacks */}
				<div style={{position: 'absolute', left: 440, width: 200, top: 860, textAlign: 'center', opacity: fadeIn(frame, T.yearsStart - 6), fontVariantNumeric: 'tabular-nums'}}>
					<div style={{fontSize: 22, fontWeight: 800, letterSpacing: 3, color: C.muted}}>YEAR</div>
					<div style={{fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: 1}}>{year}</div>
				</div>

				{/* scoreboard */}
				{[
					{x: XA, label: `A · EARNS ${usd(SALARY.value)}`, val: companyMoneyA, color: GOLD, at: T.people},
					{x: XB, label: `B · EARNS ${usd(SALARY.value)}`, val: 0, color: C.muted, at: T.people + 6},
				].map((s, i) => (
					<div key={i} style={{position: 'absolute', left: s.x - 200, width: 400, top: GROUND + 16, textAlign: 'center', opacity: fadeIn(frame, s.at)}}>
						<div style={{fontSize: 22, fontWeight: 900, letterSpacing: 2, color: i === 0 ? C.accent : C.ink, whiteSpace: 'nowrap'}}>{s.label}</div>
						<div style={{fontSize: 20, fontWeight: 800, letterSpacing: 2, color: C.muted, marginTop: 6, opacity: fadeIn(frame, T.aMatch - 4)}}>FREE MONEY FROM COMPANY</div>
						<div style={{fontSize: 60, fontWeight: 900, color: s.color, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', opacity: fadeIn(frame, i === 0 ? T.aMatch - 4 : T.bNothing - 4), transform: `scale(${i === 0 ? 1 + 0.15 * landFlash + 0.2 * doneFlash : 1})`}}>
							{usd(s.val)}
						</div>
					</div>
				))}
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp big="FREE MONEY?" bigSize={124} y={380} out={T.hookOut} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'SAME JOB. SAME PAY.', size: 58},
					{text: `+${usd(A_MATCH_10Y.value)} FREE IN ${YEARS.value} YEARS.`, size: 58, color: GOLD},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="CHECK YOUR MATCH THIS WEEK" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				Most common match: $0.50 per $1 on the first 6% of pay (Vanguard, How America Saves 2026). <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · $50,000 pay, 10 years, no growth. Matches may vest over time. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm011-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-011/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
