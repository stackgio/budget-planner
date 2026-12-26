import React from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {E, kf, mix, prog} from '../../story/lib/motion';
import {At, S, T, useT} from '../credit-over-debit/kit';
import {FACTS} from './facts';
import {blend, jog, Runner, stand, walk} from './Runner';

const EMERALD = '#1FE08D', YELLOW = '#FFD23F', GRAY = '#A3A8AE', CLAY = '#B24A2F', DARK = '#101214';
/** Text safe box: 12% sides/top, 18% bottom → x 130–950, y 230–1574. */
const TOP = 700, BOTTOM = 1190, LANES = [840, 1000];
const N = FACTS.months.value;
const X0 = 212, STRIDE = 96, X1 = X0 + STRIDE * N, FEET = 1128, PAN = X1 - 630, FLAG = X1 + 150;
const slant = (y: number) => (TOP - y) * 0.2;

export const TrackScene: React.FC = () => {
	const {frame, cue, s} = useT();

	// ── beats, all from the voiceover ──
	const tStat = cue('L1', 'Only');
	const tYou = cue('L2', 'Being');
	const tFifty = cue('L3', 'Even', -0.12);
	const tSix = cue('L3', 'six');
	const walkA = cue('L2', 'game');
	const walkB = cue('L3', 'hundred', 0.25);
	const tFlag = cue('L3', 'year.', -0.1);
	const tMove = cue('L4', 'transfer');
	const tCta = cue('L4', 'and', -0.16);

	// ── YOU: 12 steps, eased around the $200 / $400 / $600 milestones but never frozen ──
	const lin = prog(frame, walkA, walkB - walkA, (t) => t) * 3;
	const leg = Math.min(2, Math.floor(lin));
	const u = lin - leg;
	const steps = (leg + mix(u, E.soft(u), 0.55)) * (N / 3);
	const moving = kf(frame, [walkA, walkA + 5, walkB - 3, walkB + 6], [0, 1, 1, 0], (t) => t);
	const you = X0 + steps * STRIDE;
	const cam = PAN * prog(frame, walkA + 8, walkB - walkA + 6, E.soft);
	const lit = prog(frame, tYou, 9);
	const cheer = s(tFlag + 2, 'bouncy');
	const hop = Math.abs(Math.sin(((frame - tFlag) / 30) * Math.PI * 1.9)) * 20 * prog(frame, tFlag, 8);
	const wave = Math.sin(frame * 0.3) * 9;
	const calm = blend(stand(frame * 0.1), walk(steps, STRIDE / 1.12, moving), Math.max(lit, moving));
	const pose = blend(calm, {feet: [[24, -9], [-24, -9]], hands: [[64 + wave, -62], [-64 + wave, -62]], lean: 0, dy: -5}, cheer);

	// ── green runner: far ahead, then out of frame before the flag arrives ──
	const green = cam + mix(700, 845, prog(frame, -10, 110, E.soft)) + 420 * prog(frame, tFifty + 6, 50, E.in);

	const usd = Math.round((steps / N) * FACTS.yearly.value);
	const hit = Math.max(...[1, 2, 3].map((k) => {
		const t = walkA + ((walkB - walkA) * k) / 3;
		return frame >= t ? 1 - prog(frame, t, 10) : 0;
	}));

	// ── text: every layer is fully gone before the next one appears ──
	const show = (a: number, b: number) => ({p: a <= 0 ? 1 : s(a, 'snappy'), on: a <= 0 ? 1 : prog(frame, a, 4), out: prog(frame, b - 5, 5, (t) => t)});
	const h1 = show(0, tStat - 1), h2 = show(tStat, tFifty - 1), h3 = show(tFifty, 1e6);
	const count = show(tYou + 8, tCta - 3), pill = show(tCta - 2, 1e6);
	const Head: React.FC<{h: ReturnType<typeof show>; a: number; b: number; children: React.ReactNode}> = ({h, a, b, children}) =>
		frame < a || frame >= b ? null : <At y={400 - h.out * 14} s={mix(0.92, 1, h.p)} o={h.on * (1 - h.out)}>{children}</At>;
	const six = s(tSix - 2, 'bouncy');

	return (
		<AbsoluteFill style={{background: `radial-gradient(900px 760px at 540px 880px, #24201E 0%, #17181A 55%, ${DARK} 100%)`}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="clay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#96402B" /><stop offset="1" stopColor={CLAY} /></linearGradient>
					<linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={DARK} stopOpacity={0.35} /><stop offset="0.14" stopColor={DARK} stopOpacity={0} /><stop offset="0.86" stopColor={DARK} stopOpacity={0} /><stop offset="1" stopColor={DARK} stopOpacity={0.5} /></linearGradient>
					<radialGradient id="em"><stop offset="0" stopColor={EMERALD} stopOpacity={0.55} /><stop offset="1" stopColor={EMERALD} stopOpacity={0} /></radialGradient>
					<pattern id="grit" width={120} height={90} patternUnits="userSpaceOnUse" patternTransform={`translate(${-cam % 120},0)`}>
						{Array.from({length: 26}).map((_, i) => <circle key={i} cx={(i * 47.3) % 120} cy={(i * 31.7) % 90} r={1.3 + (i % 3) * 0.5} fill={i % 2 ? '#000' : '#fff'} opacity={i % 2 ? 0.13 : 0.08} />)}
					</pattern>
				</defs>

				{/* track */}
				<rect x={0} y={BOTTOM} width={1080} height={18} fill="#6B2A1A" />
				<rect x={0} y={TOP} width={1080} height={BOTTOM - TOP} fill="url(#clay)" />
				<rect x={0} y={TOP} width={1080} height={BOTTOM - TOP} fill="url(#grit)" />
				{[TOP + 3, ...LANES, BOTTOM - 4].map((y, i) => <rect key={y} x={0} y={y - 2.5} width={1080} height={4 + i} fill="#F6EDE6" opacity={0.85} />)}

				{/* confetti at the milestone */}
				{frame >= tFlag && Array.from({length: 16}).map((_, i) => {
					const t = (frame - tFlag) / 30;
					const a = -Math.PI / 2 + ((i / 15) - 0.5) * 2.5;
					const v = 170 + ((i * 97) % 130);
					return <rect key={i} x={-6} y={-9} width={12} height={18} rx={3} fill={[EMERALD, YELLOW, '#FFF'][i % 3]} opacity={Math.max(0, 1 - t / 1.5)} transform={`translate(${FLAG - cam + Math.cos(a) * v * 1.6 * t},${660 + Math.sin(a) * v * t + 520 * t * t}) rotate(${i * 40 + t * 420})`} />;
				})}
				<g transform={`translate(${-cam},0)`}>
					{/* start line */}
					<line x1={424 + slant(TOP)} y1={TOP} x2={424 + slant(BOTTOM)} y2={BOTTOM} stroke="#FFF" strokeWidth={13} />

					{/* YEAR 1 milestone */}
					<ellipse cx={FLAG} cy={FEET - 180} rx={330} ry={340} fill="url(#em)" opacity={prog(frame, tFlag, 16) * (0.62 + 0.14 * Math.sin(frame * 0.14))} />

					{/* footprints: one per month */}
					{Array.from({length: N}).map((_, i) => {
						const n = i + 1;
						const p = prog(steps, n - 0.5, 0.35, E.back);
						if (p <= 0) return null;
						const ripple = Math.max(0, 1 - Math.abs((frame - tMove) / 2.4 - (i - 4)) / 1.6);
						const fresh = 1 - prog(steps, n, 2.5);
						return (
							<g key={i} transform={`translate(${X0 + n * STRIDE},${FEET + (n % 2 ? 26 : 4)}) scale(${p * (1 + ripple * 0.45)})`} fill={YELLOW} style={{filter: `drop-shadow(0 0 ${8 + 14 * Math.max(fresh, ripple)}px ${YELLOW})`}}>
								<ellipse cx={8} rx={17} ry={8.5} /><ellipse cx={-19} rx={8} ry={6.5} />
							</g>
						);
					})}

					<Runner x={green} y={798} s={0.82} color={EMERALD} pose={jog((frame / 30) * Math.PI * 2 * 1.45)} glow="rgba(31,224,141,.55)" />
					<Runner x={318} y={952} s={0.94} color={GRAY} pose={stand(frame * 0.09 + 2)} o={mix(1, 0.6, lit)} />

					{/* flag pole + cloth */}
					<g transform={`translate(${FLAG},${FEET})`}>
						<rect x={-5} y={-470} width={10} height={474} rx={5} fill="#F4F1EC" />
						<circle cy={-474} r={11} fill={EMERALD} />
						{(() => {
							const up = s(tFlag, 'smooth');
							const y = -458;
							const w = (x: number) => Math.sin(x * 0.03 - frame * 0.24) * 5 * (x / 150);
							const xs = [0, 30, 60, 90, 120, 150];
							return (
								<g transform={`translate(5,${y}) scale(${up},1)`} style={{filter: `drop-shadow(0 0 ${20 * up}px rgba(31,224,141,.8))`}}>
									<path d={`M${xs.map((x) => `${x},${w(x)}`).join('L')}L${[...xs].reverse().map((x) => `${x},${84 + w(x)}`).join('L')}Z`} fill={EMERALD} />
									<text x={75} y={54 + w(75)} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={35} fill="#06231A">YEAR 1</text>
								</g>
							);
						})()}
					</g>

					{/* YOU */}
					{lit > 0 && lit < 1 && <ellipse cx={you} cy={FEET + 2} rx={40 + lit * 130} ry={8 + lit * 26} fill="none" stroke={YELLOW} strokeWidth={6 * (1 - lit)} />}
					<Runner x={you} y={FEET - hop * cheer} s={1.12} color={interpolateColors(lit, [0, 1], [GRAY, YELLOW])} pose={pose} glow={lit > 0 ? `rgba(255,210,63,${0.6 * lit})` : undefined} />
				</g>

				<rect x={0} y={TOP} width={1080} height={BOTTOM - TOP + 18} fill="url(#edge)" />
			</svg>

			{/* YOU tag */}
			<At x={you - cam} y={FEET - 368 - hop * cheer} s={s(tYou + 2, 'bouncy')}>
				<div style={{background: YELLOW, borderRadius: 16, padding: '9px 20px'}}><T size={36} color="#231A00" ls={1}>YOU</T></div>
			</At>

			{/* headline: one at a time */}
			<Head h={h1} a={0} b={tStat}><T size={100}>Feel behind on<br />retirement?</T></Head>
			<Head h={h2} a={tStat} b={tFifty}><T size={88}>Only <span style={{color: EMERALD}}>1 in 3</span> adults<br />feel on track.</T></Head>
			<Head h={h3} a={tFifty} b={1e6}>
				<T size={122}>${FACTS.monthly.value}/month</T>
				<T size={122} color={EMERALD} style={{marginTop: 10, opacity: Math.min(1, six * 2), transform: `scale(${mix(0.8, 1, six)})`}}>= ${FACTS.yearly.value}/year</T>
			</Head>

			{/* counter, then the CTA takes its place */}
			{frame < tCta - 2 && (
				<At y={1328} s={mix(0.85, 1, count.p)} o={count.on * (1 - count.out)}>
					<T size={118} color={usd >= FACTS.yearly.value ? EMERALD : YELLOW} style={{transform: `scale(${1 + hit * 0.13})`}}>${usd}</T>
					<div style={{display: 'flex', gap: 9, width: 520, marginTop: 16}}>
						{Array.from({length: N}).map((_, i) => (
							<div key={i} style={{flex: 1, height: 13, borderRadius: 7, background: '#33363A', overflow: 'hidden'}}>
								<div style={{height: '100%', width: `${Math.max(0, Math.min(1, steps - i)) * 100}%`, background: usd >= FACTS.yearly.value ? EMERALD : YELLOW}} />
							</div>
						))}
					</div>
				</At>
			)}
			{frame >= tCta - 2 && (
				<At y={1330} s={mix(0.88, 1, pill.p) * (1 + 0.012 * Math.sin((frame - tCta) * 0.16))} o={prog(frame, tCta - 2, 8)}>
					<div style={{background: EMERALD, borderRadius: 60, padding: '34px 30px', boxShadow: '0 0 54px rgba(31,224,141,.35)'}}>
						<T size={36} weight={800} color="#06231A" ls={-0.6}>+ Follow @StackWithGio for weekly steps</T>
					</div>
				</At>
			)}

			{/* source + disclaimer, bottom edge at y≈1520 (safe limit 1574) */}
			<At y={1486}>
				<T size={24} weight={500} color="#A6ACB3" ls={0} style={{lineHeight: 1.4}}>
					Source: Federal Reserve SHED 2025, non-retired adults ({FACTS.onTrackPct.value}%).<br />Example: ${FACTS.monthly.value} × {N} months, no growth. Not financial advice.
				</T>
			</At>

			<S at={tStat - 2} n="whoosh-soft" v={0.3} />
			<S at={tYou} n="pop" v={0.4} />
			{Array.from({length: N}).map((_, i) => <S key={i} at={walkA + ((walkB - walkA) * (i + 0.6)) / N} n="tick" v={(i + 1) % 4 ? 0.22 : 0.45} />)}
			<S at={walkB} n="coin" v={0.35} />
			<S at={tFlag + 2} n="chime" v={0.32} />
			<S at={tMove} n="coin" v={0.25} />
			<S at={tCta - 2} n="pop" v={0.45} />
			<S at={cue('L4', 'week.', 0.12, 'end')} n="chime" v={0.3} />
		</AbsoluteFill>
	);
};
