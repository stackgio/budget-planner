// DMM-010 · "These gifts could take almost six years to pay off." (narrated: creator's "Stack voice")
// Two wrapped gifts, A and B, each bought with the same $1,000 on a credit card (EXAMPLE) in December 2026.
// A tear-off calendar sheds months. In January A pays the whole bill: tag stamped PAID ✓ $1,000.
// B pays only the minimum (EXAMPLE rule: 1% + interest, at least $25) at the Fed's 22.36% APR: the
// calendar races through 71 months while B's tag climbs to $1,787.87; PAID OFF in November 2032.
// Payoff: "+$788 INTEREST". Every number comes from facts.ts; every beat from the word timestamps.
import React from 'react';
import {AbsoluteFill, Html5Audio, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../../fonts';
import {E, prog, sp} from '../../../story/lib/motion';
import {SafeZoneOverlay} from '../../components/Chrome';
import {CTACard} from '../../components/CTA';
import {FilmFinish, Stage} from '../../components/FilmLook';
import {Headline} from '../../components/Headline';
import {HookStamp} from '../../components/Hook';
import {buildPages, WordCaptions} from '../../components/WordCaptions';
import {dmm, usd} from '../../theme';
import {APR, INTEREST, MONTHS, monthLabel, SCHEDULE, SPENT, TOTAL_A, TOTAL_B} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const RED = '#E5484D';
const GOLD = '#F5C542';
const XA = 300;
const XB = 770;
const BOX_TOP = 880;
const BOX_W = 250;
const BOX_H = 200;
const CAL_X = 540;
const CAL_Y = 470;
const SNOW = Array.from({length: 60}, (_, i) => ({x: 80 + random(`sx${i}`) * 900, off: random(`so${i}`) * 1500, v: 1.2 + random(`sv${i}`) * 1.8, r: 2 + random(`sr${i}`) * 3}));
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);

/** schedule month shown on the calendar at frame f (0 = DEC 2026, the purchase) */
const monthAt = (f: number) => {
	if (f < T.aPaid) return 0;
	if (f < T.runStart) return 1;
	return Math.min(MONTHS.value, 2 + Math.floor((f - T.runStart) / T.perMonth));
};

const Gift: React.FC<{x: number; paper: string; ribbon: string; letter: string; lift: number}> = ({x, paper, ribbon, letter, lift}) => {
	const top = BOX_TOP - lift;
	const lidH = 44;
	return (
		<g>
			{/* body */}
			<rect x={x - BOX_W / 2} y={top + lidH - 4} width={BOX_W} height={BOX_H} rx={8} fill={paper} stroke={C.ink} strokeWidth={4} />
			<rect x={x - 18} y={top + lidH - 4} width={36} height={BOX_H} fill={ribbon} />
			{/* lid */}
			<rect x={x - BOX_W / 2 - 14} y={top} width={BOX_W + 28} height={lidH} rx={8} fill={paper} stroke={C.ink} strokeWidth={4} />
			<rect x={x - 18} y={top} width={36} height={lidH} fill={ribbon} />
			{/* bow */}
			<path d={`M${x} ${top}C${x - 70} ${top - 70} ${x - 100} ${top - 10} ${x} ${top}Z`} fill={ribbon} stroke={C.ink} strokeWidth={4} />
			<path d={`M${x} ${top}C${x + 70} ${top - 70} ${x + 100} ${top - 10} ${x} ${top}Z`} fill={ribbon} stroke={C.ink} strokeWidth={4} />
			<circle cx={x} cy={top - 2} r={12} fill={ribbon} stroke={C.ink} strokeWidth={4} />
			{/* the person's letter on the box */}
			<circle cx={x - BOX_W / 2 + 40} cy={top + lidH + 40} r={30} fill="rgba(8,13,10,0.75)" stroke={C.ink} strokeWidth={3} />
			<text x={x - BOX_W / 2 + 40} y={top + lidH + 52} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.ink} fontFamily={dmm.font}>
				{letter}
			</text>
		</g>
	);
};

