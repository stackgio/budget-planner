import React from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {arc, E, kf, mix, prog} from '../../story/lib/motion';
import {At, S, T, useT} from '../credit-over-debit/kit';
import {blend, jog, Runner, stand, walk, type Pose} from '../retirement-track/Runner';
import {FACTS} from './facts';

const EMERALD = '#1FE08D', YELLOW = '#FFD23F', GRAY = '#A3A8AE', DARK = '#101214';
/** Text safe box: 12% sides/top, 18% bottom → x 130–950, y 230–1574. */
const TOP = 760, BOTTOM = 1250, LANES = [900, 1060], FEET = 1188, HEAD_Y = 440;
const N = FACTS.months.value, STEPS = 18, STRIDE = 96, X0 = 212, X1 = X0 + STRIDE * STEPS, FLAG = X1 + 150;
const slant = (y: number) => (TOP - y) * 0.2;

const Coin: React.FC<{x: number; y: number; r?: number; flat?: boolean}> = ({x, y, r = 26, flat}) => (
	<g transform={`translate(${x},${y})`}>
		<ellipse cy={flat ? 7 : 0} rx={r} ry={flat ? r * 0.36 : r} fill="#C98F12" />
		<ellipse rx={r} ry={flat ? r * 0.36 : r} fill={YELLOW} stroke="#C98F12" strokeWidth={3} />
	</g>
);

/** Drawn, because the bundled Inter has no bold ≠ glyph. */
const NotEqual: React.FC = () => (
	<svg width={70} height={76} viewBox="0 0 70 76" style={{verticalAlign: '-0.06em'}}>
		<path d="M5,25H65M5,51H65M51,5L19,71" stroke={YELLOW} strokeWidth={13} fill="none" />
	</svg>
);

