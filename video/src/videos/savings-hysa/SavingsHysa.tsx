import React from 'react';
import {AbsoluteFill, Easing, Html5Audio, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import '../../fonts';
import {
	AccountContainer,
	AnimatedCounter,
	COLORS,
	ComparisonSummary,
	FONT,
	MoneyBlock,
	SPRING,
	clamp01,
	creep,
	focusStyle,
	mix,
	progress,
	track,
} from './components';

/* ═════════════════════════════════════════════════════════════════════════
 * TIMESTAMPS — every beat in FRAMES at 60fps (1s = 60 frames).
 *
 * To sync with a voiceover, change a beat's `start`/`end` only: every cue
 * inside a beat is an OFFSET from that beat's start, so the whole beat moves
 * with it. The composition length is `hysa.end`.
 * ═════════════════════════════════════════════════════════════════════════ */
export const FPS = 60;
export const TIMESTAMPS = {
	/** Beat 1 (0–3s): $10,000 + "Losing Value" badge */
	hook: {start: 0, end: 180, badgeIn: 55},
	/** Beat 2 (3–10s): Big Bank 0.01%, counter $0 → +$1 / yr */
	bank: {start: 180, end: 600, counterIn: 45, counterOut: 300},
	/** Beat 3 (10–18s): inflation bar slices −$300, net loss indicator */
	inflation: {start: 600, end: 1080, barIn: 30, cut: 50, sliceFall: 140, valueDrop: 80, netIn: 215},
	/** Beat 4 (18–25s): block → HYSA 4.0%, +$400 / yr, then "$1 vs. $400" card */
	hysa: {start: 1080, end: 1500, blockIn: 20, counterIn: 75, counterOut: 150, compareIn: 240},
} as const;

/* ═════════════════════════════════ numbers ═════════════════════════════════ */
const PRINCIPAL = 10_000;
const BANK_RATE = 0.0001; // 0.01% → $1 / yr
const HYSA_RATE = 0.04; // 4.0%  → $400 / yr
const INFLATION = 0.03; // 3%    → $300 / yr of buying power
const BANK_EARN = PRINCIPAL * BANK_RATE; // 1
const HYSA_EARN = PRINCIPAL * HYSA_RATE; // 400
const INFL_LOSS = PRINCIPAL * INFLATION; // 300
const NET = BANK_EARN - INFL_LOSS; // −299

/* ═════════════════════════════════ layout ═════════════════════════════════ */
const W = 1080;
const BLOCK = {w: 560, h: 340, sliceFrac: 0.22};
const POS = {
	blockHook: 860, // block centre Y, beat 1
	blockTop: 560, // beats 2–3
	blockInHysa: 975, // beat 4, inside the HYSA container
	badge: 1135,
	bank: {y: 1210, w: 800, h: 440},
	hysa: {y: 1085, w: 860, h: 900},
	net: 812,
	card: 960,
};

export const savingsHysaSchema = z.object({
	/** optional voiceover inside public/, e.g. "voice/savings-hysa/voice.mp3" */
	voiceAudio: z.string().nullable().default(null),
	voiceVolume: z.number().min(0).max(2).default(1),
});
export type SavingsHysaProps = z.infer<typeof savingsHysaSchema>;
export const SAVINGS_HYSA_DURATION = TIMESTAMPS.hysa.end;

/** Absolutely position a node by its centre. */
const At: React.FC<{x?: number; y: number; scale?: number; opacity?: number; z?: number; children: React.ReactNode}> = ({x = W / 2, y, scale = 1, opacity = 1, z, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${scale})`, opacity: clamp01(opacity), zIndex: z}}>
		{children}
	</div>
);

const WarningIcon: React.FC<{size?: number; color: string}> = ({size = 44, color}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<path d="M12 3 22 20H2L12 3Z" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
		<path d="M12 10v4.5" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
		<circle cx="12" cy="17.2" r="1.3" fill={color} />
	</svg>
);

export const SavingsHysa: React.FC<SavingsHysaProps> = ({voiceAudio, voiceVolume}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const T = TIMESTAMPS;

	// absolute cue frames
	const B2 = T.bank.start;
	const B3 = T.inflation.start;
	const B4 = T.hysa.start;
	const badgeIn = T.hook.start + T.hook.badgeIn;
	const cut = B3 + T.inflation.cut;
	const netIn = B3 + T.inflation.netIn;
	const blockIn = B4 + T.hysa.blockIn;
	const compare = B4 + T.hysa.compareIn;
	const sp = (at: number) => spring({frame: f - at, fps, config: SPRING});
	/** everything except the comparison card clears out when it lands */
	const clear = 1 - progress(f, compare, compare + 16, Easing.out(Easing.cubic));

	/* ── camera: slow breathing + a small punch-in on every beat change ── */
	const bump = [B2, B3, B4, compare].reduce((acc, at) => acc + Math.sin(Math.PI * progress(f, at, at + 28)), 0);
	const camera = 1 + 0.008 * Math.sin((f / fps) * 0.9) + 0.015 * bump;

	/* ── MoneyBlock ── */
	const blockFocus = track(f, fps, 1, [{at: B2, to: 0}, {at: B3, to: 1}]);
	const blockY = track(f, fps, POS.blockHook, [{at: B2, to: POS.blockTop}, {at: blockIn, to: POS.blockInHysa}]);
	const blockBase = track(f, fps, 1, [{at: blockIn, to: 0.86}]);
	const blockCreep = 1 + creep(f, T.hook.start, B2) + creep(f, B3, B4) + creep(f, blockIn, compare);
	const blockFS = focusStyle(blockFocus);
	const fall = progress(f, cut, cut + T.inflation.sliceFall);
	const heal = progress(f, blockIn, blockIn + 45, Easing.out(Easing.cubic));
	const cutAmt = f >= cut ? 1 - heal : 0;
	const lossTint = progress(f, cut, cut + 20) * (1 - progress(f, B4, B4 + 30));
	const growthGlow = progress(f, blockIn + 30, blockIn + 80);
	const dropT = progress(f, cut + 10, cut + T.inflation.valueDrop, Easing.out(Easing.cubic));
	const riseT = progress(f, blockIn, blockIn + 50, Easing.out(Easing.cubic));
	const blockValue = mix(mix(PRINCIPAL, PRINCIPAL + NET, dropT), PRINCIPAL, riseT);
	const valueColor = interpolateColors(lossTint, [0, 1], [COLORS.white, COLORS.crimson]);

	/* ── crack + badge (beat 1) ── */
	const badgeP = sp(badgeIn);
	const badgeOut = progress(f, B2, B2 + 14);
	const crackDraw = progress(f, badgeIn - 6, badgeIn + 14, Easing.out(Easing.cubic));
	const shake = f >= badgeIn && f < badgeIn + 18 ? Math.sin((f - badgeIn) * 2.2) * 9 * (1 - (f - badgeIn) / 18) : 0;

	/* ── Big Bank container (beat 2) ── */
	const bankIn = sp(B2 + 6);
	const bankFocus = track(f, fps, 1, [{at: B3, to: 0}]);
	const bankExit = sp(B4);
	const bankFS = focusStyle(bankFocus);
	const bankCreep = 1 + creep(f, B2, B3);
	const bankHeader = 1 - progress(f, B3, B3 + 18); // retire the words, keep the shape
	const bankCount = progress(f, B2 + T.bank.counterIn, B2 + T.bank.counterOut);

	/* ── inflation bar (beat 3) ── */
	const blockTopInB3 = POS.blockTop - BLOCK.h / 2;
	const sliceLine = blockTopInB3 + BLOCK.h * BLOCK.sliceFrac;
	const barY = track(f, fps, -60, [{at: B3 + T.inflation.barIn, to: sliceLine}, {at: B4, to: -60}]);
	const barOpacity = progress(f, B3 + T.inflation.barIn - 4, B3 + T.inflation.barIn + 8) * (1 - progress(f, B4, B4 + 24));
	const flash = f >= cut ? Math.max(0, 1 - (f - cut) / 14) : 0;
	const netP = sp(netIn);
	const netOut = progress(f, B4, B4 + 18);

	/* ── HYSA container (beat 4) ── */
	const hysaIn = sp(B4);
	const hysaGlow = progress(f, B4 + 20, B4 + 80);
	const hysaCreep = 1 + creep(f, B4, compare);
	const counterIn = sp(B4 + T.hysa.counterIn - 6);

	/* ── background wash: red during inflation, emerald for HYSA ── */
	const redWash = progress(f, cut - 10, cut + 20) * (1 - progress(f, B4, B4 + 30));
	const greenWash = progress(f, B4 + 10, B4 + 70);

	return (
		<AbsoluteFill style={{background: COLORS.bg, fontFamily: FONT, color: COLORS.white, overflow: 'hidden'}}>
			{voiceAudio && <Html5Audio src={staticFile(voiceAudio)} volume={voiceVolume} />}

			{/* ambient washes + vignette */}
			<AbsoluteFill style={{background: `radial-gradient(70% 45% at 50% 22%, rgba(239,68,68,${0.13 * redWash}) 0%, rgba(239,68,68,0) 70%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(75% 50% at 50% 58%, rgba(16,185,129,${0.12 * greenWash}) 0%, rgba(16,185,129,0) 70%)`}} />
			<AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />

			<AbsoluteFill style={{transform: `scale(${camera})`}}>
				{/* ── Big Bank container ── */}
				<At
					x={mix(W / 2, -560, bankExit)}
					y={mix(POS.bank.y + 220, POS.bank.y, bankIn)}
					scale={bankFS.scale * bankCreep}
					opacity={clamp01(bankIn) * bankFS.opacity * (1 - bankExit) * clear}
				>
					<AccountContainer name="Big Bank" rate="0.01%" accent={COLORS.slate} width={POS.bank.w} height={POS.bank.h} headerOpacity={bankHeader}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46, paddingTop: 34}}>
							<AnimatedCounter
								from={0}
								to={BANK_EARN}
								start={B2 + T.bank.counterIn}
								end={B2 + T.bank.counterOut}
								decimals={2}
								prefix="+"
								easing={Easing.linear}
								suffix={<span style={{fontSize: 52, fontWeight: 600, color: COLORS.slate, marginLeft: 16, opacity: bankHeader}}>/ yr</span>}
								style={{fontSize: 116, fontWeight: 800, letterSpacing: -3, color: COLORS.white}}
							/>
							{/* growth bar: deliberately almost nothing */}
							<div style={{width: 660, height: 18, borderRadius: 99, background: 'rgba(248,250,252,0.06)', position: 'relative'}}>
								<div
									style={{
										position: 'absolute',
										left: 0,
										top: 0,
										bottom: 0,
										width: 2 + 4 * bankCount,
										borderRadius: 99,
										background: COLORS.white,
										opacity: 0.55,
									}}
								/>
							</div>
						</div>
					</AccountContainer>
				</At>

				{/* ── HYSA container ── */}
				<At x={mix(W / 2 + 1100, W / 2, hysaIn)} y={POS.hysa.y} scale={hysaCreep} opacity={(f >= B4 ? 1 : 0) * clear}>
					<AccountContainer name="High-Yield" rate="4.0%" accent={COLORS.emerald} width={POS.hysa.w} height={POS.hysa.h} glow={hysaGlow}>
						<div
							style={{
								position: 'absolute',
								left: 0,
								right: 0,
								bottom: 70,
								display: 'flex',
								justifyContent: 'center',
								opacity: clamp01(counterIn),
								transform: `translateY(${(1 - counterIn) * 40}px) scale(${mix(0.85, 1, counterIn)})`,
							}}
						>
							<AnimatedCounter
								from={0}
								to={HYSA_EARN}
								start={B4 + T.hysa.counterIn}
								end={B4 + T.hysa.counterOut}
								prefix="+"
								easing={Easing.out(Easing.quad)}
								suffix={<span style={{fontSize: 56, fontWeight: 700, marginLeft: 16, opacity: 0.8}}>/ yr</span>}
								style={{fontSize: 136, fontWeight: 900, letterSpacing: -4, color: COLORS.emerald, textShadow: `0 0 ${40 * hysaGlow}px rgba(16,185,129,0.5)`}}
							/>
						</div>
					</AccountContainer>
				</At>

				{/* ── inflation bar: a crimson column pressing down from above ── */}
				{barOpacity > 0 && (
					<div style={{position: 'absolute', left: W / 2 - 330, width: 660, top: 0, height: Math.max(0, barY), opacity: barOpacity * clear, zIndex: 5}}>
						<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(239,68,68,0) 0%, rgba(239,68,68,0.10) 55%, rgba(239,68,68,0.26) 100%)', borderRadius: '0 0 10px 10px'}} />
						<div
							style={{
								position: 'absolute',
								left: -20,
								right: -20,
								bottom: -5,
								height: 10,
								borderRadius: 99,
								background: COLORS.crimson,
								boxShadow: `0 0 ${24 + 50 * flash}px rgba(239,68,68,${0.6 + 0.4 * flash})`,
							}}
						/>
						<div style={{position: 'absolute', left: 0, right: 0, bottom: BLOCK.h * BLOCK.sliceFrac + 46, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
							<svg width={40} height={40} viewBox="0 0 24 24" fill="none">
								<path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" stroke={COLORS.crimson} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
							</svg>
							<span style={{fontSize: 54, fontWeight: 700, letterSpacing: -1}}>Inflation</span>
							<span style={{fontSize: 54, fontWeight: 800, color: COLORS.crimson}}>3%</span>
						</div>
					</div>
				)}

				{/* ── MoneyBlock ── */}
				<At y={blockY} x={W / 2 + shake} scale={blockBase * blockFS.scale * blockCreep} opacity={blockFS.opacity * clear} z={6}>
					<div style={{position: 'relative'}}>
						<MoneyBlock
							value={blockValue}
							width={BLOCK.w}
							height={BLOCK.h}
							sliceFrac={BLOCK.sliceFrac}
							cut={cutAmt}
							sliceFall={fall}
							lossTint={lossTint}
							growthGlow={growthGlow}
							valueColor={valueColor}
							sliceLabel={
								<AnimatedCounter
									from={0}
									to={INFL_LOSS}
									start={cut + 4}
									end={cut + 45}
									prefix="−"
									style={{fontSize: 56, fontWeight: 800, color: COLORS.white, letterSpacing: -1.5}}
								/>
							}
						/>
						{/* hairline crack that appears with the badge */}
						<svg width={BLOCK.w} height={BLOCK.h} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - badgeOut, overflow: 'visible'}}>
							<path
								d="M392 0 L372 52 L408 92 L380 150 L414 196"
								fill="none"
								stroke={COLORS.crimson}
								strokeWidth={3.5}
								strokeLinecap="round"
								strokeLinejoin="round"
								pathLength={1}
								strokeDasharray={1}
								strokeDashoffset={1 - crackDraw}
								style={{filter: 'drop-shadow(0 0 8px rgba(239,68,68,0.7))'}}
							/>
						</svg>
					</div>
				</At>

				{/* ── "Losing Value" badge ── */}
				<At y={POS.badge + (1 - badgeP) * 70} scale={mix(0.8, 1, badgeP)} opacity={clamp01(badgeP) * (1 - badgeOut)}>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 18,
							padding: '22px 40px',
							borderRadius: 999,
							background: 'rgba(239,68,68,0.12)',
							border: '2px solid rgba(239,68,68,0.45)',
							boxShadow: '0 0 40px rgba(239,68,68,0.18)',
							whiteSpace: 'nowrap',
						}}
					>
						<WarningIcon color={COLORS.crimson} />
						<span style={{fontSize: 52, fontWeight: 700, color: '#FCA5A5', letterSpacing: -0.5}}>Losing Value</span>
					</div>
				</At>

				{/* ── net loss indicator ── */}
				<At y={POS.net + (1 - netP) * 40} scale={mix(0.85, 1, netP)} opacity={clamp01(netP) * (1 - netOut) * clear} z={7}>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 18,
							padding: '16px 34px',
							borderRadius: 999,
							background: 'rgba(239,68,68,0.14)',
							border: `2px solid ${COLORS.crimson}`,
							whiteSpace: 'nowrap',
						}}
					>
						<span style={{fontSize: 46, fontWeight: 700, color: COLORS.white}}>Net</span>
						<AnimatedCounter from={0} to={-NET} start={netIn + 4} end={netIn + 50} prefix="−" style={{fontSize: 56, fontWeight: 800, color: COLORS.crimson}} />
					</div>
				</At>
			</AbsoluteFill>

			{/* ── closing comparison card (outside the camera so it lands rock-steady) ── */}
			{f >= compare && (
				<At y={POS.card}>
					<ComparisonSummary
						start={compare}
						left={{rate: '0.01%', amount: `$${BANK_EARN}`}}
						right={{rate: '4.0%', amount: `$${HYSA_EARN}`}}
					/>
				</At>
			)}
		</AbsoluteFill>
	);
};
