import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../story/components/Chrome';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {useCues} from '../../../story/lib/cues';
import {E, kf, mix, prog, sp} from '../../../story/lib/motion';
import {CAGR, FINAL, START, fmtPct} from '../facts';
import {C, FONT, ObsidianBg, Pill, SAFE} from '../ui';

type Key = 'SMH' | 'PPA' | 'HACK';

export type EtfSceneProps = {
	rank: 1 | 2 | 3;
	ticker: Key;
	name: string;
	/** "Number one is SMH, …" */
	introLine: string;
	/** "It holds … turning 10 grand into 28,600." */
	bodyLine: string;
	/** first word of the fund name in introLine (subtitle cue) */
	nameWord: string;
	pills: {text: string; word: string}[];
	caption: string;
	captionWord: string;
	/** where the ETF bar starts to grow, the CAGR word and the spoken amount */
	growWord: string;
	cagrWord: string;
	amountWord: string;
};

// card geometry (page coordinates)
const CARD = {x: SAFE.x0, y: 250, w: SAFE.x1 - SAFE.x0, h: 1050};
const BASE = 800; // bar baseline, card-local
const MAXH = 470; // bar height for SCALE_MAX
const SCALE_MAX = 30000; // shared across all three cards so heights compare
const barH = (v: number) => (v / SCALE_MAX) * MAXH;
const BAR_W = 200;
const COL = {voo: 250, etf: 650}; // bar centres, card-local

/**
 * One ETF card (#1 / #2 / #3). Same framing every time so the card reads as
 * one object that re-skins between funds. VOO's bar is the benchmark from
 * the hook; the ETF bar grows from $10K and lands on the spoken amount.
 */
