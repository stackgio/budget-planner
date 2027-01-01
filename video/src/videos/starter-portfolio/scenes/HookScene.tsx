import React from 'react';
import {arc, E, kf, mix} from '../../../story/lib/motion';
import {FACTS, FUNDS} from '../facts';
import {At, C, Glass, Pill, Ring, S, T, useT} from '../kit';

const SX = [355, 725, 355, 725], SY = [560, 560, 872, 872];
const CUT = [0, 40, 60, 80, 100];
const CW = 560, CH = 290, SKEW = 5;

const Slot: React.FC<{i: number; amount: number; lit: number}> = ({i, amount, lit}) => (
	<Glass w={350} h={290} r={40} glow={0.25 + 0.5 * lit} green={lit > 0.5}>
		<div style={{position: 'absolute', inset: 16, borderRadius: 28, border: `3px dashed rgba(52,224,164,${0.5 * (1 - lit)})`}} />
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * lit})`, opacity: lit}}><T size={i === 0 ? 136 : 118} weight={900} color={C.gHi} glow={0.7}>${amount}</T></div>
	</Glass>
);

/** L1 card slam → counter → $100 chip sliced into four slots. L2 a slice of a share is enough. */
export const HookScene: React.FC = () => {
	const {t, c, s, p, pop} = useT();
	const zero = c('L1', 'zero', 0, 'end');
	const here = c('L1', 'here') - 0.1;
	const split = c('L1', 'split');
	const hundred = c('L1', '$100');
	const l2 = c('L2', "don't") - 0.1;
	const full = c('L2', 'full');
	const any = c('L2', 'any');
	const back = c('L2', 'these.', 0.18, 'end');

	// frame 0 is already readable: the slam starts slightly before the cut
	const slam = s(-0.07, 'heavy');
	const count = Math.round(FACTS.total.value * kf(t, [zero, zero + 0.55], [0, 1], E.inOut));
	const cardOut = p(here, 0.28, E.in);
	const chip = s(here + 0.14, 'bouncy');
	const cut = (k: number) => p(split + k * 0.07, 0.14, E.inOut);
	const fly = (i: number) => p(split + 0.3 + i * 0.07, 0.5, E.inOut);
	const pieMode = p(l2, 0.4, E.inOut) * (1 - p(back, 0.35, E.inOut));
	const wedge = s(any, 'bouncy');
	const R = 226;
	const a0 = -Math.PI / 2 - 0.1, a1 = a0 + 1.0;
	const pt = (a: number) => `${Math.cos(a) * R},${Math.sin(a) * R}`;
	const mid = (a0 + a1) / 2;
	return (
		<>
			{cardOut < 1 && (
				<At y={740} s={mix(1.22, 1, slam) * (1 - 0.18 * cardOut) * pop(0.06, -0.03, 0.3)} o={1 - cardOut} blur={cardOut * 14}>
					<Glass w={756} h={740} r={56} glow={1.1 - 0.5 * p(0.2, 1)} sheen={(t - 0.55) / 0.9}>
						<div style={{position: 'absolute', top: 52, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><Pill kind="solid" size={37}>2027 STARTER PORTFOLIO</Pill></div>
						<div style={{position: 'absolute', top: 178, left: 0, right: 0}}>
							<T size={102} weight={900}>If I started</T>
							<T size={102} weight={900}>from $0...</T>
						</div>
						<div style={{position: 'absolute', top: 428, left: 0, right: 0, transform: `scale(${pop(0.45, 0.06) * pop(zero + 0.5, 0.16, 0.5)})`}}><T size={238} weight={900} color={C.gHi} glow={1}>${count}</T></div>
					</Glass>
				</At>
			)}
			<At y={1194} o={p(zero + 0.75, 0.4) * (1 - cardOut)}><T size={50} weight={700} color="#E3E7EA" ls={-0.8}>(No full shares needed)</T></At>

			{t > here && (
				<>
					<At y={306} s={chip * (1 - pieMode * 0.25)} o={p(split + 0.25, 0.3) * (1 - pieMode)}><T size={112} weight={900} glow={0.4}><span style={{color: C.gHi, display: 'inline-block', transform: `scale(${pop(hundred, 0.16)})`}}>$100</span> split</T></At>
					{FUNDS.map((f, i) => {
						const on = s(split + 0.12 + i * 0.06, 'snappy');
						const lit = s(split + 0.72 + i * 0.07, 'bouncy');
						const x = mix(SX[i], 540 + (i - 1.5) * 190, pieMode), y = mix(SY[i], 400, pieMode);
						return <At key={f.ticker} x={x} y={y} s={on * mix(1, 0.5, pieMode) * pop(hundred + i * 0.05, 0.04)} o={on}><Slot i={i} amount={f.amount} lit={lit} /></At>;
					})}
					{FUNDS.map((f, i) => {
						const k = fly(i);
						if (k >= 1) return null;
						const l = CUT[i], r = CUT[i + 1];
						const cx = 540 + ((l + r) / 2 / 100 - 0.5) * CW;
						const sep = p(split + 0.1, 0.25) * (i - 1.5) * 16;
						const [x, y] = arc(k, [cx + sep, 700], [SX[i], SY[i]], 120);
						const e = (v: number, top: boolean) => (v === 0 || v === 100 ? v : v + (top ? SKEW : -SKEW));
						return (
							<At key={f.ticker} x={x + 540 - cx} y={y} s={chip} o={1 - k * k} z={5}>
								<div style={{transform: `scale(${1 - 0.35 * k}) rotate(${(i - 1.5) * 9 * k}deg)`, transformOrigin: `${(l + r) / 2}% 50%`, clipPath: `polygon(${e(l, true)}% 0, ${e(r, true)}% 0, ${e(r, false)}% 100%, ${e(l, false)}% 100%)`}}>
									<Glass w={CW} h={CH} r={64} green glow={1} style={{background: 'linear-gradient(135deg,#1FD79A 0%,#10B981 45%,#067A55 100%)'}}>
										<div style={{position: 'absolute', inset: 16, borderRadius: 50, border: '3px solid rgba(255,255,255,.35)'}} />
										<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={190} weight={900}>$100</T></div>
									</Glass>
								</div>
							</At>
						);
					})}
					{[0, 1, 2].map((k) => {
						const q = cut(k);
						const fade = 1 - p(split + k * 0.07 + 0.12, 0.25);
						const x = 540 + (CUT[k + 1] / 100 - 0.5) * CW, d = (SKEW / 100) * CW;
						return q > 0 && fade > 0 ? <svg key={k} width={1080} height={1920} style={{position: 'absolute', inset: 0, zIndex: 6, filter: 'drop-shadow(0 0 12px #34E0A4)'}}><line x1={x + d * 1.6} y1={470} x2={x + d * 1.6 - d * 3.2 * q} y2={470 + 460 * q} stroke="#fff" strokeWidth={9 * fade} strokeLinecap="round" /></svg> : null;
					})}
					<Ring at={split + 0.14} y={700} r={620} />
				</>
			)}

			{/* a slice of one share is enough */}
			{pieMode > 0 && (
				<>
					<At y={836} s={0.6 + 0.4 * pieMode} o={pieMode}>
						<svg width={700} height={600} viewBox="-350 -300 700 600" style={{overflow: 'visible'}}>
							<path d={`M0,0L${pt(a1)}A${R},${R} 0 1 1 ${pt(a0)}Z`} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.35)" strokeWidth={3} strokeLinejoin="round" />
							<g transform={`translate(${Math.cos(mid) * 62 * wedge},${Math.sin(mid) * 62 * wedge})`} style={{filter: `drop-shadow(0 0 ${26 * wedge}px rgba(16,185,129,.9))`}}>
								<path d={`M0,0L${pt(a0)}A${R},${R} 0 0 1 ${pt(a1)}Z`} fill={wedge > 0.05 ? C.g : 'rgba(255,255,255,0.07)'} stroke={wedge > 0.05 ? C.gHi : 'rgba(255,255,255,0.35)'} strokeWidth={3} strokeLinejoin="round" />
							</g>
						</svg>
					</At>
					<At y={908} s={pop(full, 0.14)} o={pieMode}><T size={58} weight={900} color={wedge > 0.3 ? C.muted : C.ink}>1 full share</T></At>
					<At y={1196} s={s(any + 0.06, 'bouncy')} o={pieMode}><Pill kind="solid" size={48}>Just buy a slice</Pill></At>
				</>
			)}
			<Ring at={0.02} y={740} r={760} w={14} />
			<Ring at={zero + 0.5} y={880} r={560} />
			<S at={0} n="impact" v={0.4} />
			<S at={zero} n="tick" v={0.3} /><S at={zero + 0.18} n="tick" v={0.3} /><S at={zero + 0.34} n="tick" v={0.3} />
			<S at={zero + 0.5} n="coin" v={0.35} />
			<S at={here} n="whoosh-soft" v={0.35} />
			<S at={split} n="card" v={0.55} />
			<S at={split + 0.75} n="pop" v={0.3} />
			<S at={any} n="pop" v={0.4} />
			<S at={back + 0.1} n="whoosh" v={0.35} />
		</>
	);
};