export const DMM010: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const m = monthAt(frame);
	const {mon, year} = monthLabel(m);
	const prevM = monthAt(frame - 1);
	const flip = m !== prevM ? 1 : 0;
	// a torn page flies off for a few frames after each month change
	const lastFlipFrame = (() => {
		for (let k = 0; k < 6; k++) if (monthAt(frame - k) !== monthAt(frame - k - 1)) return frame - k;
		return -99;
	})();
	const tear = Math.max(0, 1 - (frame - lastFlipFrame) / 6);
	const tornLabel = monthLabel(monthAt(lastFlipFrame - 1));

	const paidB = m >= 1 ? SCHEDULE[m - 1].paid : 0;
	const owedB = m >= 1 ? SCHEDULE[m - 1].owed : SPENT.value;
	const bDone = frame >= T.runEnd;
	const doneFlash = bDone ? Math.max(0, 1 - (frame - T.runEnd) / 18) : 0;
	const aPaid = frame >= T.aPaid;
	const aStamp = sp(frame, fps, T.aPaid, 'bouncy');
	const bStamp = sp(frame, fps, T.runEnd, 'bouncy');
	const intro = 110 * (1 - prog(frame, 0, 55, (t) => t));
	const drift = -36 * prog(frame, 55, 449 - 55, (t) => t);
	const bob = (k: number) => Math.sin(frame / 16 + k) * 5;
	const calIn = fadeIn(frame, T.people - 6, 10);
	const pulseA = 1 + 0.08 * Math.max(0, 1 - Math.abs(frame - T.a - 6) / 10);
	const pulseB = 1 + 0.08 * Math.max(0, 1 - Math.abs(frame - T.b - 6) / 10);
	const running = frame >= T.runStart && !bDone;

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={1.1} />
			{/* snow, always falling (behind everything) */}
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				{SNOW.map((s, i) => {
					const y = ((frame * s.v * 2 + s.off) % 1500) + 250;
					const x = s.x + Math.sin(frame / 25 + i) * 10;
					return x < 960 ? <circle key={i} cx={x} cy={y} r={s.r} fill="rgba(255,255,255,0.35)" /> : null;
				})}
			</svg>
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{/* floor */}
					<line x1={110} y1={BOX_TOP + 44 + BOX_H + 2} x2={940} y2={BOX_TOP + 44 + BOX_H + 2} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
					<Gift x={XA} paper="#1E7F4A" ribbon={GOLD} letter="A" lift={bob(0)} />
					<Gift x={XB} paper="#8B1E2B" ribbon={GOLD} letter="B" lift={bob(1.6)} />
				</svg>

				{/* tear-off calendar (shared clock) */}
				<div style={{position: 'absolute', left: CAL_X - 130, width: 260, top: CAL_Y, opacity: calIn, transform: `scale(${1 + 0.04 * flip})`}}>
					<div style={{height: 50, borderRadius: '14px 14px 0 0', background: RED, color: C.ink, fontSize: 32, fontWeight: 900, textAlign: 'center', lineHeight: '50px', letterSpacing: 3, fontVariantNumeric: 'tabular-nums'}}>{year}</div>
					<div style={{height: 150, borderRadius: '0 0 14px 14px', background: '#F3F4F1', color: '#111', textAlign: 'center', position: 'relative', overflow: 'visible'}}>
						<div style={{fontSize: 96, fontWeight: 900, lineHeight: '150px', letterSpacing: 2}}>{mon}</div>
						{tear > 0 && (
							<div style={{position: 'absolute', inset: 0, borderRadius: 14, background: '#E7E9E5', color: '#111', fontSize: 96, fontWeight: 900, lineHeight: '150px', letterSpacing: 2, transform: `translate(${(1 - tear) * 90}px, ${-(1 - tear) * 120}px) rotate(${(1 - tear) * 25}deg)`, opacity: tear}}>
								{tornLabel.mon}
							</div>
						)}
					</div>
					<div style={{marginTop: 10, textAlign: 'center', fontSize: 22, fontWeight: 800, letterSpacing: 2, color: C.muted, whiteSpace: 'nowrap'}}>
						{m === 0 ? 'GIFTS BOUGHT' : running || bDone ? `MONTH ${m} OF PAYING` : 'FIRST BILL'}
					</div>
				</div>

				{/* the two price tags */}
				{[
					{x: XA, label: 'A · PAYS THE FULL BILL', pulse: pulseA},
					{x: XB, label: 'B · PAYS THE MINIMUM', pulse: pulseB},
				].map((s, i) => (
					<div key={i} style={{position: 'absolute', left: s.x - 200, width: 400, top: BOX_TOP + 44 + BOX_H + 22, textAlign: 'center'}}>
						<div style={{fontSize: 21, fontWeight: 900, letterSpacing: 1, color: i === 0 ? C.accent : '#F08C93', whiteSpace: 'nowrap', opacity: fadeIn(frame, (i === 0 ? T.a : T.b) - 4), transform: `scale(${s.pulse})`}}>{s.label}</div>
						<div style={{fontSize: 22, fontWeight: 800, letterSpacing: 2, color: C.muted, marginTop: 6, opacity: fadeIn(frame, T.spent - 2)}}>{i === 0 ? (aPaid ? `PAID IN FULL · JAN ${monthLabel(1).year}` : 'ON THE CARD') : bDone ? `TOTAL PAID · ${monthLabel(MONTHS.value).mon} ${monthLabel(MONTHS.value).year}` : m >= 1 ? 'PAID SO FAR' : 'ON THE CARD'}</div>
						<div style={{fontSize: 62, fontWeight: 900, lineHeight: 1.1, color: i === 0 ? C.accent : C.ink, fontVariantNumeric: 'tabular-nums', opacity: fadeIn(frame, T.spent - 2), transform: `scale(${i === 1 ? 1 + 0.18 * doneFlash : 1})`}}>
							{i === 0 ? usd(TOTAL_A.value) : m >= 1 ? usd(paidB, 2) : usd(SPENT.value)}
						</div>
						{i === 1 && m >= 1 && !bDone && <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 1, color: '#F08C93', fontVariantNumeric: 'tabular-nums'}}>STILL OWES {usd(owedB, 2)}</div>}
						{i === 0 && aPaid && <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 1, color: C.accent}}>$0 INTEREST</div>}
						{i === 1 && bDone && <div style={{display: 'inline-block', marginTop: 4, padding: '4px 14px', borderRadius: 999, background: RED, color: C.ink, fontSize: 28, fontWeight: 900, letterSpacing: 1, opacity: fadeIn(frame, T.runEnd + 10), whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * sp(frame, fps, T.runEnd + 10, 'bouncy')})`}}>+{usd(INTEREST.value, 2)} INTEREST</div>}
					</div>
				))}

				{/* stamps over the gifts */}
				{aPaid && (
					<div style={{position: 'absolute', left: XA - 120, width: 240, top: BOX_TOP + 120, textAlign: 'center', opacity: Math.min(1, aStamp * 1.5), transform: `rotate(-10deg) scale(${1.6 - 0.6 * aStamp})`}}>
						<span style={{display: 'inline-block', padding: '6px 16px', border: `6px solid ${C.accent}`, borderRadius: 12, color: C.accent, background: 'rgba(8,13,10,0.85)', fontSize: 40, fontWeight: 900, letterSpacing: 2}}>PAID ✓</span>
					</div>
				)}
				{bDone && (
					<div style={{position: 'absolute', left: XB - 130, width: 260, top: BOX_TOP + 120, textAlign: 'center', opacity: Math.min(1, bStamp * 1.5), transform: `rotate(8deg) scale(${1.6 - 0.6 * bStamp})`}}>
						<span style={{display: 'inline-block', padding: '6px 14px', border: `6px solid ${GOLD}`, borderRadius: 12, color: GOLD, background: 'rgba(8,13,10,0.85)', fontSize: 36, fontWeight: 900, letterSpacing: 2, whiteSpace: 'nowrap'}}>PAID OFF</span>
					</div>
				)}
				{/* B is still paying: a small "credit card" chip pulses on B's gift while the months run */}
				{running && (
					<div style={{position: 'absolute', left: XB - 75, width: 150, top: BOX_TOP + 130, textAlign: 'center'}}>
						<span style={{display: 'inline-block', padding: '5px 12px', borderRadius: 8, background: 'rgba(8,13,10,0.85)', border: '2px solid rgba(255,255,255,0.4)', color: C.ink, fontSize: 22, fontWeight: 900, letterSpacing: 1, transform: `scale(${1 + 0.05 * Math.sin(frame / 3)})`}}>STILL PAYING</span>
					</div>
				)}
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="ALMOST" big="6 YEARS?" y={392} out={T.hookOut} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: `SAME ${usd(SPENT.value)} OF GIFTS.`, size: 56},
					{text: `MINIMUM: +${usd(Math.round(INTEREST.value))} & ${MONTHS.value} MONTHS.`, size: 54, color: GOLD},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="SAVE THIS BEFORE YOU SHOP" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				APR {APR.value}%: Fed G.19, credit cards, accounts assessed interest, Q3 2026. <span style={{color: C.ink, fontWeight: 800, letterSpacing: 2}}>EXAMPLE</span> · minimum = 1% + interest (at least $25), no new charges. Your card may differ. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm010-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-010/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};