export const EtfScene: React.FC<EtfSceneProps> = (p) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();

	const tTicker = cue(p.introLine, p.ticker);
	const tName = cue(p.introLine, p.nameWord);
	const tGrow = cue(p.bodyLine, p.growWord);
	const tCagr = cue(p.bodyLine, p.cagrWord);
	const tAmtEnd = cue(p.bodyLine, p.amountWord, 0, 'end');
	const tCap = cue(p.bodyLine, p.captionWord);

	const rankIn = sp(frame, fps, 4, 'bouncy');
	const tickIn = sp(frame, fps, tTicker - 3, 'heavy');
	const nameIn = sp(frame, fps, tName - 2, 'smooth');

	// VOO benchmark: grows quickly at the top of the scene
	const vooP = sp(frame, fps, 8, 'smooth');
	const vooV = mix(START.value, FINAL.VOO.value, vooP);
	// ETF: holds at $10K, then rolls up to the final value, landing as the amount is said
	const etfP = kf(frame, [tGrow, tAmtEnd], [0, 1], E.soft);
	const final = FINAL[p.ticker].value;
	const etfV = mix(START.value, final, etfP);
	const land = kf(frame, [tAmtEnd, tAmtEnd + 6, tAmtEnd + 20], [1, 1.12, 1], E.soft);
	const stubIn = sp(frame, fps, 10, 'snappy');
	const cagrIn = sp(frame, fps, tCagr - 2, 'bouncy');
	const capIn = sp(frame, fps, tCap - 2, 'smooth');

	const bar = (cx: number, v: number, fill: string, glow: boolean, scaleIn = 1) => {
		const h = barH(v) * scaleIn;
		return (
			<div
				style={{
					position: 'absolute',
					left: cx - BAR_W / 2,
					top: BASE - h,
					width: BAR_W,
					height: h,
					borderRadius: '18px 18px 4px 4px',
					background: fill,
					boxShadow: glow ? '0 0 40px rgba(16,185,129,0.28)' : 'none',
				}}
			/>
		);
	};

	return (
		<AbsoluteFill style={{fontFamily: FONT}}>
			<ObsidianBg glowY={760} />
			<div
				style={{
					position: 'absolute',
					left: CARD.x,
					top: CARD.y,
					width: CARD.w,
					height: CARD.h,
					background: C.card,
					border: `1px solid ${C.cardBorder}`,
					borderRadius: 36,
					boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
					overflow: 'hidden',
				}}
			>
				{/* header: #rank + ticker + fund name */}
				<div style={{position: 'absolute', left: 48, top: 64, transform: `scale(${mix(0.5, 1, rankIn)})`, transformOrigin: '0 50%', opacity: rankIn}}>
					<Pill bg={C.emerald} border={C.emerald} color={C.bg} fontSize={40} style={{fontWeight: 900, letterSpacing: 0}}>
						#{p.rank}
					</Pill>
				</div>
				<div
					style={{
						position: 'absolute',
						left: 196,
						top: 26,
						fontSize: 132,
						fontWeight: 900,
						letterSpacing: -3,
						lineHeight: 1,
						color: C.white,
						opacity: tickIn,
						transform: `translateY(${(1 - tickIn) * 30}px) scale(${mix(1.25, 1, tickIn)})`,
						transformOrigin: '0 60%',
					}}
				>
					{p.ticker}
				</div>
				<div style={{position: 'absolute', left: 50, top: 178, fontSize: 36, fontWeight: 700, color: C.slate, opacity: nameIn, transform: `translateY(${(1 - nameIn) * 16}px)`}}>
					{p.name}
				</div>
				<div style={{position: 'absolute', left: 48, right: 48, top: 246, height: 1, background: C.cardBorder}} />

				{/* $10K start reference */}
				<div style={{position: 'absolute', left: 48, right: 48, top: BASE - barH(START.value), borderTop: `2px dashed rgba(148,163,184,0.45)`, opacity: stubIn}} />
				<div style={{position: 'absolute', left: 48, top: BASE - barH(START.value) - 34, fontSize: 24, fontWeight: 800, letterSpacing: 2, color: C.slate, opacity: stubIn}}>$10K</div>

				{/* bars */}
				{bar(COL.voo, vooV, C.steel, false, stubIn)}
				{bar(COL.etf, etfV, `linear-gradient(180deg, ${C.emerald}, ${C.emeraldDeep})`, true, stubIn)}

				{/* live counters riding the bar tops */}
				<div style={{position: 'absolute', left: COL.voo - 160, width: 320, top: BASE - barH(vooV) * stubIn - 70, display: 'flex', justifyContent: 'center', opacity: stubIn}}>
					<NumberCounter value={vooV} fontSize={48} color="#CBD5E1" />
				</div>
				<div
					style={{
						position: 'absolute',
						left: COL.etf - 170,
						width: 340,
						top: BASE - barH(etfV) * stubIn - 76,
						display: 'flex',
						justifyContent: 'center',
						opacity: stubIn,
						transform: `scale(${land})`,
						transformOrigin: '50% 100%',
					}}
				>
					<NumberCounter value={etfV} fontSize={56} color={C.emerald} />
				</div>

				{/* baseline + labels */}
				<div style={{position: 'absolute', left: 48, right: 48, top: BASE, height: 3, background: C.cardBorder}} />
				<div style={{position: 'absolute', left: COL.voo - 170, width: 340, top: BASE + 20, textAlign: 'center', lineHeight: 1.15}}>
					<div style={{fontSize: 34, fontWeight: 900, color: C.white}}>VOO <span style={{color: C.slate, fontWeight: 700, fontSize: 28}}>(S&P 500)</span></div>
					<div style={{fontSize: 30, fontWeight: 800, color: C.slate, marginTop: 6}}>{fmtPct(CAGR.VOO.value)}/yr</div>
				</div>
				<div style={{position: 'absolute', left: COL.etf - 170, width: 340, top: BASE + 20, textAlign: 'center', lineHeight: 1.15}}>
					<div style={{fontSize: 34, fontWeight: 900, color: C.white}}>{p.ticker}</div>
					<div style={{fontSize: 30, fontWeight: 900, color: C.emerald, marginTop: 6, opacity: cagrIn, transform: `scale(${mix(0.5, 1, cagrIn)})`}}>{fmtPct(CAGR[p.ticker].value)}/yr</div>
				</div>

				{/* holdings pills */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 936, display: 'flex', justifyContent: 'center', gap: 20}}>
					{p.pills.map((pl) => {
						const s = sp(frame, fps, cue(p.bodyLine, pl.word) - 2, 'bouncy');
						return (
							<div key={pl.text} style={{opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 30}px) scale(${mix(0.6, 1, s)})`}}>
								<Pill fontSize={30} border={C.emerald} bg="rgba(16,185,129,0.10)">
									{pl.text}
								</Pill>
							</div>
						);
					})}
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1006, textAlign: 'center', fontSize: 28, fontWeight: 800, letterSpacing: 2, color: C.slate, opacity: capIn, transform: `translateY(${(1 - capIn) * 10}px)`}}>
					{p.caption.toUpperCase()}
				</div>
			</div>

			<Sfx at={tTicker} name="thud" volume={0.35} />
			{p.pills.map((pl) => (
				<Sfx key={pl.text} at={cue(p.bodyLine, pl.word)} name="pop" volume={0.28} />
			))}
			<Sfx at={tAmtEnd + 3} name="cash" volume={0.35} />
		</AbsoluteFill>
	);
};

export const SmhScene: React.FC = () => (
	<EtfScene
		rank={1}
		ticker="SMH"
		name="VanEck Semiconductor ETF"
		introLine="L4"
		bodyLine="L5"
		nameWord="VanEck"
		pills={[
			{text: 'NVDA', word: 'NVIDIA'},
			{text: 'TSM', word: 'Taiwan'},
			{text: 'AVGO', word: 'Broadcom'},
		]}
		caption="25 Major Chipmakers"
		captionWord="25"
		growWord="averaging"
		cagrWord="23%"
		amountWord="28,600"
	/>
);

export const PpaScene: React.FC = () => (
	<EtfScene
		rank={2}
		ticker="PPA"
		name="Invesco Aerospace & Defense ETF"
		introLine="L6"
		bodyLine="L7"
		nameWord="Invesco"
		pills={[
			{text: 'LMT', word: 'Lockheed'},
			{text: 'RTX', word: 'RTX'},
			{text: 'BA', word: 'Boeing'},
		]}
		caption="Aerospace & Defense"
		captionWord="defense"
		growWord="averaging"
		cagrWord="19%"
		amountWord="23,600"
	/>
);

export const HackScene: React.FC = () => (
	<EtfScene
		rank={3}
		ticker="HACK"
		name="Amplify Cybersecurity ETF"
		introLine="L8"
		bodyLine="L9"
		nameWord="Amplify"
		pills={[
			{text: 'CRWD', word: 'CrowdStrike'},
			{text: 'PANW', word: 'Palo'},
			{text: 'FTNT', word: 'Fortinet'},
		]}
		caption="Cybersecurity Leaders"
		captionWord="security"
		growWord="returning"
		cagrWord="18%"
		amountWord="22,700"
	/>
);