export const TrackScene: React.FC = () => {
	const {frame, cue, s} = useT();

	// ── beats, all from the voiceover ──
	const tStat = cue('L1', 'Only');
	const tRe = cue('L2', 'And');
	const tYou = cue('L2', 'being');
	const tFreeze = cue('L2', 'freeze');
	const tPop = cue('L3', 'You');
	const walkA = cue('L3', 'Even');
	const tSix = cue('L3', 'hundred', 0.2);
	const tSum = cue('L3', 'in', -0.05);
	const walkB = cue('L4', 'part');
	const tTake = cue('L4', 'The');
	const tFlag = walkB + 1;
	const tCalm = cue('L4', "It's");
	const tHabit = cue('L4', 'habit');
	const tCoin = cue('L4', 'transfer');
	const tCta = cue('L5', 'Save');
	const tFollow = cue('L5', 'follow');

	// ── YOU ──
	const steps = STEPS * kf(frame, [walkA, walkB], [0, 1], (t) => t);
	const moving = kf(frame, [walkA, walkA + 5, walkB - 3, walkB + 6], [0, 1, 1, 0], (t) => t);
	const lit = prog(frame, tYou, 10);
	const frozen = prog(frame, tFreeze, 10) * (1 - prog(frame, tPop, 8));
	const cheer = s(tFlag, 'bouncy') * (1 - prog(frame, tCalm, 10)) + s(tCta + 4, 'bouncy');
	const hop = Math.abs(Math.sin(((frame - tFlag) / 30) * Math.PI * 1.8)) * 20 * Math.min(1, cheer);
	const wave = Math.sin(frame * 0.3) * 9;
	const throwing = prog(frame, tCoin - 6, 6) * (1 - prog(frame, tCoin + 8, 10));
	const upright: Pose = {feet: [[20, -9], [-20, -9]], hands: [[22, 82 + Math.sin(frame * 0.12) * 3], [-18, 82 + Math.sin(frame * 0.12) * 3]], lean: 0, dy: -3 + Math.sin(frame * 0.12) * 2};
	let pose = blend(stand(frame * 0.1), upright, lit * (1 - frozen));
	pose = blend(pose, walk(steps, STRIDE / 1.12, 1), moving);
	pose = blend(pose, {...upright, hands: [[78, -34], [-18, 82]]}, throwing);
	pose = blend(pose, {feet: [[24, -9], [-24, -9]], hands: [[64 + wave, -62], [-64 + wave, -62]], lean: 0, dy: -5}, cheer);
	const you = X0 + steps * STRIDE + Math.sin(frame * 2.1) * 2.2 * frozen;

	// ── camera: one gentle push-in on YOU, released as the walk starts ──
	const cam = steps * STRIDE + X0 - mix(X0, 630, prog(frame, walkA, walkB - walkA, E.soft));
	const zoom = mix(1, 1.2, prog(frame, tYou, 50, E.inOut) * (1 - prog(frame, walkA - 6, 34, E.inOut)));
	const green = mix(690, 845, prog(frame, -10, 130, E.soft)) + 420 * prog(frame, tRe - 6, 26, E.in);

	// ── counter: $0 → $200 → $400 → $600 ──
	const lin = prog(frame, walkA, tSix - walkA, (t) => t) * 3;
	const leg = Math.min(2, Math.floor(lin));
	const share = (leg + mix(lin - leg, E.soft(lin - leg), 0.6)) / 3;
	const usd = Math.round(share * FACTS.yearly.value);
	const done = usd >= FACTS.yearly.value;
	const hit = Math.max(...[1, 2, 3].map((k) => {
		const t = walkA + ((tSix - walkA) * k) / 3;
		return frame >= t ? 1 - prog(frame, t, 10) : 0;
	}));

	// ── one slot, one message: each is fully gone before the next appears ──
	const slot = (a: number, b: number, node: React.ReactNode) => {
		if (frame < a || frame >= b) return null;
		const out = prog(frame, b - 5, 5, (t) => t);
		return <At y={HEAD_Y - out * 14} s={a <= 0 ? 1 : mix(0.92, 1, s(a, 'snappy'))} o={(a <= 0 ? 1 : prog(frame, a, 4)) * (1 - out)}>{node}</At>;
	};
	const pill = s(tCta, 'snappy'), sub = s(tCta + 8, 'snappy');
	const nudge = kf(frame, [tFollow, tFollow + 5, tFollow + 14], [0, 1, 0], E.soft);

	const bub = s(tFreeze, 'bouncy') * (1 - prog(frame, tPop, 6, E.in));

	return (
		<AbsoluteFill style={{background: `radial-gradient(900px 760px at 540px 940px, #24201E 0%, #17181A 55%, ${DARK} 100%)`}}>
			<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${X0}px ${FEET}px`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<defs>
						<linearGradient id="clay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#96402B" /><stop offset="1" stopColor="#B24A2F" /></linearGradient>
						<linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={DARK} stopOpacity={0.35} /><stop offset="0.14" stopColor={DARK} stopOpacity={0} /><stop offset="0.86" stopColor={DARK} stopOpacity={0} /><stop offset="1" stopColor={DARK} stopOpacity={0.35} /></linearGradient>
						<radialGradient id="em"><stop offset="0" stopColor={EMERALD} stopOpacity={0.55} /><stop offset="1" stopColor={EMERALD} stopOpacity={0} /></radialGradient>
						<pattern id="grit" width={120} height={90} patternUnits="userSpaceOnUse" patternTransform={`translate(${-cam % 120},0)`}>
							{Array.from({length: 26}).map((_, i) => <circle key={i} cx={(i * 47.3) % 120} cy={(i * 31.7) % 90} r={1.3 + (i % 3) * 0.5} fill={i % 2 ? '#000' : '#fff'} opacity={i % 2 ? 0.13 : 0.08} />)}
						</pattern>
					</defs>

					<rect x={0} y={BOTTOM} width={1080} height={18} fill="#6B2A1A" />
					<rect x={0} y={TOP} width={1080} height={BOTTOM - TOP} fill="url(#clay)" />
					<rect x={0} y={TOP} width={1080} height={BOTTOM - TOP} fill="url(#grit)" />
					{[TOP + 3, ...LANES, BOTTOM - 4].map((y, i) => <rect key={y} x={0} y={y - 2.5} width={1080} height={4 + i} fill="#F6EDE6" opacity={0.85} />)}

					{/* confetti, behind the flag */}
					{frame >= tFlag && Array.from({length: 16}).map((_, i) => {
						const t = (frame - tFlag) / 30;
						const a = -Math.PI / 2 + (i / 15 - 0.5) * 2.5;
						const v = 170 + ((i * 97) % 130);
						return <rect key={i} x={-6} y={-9} width={12} height={18} rx={3} fill={[EMERALD, YELLOW, '#FFF'][i % 3]} opacity={Math.max(0, 1 - t / 1.4)} transform={`translate(${FLAG - cam + Math.cos(a) * v * 1.6 * t},${FEET - 468 + Math.sin(a) * v * t + 520 * t * t}) rotate(${i * 40 + t * 420})`} />;
					})}

					<g transform={`translate(${-cam},0)`}>
						<line x1={424 + slant(TOP)} y1={TOP} x2={424 + slant(BOTTOM)} y2={BOTTOM} stroke="#FFF" strokeWidth={13} />

						{/* milestone glow + CTA rings */}
						<ellipse cx={FLAG} cy={FEET - 200} rx={340} ry={360} fill="url(#em)" opacity={prog(frame, tFlag, 16) * (0.55 + 0.3 * prog(frame, tCta, 20) + 0.13 * Math.sin(frame * 0.14))} />
						{frame >= tCta && [0, 1].map((k) => {
							const t = (((frame - tCta) / 60 + k * 0.5) % 1);
							return frame - tCta < k * 30 ? null : <ellipse key={k} cx={FLAG} cy={FEET + 2} rx={30 + t * 210} ry={6 + t * 40} fill="none" stroke={EMERALD} strokeWidth={5} opacity={(1 - t) * 0.7} />;
						})}

						{Array.from({length: STEPS}).map((_, i) => {
							const n = i + 1;
							const p = prog(steps, n - 0.5, 0.35, E.back);
							if (p <= 0) return null;
							const at = frame >= tCta ? tFollow : tHabit - 6;
							const ripple = Math.max(0, 1 - Math.abs((frame - at) / 2.4 - (i - 11)) / 1.6);
							const fresh = 1 - prog(steps, n, 2.5);
							return (
								<g key={i} transform={`translate(${X0 + n * STRIDE},${FEET + (n % 2 ? 26 : 4)}) scale(${p * (1 + ripple * 0.45)})`} fill={YELLOW} style={{filter: `drop-shadow(0 0 ${8 + 14 * Math.max(fresh, ripple)}px ${YELLOW})`}}>
									<ellipse cx={8} rx={17} ry={8.5} /><ellipse cx={-19} rx={8} ry={6.5} />
								</g>
							);
						})}

						{frame < walkA && <Runner x={green} y={858} s={0.82} color={EMERALD} pose={jog((frame / 30) * Math.PI * 2 * 1.45)} glow="rgba(31,224,141,.55)" />}
						<Runner x={318} y={1012} s={0.94} color={GRAY} pose={stand(frame * 0.09 + 2)} o={mix(1, 0.45, lit)} />

						<g transform={`translate(${FLAG},${FEET})`}>
							<rect x={-5} y={-470} width={10} height={474} rx={5} fill="#F4F1EC" />
							<circle cy={-474} r={11} fill={EMERALD} />
							{(() => {
								const up = s(tFlag, 'smooth');
								const w = (x: number) => Math.sin(x * 0.03 - frame * 0.24) * 5 * (x / 150);
								const xs = [0, 30, 60, 90, 120, 150];
								return (
									<g transform={`translate(5,-458) scale(${up},1)`} style={{filter: `drop-shadow(0 0 ${20 * up}px rgba(31,224,141,.8))`}}>
										<path d={`M${xs.map((x) => `${x},${w(x)}`).join('L')}L${[...xs].reverse().map((x) => `${x},${84 + w(x)}`).join('L')}Z`} fill={EMERALD} />
										<text x={75} y={54 + w(75)} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={35} fill="#06231A">YEAR 1</text>
									</g>
								);
							})()}
						</g>

						{lit > 0 && lit < 1 && <ellipse cx={you} cy={FEET + 2} rx={40 + lit * 130} ry={8 + lit * 26} fill="none" stroke={YELLOW} strokeWidth={6 * (1 - lit)} />}
						<Runner x={you} y={FEET - hop} s={1.12} color={interpolateColors(lit, [0, 1], [GRAY, YELLOW])} pose={pose} glow={lit > 0 ? `rgba(255,210,63,${0.6 * lit})` : undefined} />

						{/* the first transfer: one coin to the milestone */}
						{frame >= tCoin && (() => {
							const t = prog(frame, tCoin, 17, (v) => v);
							const [x, y] = arc(t, [X1 + 88, FEET - 285], [FLAG + 62, FEET - 6], 130);
							const squash = 1 - 0.64 * prog(t, 0.7, 0.3);
							return t < 1 ? <g transform={`translate(${x},${y}) scale(1,${squash})`}><Coin x={0} y={0} /></g> : <Coin x={FLAG + 62} y={FEET - 6} flat />;
						})()}
					</g>

					{/* "I need thousands": a pile of coins that pops */}
					{bub > 0.01 && (
						<g>
							{[[292, 852, 9], [338, 832, 14]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * Math.min(1, bub)} fill="#F4F1EC" />)}
							<g transform={`translate(520,872) scale(${bub}) translate(0,${Math.sin(frame * 0.12) * 5})`}>
								<rect x={-148} y={-104} width={296} height={208} rx={92} fill="#F4F1EC" />
								{[4, 8, 6].map((h, c) => Array.from({length: h}).map((_, k) => {
									const at = tFreeze + 8 + k * 6 + c * 3;
									const p = s(at, 'snappy');
									return frame < at ? null : <g key={`${c}-${k}`} opacity={Math.min(1, p * 2)}><Coin x={(c - 1) * 66} y={64 - k * 17 - (1 - p) * 34} r={29} flat /></g>;
								}))}
							</g>
						</g>
					)}
					<rect x={0} y={TOP} width={1080} height={BOTTOM - TOP + 18} fill="url(#edge)" />
				</svg>

				<At x={you - cam} y={FEET - 368 - hop} s={s(tYou + 2, 'bouncy')}>
					<div style={{background: YELLOW, borderRadius: 16, padding: '9px 20px'}}><T size={36} color="#231A00" ls={1}>YOU</T></div>
				</At>
			</AbsoluteFill>

			{slot(0, tStat, <T size={100}>Feel behind on<br />retirement?</T>)}
			{slot(tStat, tRe, <T size={88}>Only <span style={{color: EMERALD}}>1 in 3</span> adults<br />feel on track.</T>)}
			{slot(tRe, tPop, <T size={104}>Being behind<br /><span style={{color: YELLOW}}><NotEqual /> game over</span></T>)}
			{slot(tPop, tSum, (
				<>
					<T size={200} color={done ? EMERALD : YELLOW} style={{transform: `scale(${1 + hit * 0.1})`}}>${usd}</T>
					<div style={{display: 'flex', gap: 10, width: 640, margin: '20px auto 0'}}>
						{Array.from({length: N}).map((_, i) => (
							<div key={i} style={{flex: 1, height: 16, borderRadius: 8, background: '#33363A', overflow: 'hidden'}}>
								<div style={{height: '100%', width: `${Math.max(0, Math.min(1, share * N - i)) * 100}%`, background: done ? EMERALD : YELLOW}} />
							</div>
						))}
					</div>
				</>
			))}
			{slot(tSum, tTake, <><T size={122}>${FACTS.monthly.value}/month</T><T size={122} color={EMERALD} style={{marginTop: 10}}>= ${FACTS.yearly.value}/year</T></>)}
			{slot(tTake, tCta, <T size={118}>Start the<br /><span style={{color: EMERALD}}>habit first.</span></T>)}

			{frame >= tCta && (
				<>
					<At y={410} s={mix(0.88, 1, pill) * (1 + 0.045 * nudge)} o={prog(frame, tCta, 6)}>
						<div style={{background: EMERALD, borderRadius: 80, padding: '42px 46px', boxShadow: `0 0 ${54 + 40 * nudge}px rgba(31,224,141,${0.35 + 0.25 * nudge})`}}>
							<T size={56} color="#06231A" ls={-1.2}>+ Follow @StackWithGio</T>
						</div>
					</At>
					<At y={550 + (1 - sub) * 12} o={sub}><T size={46} weight={700} ls={-0.5}>Save this for payday</T></At>
				</>
			)}

			{/* source + disclaimer, bottom edge at y≈1520 (safe limit 1574) */}
			<At y={1486}>
				<T size={24} weight={500} color="#A6ACB3" ls={0} style={{lineHeight: 1.4}}>
					Source: Federal Reserve SHED 2025, non-retired adults ({FACTS.onTrackPct.value}%).<br />Example: ${FACTS.monthly.value} × {N} months, no growth. Not financial advice.
				</T>
			</At>

			<S at={tStat - 2} n="whoosh-soft" v={0.3} />
			<S at={tYou} n="pop" v={0.4} />
			<S at={tFreeze} n="pop" v={0.25} />
			{[0, 1, 2, 3].map((k) => <S key={k} at={tFreeze + 14 + k * 12} n="coin" v={0.14} />)}
			<S at={tPop} n="pop" v={0.45} />
			{Array.from({length: STEPS}).map((_, i) => <S key={i} at={walkA + ((walkB - walkA) * (i + 0.6)) / STEPS} n="tick" v={0.22} />)}
			<S at={tSix} n="coin" v={0.35} />
			<S at={tSum - 2} n="whoosh-soft" v={0.25} />
			<S at={tFlag} n="chime" v={0.3} />
			<S at={tCoin} n="whoosh-soft" v={0.25} />
			<S at={tCoin + 17} n="coin" v={0.4} />
			<S at={tCta} n="pop" v={0.45} />
			<S at={cue('L5', 'week.', 0.08, 'end')} n="chime" v={0.3} />
		</AbsoluteFill>
	);
};
