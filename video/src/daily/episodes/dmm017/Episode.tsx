// DMM-017 · "Your paycheck isn't your wealth." (narrated: creator's "Stack voice")
// A big balance scale: the OWN pan (house, savings jar, retirement box) against the OWE pan (LOAN and CARD
// weights). NET WORTH = OWN − OWE. The typical U.S. family's net worth: $215,900 (Fed SCF 2025, median).
// "Grow what you own": a block drops on OWN. "Shrink what you owe": the CARD weight lifts off. The beam tips
// further and the needle climbs (no dollar values for these steps: an illustration of direction only).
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
import {MEDIAN_NW, SURVEY_YEAR} from './facts';
import {FPS, KEY_WORDS, PAGE_BREAKS, T, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';

const C = dmm.color;
const PAGES = buildPages(WORDS, FPS, VO_OFFSET, PAGE_BREAKS, KEY_WORDS);
const GOLD = '#F5C542';
const BRASS = '#C9A24A';
const RED = '#FF6B5A';
const PIV = {x: 540, y: 720};
const HALF = 268; // beam half-length
const CHAIN = 170;
const PAN_W = 210;
const IS = 1.2; // item scale
const BASE_Y = 1180;
const fadeIn = (f: number, at: number, d = 8) => prog(f, at, d, E.out);
const rad = (d: number) => (d * Math.PI) / 180;

const House: React.FC = () => (
	<g>
		<path d="M -44 0 L -44 -50 L 0 -86 L 44 -50 L 44 0 Z" fill="#5FA8E8" stroke="#1F4E7A" strokeWidth={4} strokeLinejoin="round" />
		<rect x={-12} y={-30} width={24} height={30} fill="#1F4E7A" />
	</g>
);
const Jar: React.FC = () => (
	<g>
		<rect x={-24} y={-62} width={48} height={62} rx={10} fill="rgba(255,255,255,0.15)" stroke="#DDE6E1" strokeWidth={4} />
		<rect x={-20} y={-34} width={40} height={30} rx={6} fill={GOLD} />
		<rect x={-18} y={-72} width={36} height={12} rx={4} fill="#9AA19D" />
	</g>
);
const Box: React.FC<{color?: string; label: string; w?: number}> = ({color = '#3FB86B', label, w = 70}) => (
	<g>
		<rect x={-w / 2} y={-56} width={w} height={56} rx={8} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth={4} />
		<text x={0} y={-20} textAnchor="middle" fontSize={18} fontWeight={900} fill="#0B140F" fontFamily={dmm.font}>
			{label}
		</text>
	</g>
);
const Weight: React.FC<{label: string}> = ({label}) => (
	<g>
		<path d="M -46 0 L -36 -60 L 36 -60 L 46 0 Z" fill="#3A3F44" stroke="#8E9AA6" strokeWidth={4} strokeLinejoin="round" />
		<rect x={-14} y={-74} width={28} height={16} rx={6} fill="none" stroke="#8E9AA6" strokeWidth={5} />
		<text x={0} y={-22} textAnchor="middle" fontSize={20} fontWeight={900} fill={RED} fontFamily={dmm.font}>
			{label}
		</text>
	</g>
);

export const DMM017: React.FC<{showSafeZones?: boolean; audio?: boolean}> = ({showSafeZones = false, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const intro = 120 * (1 - prog(frame, 0, 50, (t) => t));
	const drift = -34 * prog(frame, 50, 449 - 50, (t) => t);

	// beam angle (positive = OWN side lower): sways in, settles at 5°, then 9° after grow, 13° after shrink
	const settle = prog(frame, 0, 60, E.out);
	const sway = Math.sin(frame / 6) * 6 * (1 - settle);
	const growP = sp(frame, fps, T.grow + 10, 'smooth');
	const shrinkP = sp(frame, fps, T.shrink + 12, 'smooth');
	const angle = 5 + sway + 4 * growP + 4 * shrinkP + Math.sin(frame / 18) * 0.6;
	const a = rad(angle);
	const L = {x: PIV.x - HALF * Math.cos(a), y: PIV.y + HALF * Math.sin(a)};
	const R = {x: PIV.x + HALF * Math.cos(a), y: PIV.y - HALF * Math.sin(a)};
	const panL = {x: L.x, y: L.y + CHAIN};
	const panR = {x: R.x, y: R.y + CHAIN};

	const ownHi = fadeIn(frame, T.own, 6) * (1 - prog(frame, T.owe, 8));
	const oweHi = fadeIn(frame, T.owe, 6) * (1 - prog(frame, T.median, 8));
	const formulaOn = fadeIn(frame, T.formula - 2);
	const medP = prog(frame, T.median, T.medianEnd - T.median, E.inOut);
	const medianShown = Math.round((MEDIAN_NW.value * medP) / 100) * 100;
	const medDone = frame >= T.medianEnd;

	// grow: a gold block falls onto OWN; shrink: the CARD weight lifts off OWE
	const dropP = prog(frame, T.grow, 12, (t) => t * t);
	const liftP = prog(frame, T.shrink, 22, E.in);
	const yourOn = fadeIn(frame, T.grow + 4);
	const needle = 0.55 + 0.15 * growP + 0.15 * shrinkP + Math.sin(frame / 9) * 0.01; // dial 0..1

	const pan = (p: {x: number; y: number}, color: string, hi: number) => (
		<g>
			<line x1={p.x} y1={p.y - CHAIN} x2={p.x - PAN_W / 2 + 14} y2={p.y} stroke={BRASS} strokeWidth={3} />
			<line x1={p.x} y1={p.y - CHAIN} x2={p.x + PAN_W / 2 - 14} y2={p.y} stroke={BRASS} strokeWidth={3} />
			<path d={`M ${p.x - PAN_W / 2} ${p.y} Q ${p.x} ${p.y + 46} ${p.x + PAN_W / 2} ${p.y} Z`} fill="#3B3420" stroke={hi > 0 ? color : BRASS} strokeWidth={5 + 4 * hi} />
		</g>
	);

	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<Stage lightX={540} lightY={900} light={0.8 + 0.4 * prog(frame, T.grow, 60)} />
			<AbsoluteFill style={{transform: `translateY(${drift + intro}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<defs>
						<radialGradient id="wall17" cx="50%" cy="40%" r="60%">
							<stop offset="0%" stopColor="#4A3A1C" />
							<stop offset="100%" stopColor="#2A2213" />
						</radialGradient>
					</defs>
					{/* warm back wall + floor (new palette vs earlier dark-green episodes) */}
					<rect x={90} y={600} width={860} height={680} rx={40} fill="url(#wall17)" />
					<rect x={90} y={BASE_Y + 20} width={860} height={40} rx={16} fill="#5A4622" />
					{/* post and base */}
					<rect x={PIV.x - 12} y={PIV.y} width={24} height={BASE_Y - PIV.y} fill={BRASS} />
					<path d={`M ${PIV.x - 120} ${BASE_Y + 30} L ${PIV.x - 70} ${BASE_Y} L ${PIV.x + 70} ${BASE_Y} L ${PIV.x + 120} ${BASE_Y + 30} Z`} fill={BRASS} />
					{/* dial on the post: NET WORTH needle */}
					<g transform={`translate(${PIV.x} ${PIV.y + 210})`}>
						<path d="M -78 0 A 78 78 0 0 1 78 0" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={14} />
						<path d={`M -78 0 A 78 78 0 0 1 ${78 * Math.cos(Math.PI - Math.PI * needle)} ${-78 * Math.sin(Math.PI * needle)}`} fill="none" stroke={C.accent} strokeWidth={14} strokeLinecap="round" />
						<line x1={0} y1={0} x2={66 * Math.cos(Math.PI - Math.PI * needle)} y2={-66 * Math.sin(Math.PI * needle)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
						<circle r={10} fill={C.ink} />
					</g>
					{/* beam */}
					<line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={BRASS} strokeWidth={14} strokeLinecap="round" />
					<circle cx={PIV.x} cy={PIV.y} r={18} fill={BRASS} stroke="#7A5E1E" strokeWidth={4} />
					{/* pans */}
					{pan(panL, C.accent, ownHi)}
					{pan(panR, RED, oweHi)}
					{/* OWN items */}
					<g transform={`translate(${panL.x - 58} ${panL.y}) scale(${IS})`}><House /></g>
					<g transform={`translate(${panL.x + 6} ${panL.y}) scale(${IS})`}><Jar /></g>
					<g transform={`translate(${panL.x + 64} ${panL.y}) scale(${IS})`}><Box label="401(K)" w={58} /></g>
					{frame >= T.grow && (
						<g transform={`translate(${panL.x + 6} ${lerpY(panL.y - 320, panL.y - 76, dropP)}) scale(${IS})`} opacity={Math.min(1, (frame - T.grow) / 4)}>
							<Box color={GOLD} label="+ SAVE" w={86} />
						</g>
					)}
					{/* OWE items */}
					<g transform={`translate(${panR.x - 44} ${panR.y}) scale(${IS})`}><Weight label="LOAN" /></g>
					<g transform={`translate(${panR.x + 46} ${panR.y - 260 * liftP}) scale(${IS})`} opacity={1 - liftP}><Weight label="CARD" /></g>
				</svg>

				{/* pan labels */}
				{[
					{p: panL, t: 'OWN', c: C.accent, hi: ownHi},
					{p: panR, t: 'OWE', c: RED, hi: oweHi},
				].map((l, i) => (
					<div key={i} style={{position: 'absolute', left: l.p.x - 120, width: 240, top: l.p.y + 40, textAlign: 'center', fontSize: 40, fontWeight: 900, letterSpacing: 4, color: l.c, transform: `scale(${1 + 0.15 * l.hi})`}}>
						{l.t}
					</div>
				))}

				{/* formula + numbers */}
				<div style={{position: 'absolute', left: 0, width: 1080, top: BASE_Y + 78, textAlign: 'center', opacity: formulaOn}}>
					<div style={{fontSize: 34, fontWeight: 900, letterSpacing: 2, color: C.ink}}>
						<span style={{color: C.accent}}>OWN</span> − <span style={{color: RED}}>OWE</span> = NET WORTH
					</div>
					<div style={{marginTop: 12, display: 'inline-flex', alignItems: 'baseline', gap: 14, padding: '6px 24px', borderRadius: 16, border: `3px solid ${frame >= T.grow ? 'rgba(255,255,255,0.25)' : GOLD}`, opacity: fadeIn(frame, T.median - 2), fontVariantNumeric: 'tabular-nums'}}>
						<span style={{fontSize: 22, fontWeight: 800, letterSpacing: 1, color: C.muted}}>TYPICAL U.S. FAMILY, {SURVEY_YEAR}</span>
						<span style={{fontSize: 46, fontWeight: 900, color: GOLD, transform: `scale(${medDone && frame < T.grow ? 1 + 0.04 * Math.sin((frame - T.medianEnd) / 5) : 1})`, display: 'inline-block'}}>{usd(medianShown)}</span>
					</div>
				</div>
				{/* YOUR NUMBER grows */}
				<div style={{position: 'absolute', left: PIV.x - 110, width: 220, top: PIV.y + 70, display: 'flex', justifyContent: 'center', opacity: yourOn}}>
					<div style={{fontSize: 24, fontWeight: 900, letterSpacing: 1, color: C.accent, padding: '4px 14px', borderRadius: 12, background: 'rgba(20,16,8,0.85)', whiteSpace: 'nowrap'}}>YOUR NUMBER ↑</div>
				</div>
			</AbsoluteFill>

			{/* legibility band behind captions */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,13,10,0.92) 0%, rgba(8,13,10,0.6) 17%, rgba(8,13,10,0) 21%)'}} />

			<WordCaptions pages={PAGES} y={196} size={68} />
			<HookStamp small="YOUR PAYCHECK" big="≠ WEALTH" bigSize={140} y={384} out={T.hookOut} bigColor={GOLD} />
			<Headline
				y={196}
				at={T.headline}
				stagger={6}
				align="center"
				lines={[
					{text: 'WEALTH = OWN − OWE.', size: 60},
					{text: 'GROW ONE. SHRINK THE OTHER.', size: 54, color: C.accent},
				]}
			/>
			<CTACard at={T.cta} y={1434} prompt="WORK OUT YOUR NUMBER TONIGHT" />
			<div style={{position: 'absolute', left: dmm.safe.left, top: 1543, width: 888, fontSize: 18, lineHeight: 1.25, fontWeight: 600, color: C.muted}}>
				Median family net worth $215,900 in 2025 (Federal Reserve, Survey of Consumer Finances). Net worth = what you own minus what you owe. Scale is an illustration. Not advice.
			</div>

			<FilmFinish grain={0.06} />
			{showSafeZones && <SafeZoneOverlay />}
			{audio && (
				<>
					<Html5Audio src={staticFile('daily/audio/dmm017-sfx-v01.wav')} />
					<Sequence from={VO_OFFSET} layout="none" name="voice: Stack voice">
						<Html5Audio src={staticFile('daily/voice/DMM-017/voice.mp3')} />
					</Sequence>
				</>
			)}
		</AbsoluteFill>
	);
};

const lerpY = (a: number, b: number, t: number) => a + (b - a) * t;
