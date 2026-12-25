import {Check} from '@phosphor-icons/react';
import React from 'react';
import {E, mix, prog, wobble} from '../../../story/lib/motion';
import {DIV, FACTS, PER} from '../facts';
import {At, Badge, Burst, DividendPhone, GLOW, P, S, Snow, T, useT} from '../kit';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const ProofScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tDiv = cue('L3', '$15.27');
	const tRyld = cue('L3', 'RYLD.');
	const tCal = cue('L4', 'income', -0.1);
	const tPays = cue('L4', 'pays');
	const tOwn = cue('L5', undefined, -0.2);
	const t107 = cue('L5', '107');
	const t14 = cue('L5', '14');
	const tEach = cue('L5', 'each');
	const pulse = (at: number) => 1 + 0.07 * Math.exp(-Math.max(0, frame - at) / 16) * (1 + Math.sin((frame - at) / 2.6));
	const win = (a: number, b: number) => prog(frame, a, 6) * (1 - prog(frame, b, 6));
	const cal = prog(frame, tCal, 12, E.inOut) * (1 - prog(frame, tOwn, 12, E.inOut));
	// camera on the real screen: top-left amount → full screen → bottom-left metrics
	const z1 = prog(frame, tDiv - 4, 14, E.inOut) * (1 - prog(frame, tRyld - 14, 16, E.inOut));
	const z2 = prog(frame, tOwn + 2, 16, E.inOut);
	const bottom = frame > tCal;
	const amt = s(tDiv) * (1 - prog(frame, tRyld - 5, 6));
	const pill = s(tRyld, 'bouncy') * (1 - prog(frame, tOwn, 7));
	const f1 = s(t107, 'snappy'), f2 = s(t14, 'snappy'), f3 = s(tEach);
	return (
		<>
			<Snow glowY={900} strength={1.2} />
			<At y={mix(915, 990, cal) + 22 * z2 + wobble(frame, 2, 1, 6)} s={mix(1, 0.88, cal)} o={1 - 0.86 * cal}>
				<DividendPhone k={1 + (bottom ? 0.85 * z2 : 0.55 * z1)} fx={0} fy={bottom ? 1 : 0} glow={1 + 0.4 * Math.sin(frame / 9)} boxes={[
					{r: {x: 52, y: 118, w: 280, h: 102}, o: win(tDiv, tRyld - 8), pulse: pulse(tDiv)},
					{r: {x: 48, y: 1408, w: 240, h: 88}, o: win(t107, t14 - 4), pulse: pulse(t107)},
					{r: {x: 48, y: 1600, w: 222, h: 88}, o: win(t14, tEach + 2), pulse: pulse(t14)},
					{r: {x: 48, y: 1792, w: 196, h: 88}, o: win(tEach + 4, 1e6), pulse: pulse(tEach + 4)},
				]} />
			</At>
			<At y={320} s={amt}><T size={168} color={P.accent} style={{textShadow: GLOW}}>+{DIV}</T></At>
			<Burst at={tDiv + 1} y={320} r={330} n={18} />
			<At y={320} s={pill}><Badge size={42}><span style={{color: P.accent}}>RYLD</span> • MONTHLY INCOME ETF</Badge></At>

			{cal > 0.01 && (
				<div style={{position: 'absolute', left: 145, top: 470, width: 790, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, opacity: cal, transform: `translateY(${(1 - cal) * 60}px)`}}>
					{MONTHS.map((m, i) => {
						const at = tPays + i * 3.4;
						const on = s(at, 'bouncy');
						return (
							<div key={m} style={{height: 188, borderRadius: 30, border: `4px solid ${on > 0.1 ? P.accent : P.line}`, background: on > 0.1 ? '#0C2A0E' : P.paper, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${(0.6 + 0.4 * s(tCal + i * 1.2, 'snappy')) * (1 + 0.1 * Math.max(0, on - 1))})`, boxShadow: on > 0.1 ? '0 0 30px rgba(0,200,5,.28)' : undefined}}>
								<T size={50} color={on > 0.1 ? '#fff' : P.muted}>{m}</T>
								<div style={{height: 60, transform: `scale(${on})`}}><div style={{width: 60, height: 60, borderRadius: 30, background: P.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Check size={38} weight="bold" color="#041205" /></div></div>
							</div>
						);
					})}
				</div>
			)}

			{f1 > 0.01 && (
				<At y={312} z={6}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
						<div style={{display: 'flex', gap: 18, transform: `translateX(${(1 - Math.min(1, f2)) * 240}px)`}}>
							<div style={{transform: `scale(${f1})`}}><T size={62}>{FACTS.sharesBefore.value} shares</T></div>
							<div style={{transform: `scale(${f2})`}}><T size={62}><span style={{color: P.muted}}>×</span> {PER}/share</T></div>
						</div>
						<div style={{transform: `scale(${f3})`}}><T size={92} color={P.accent} style={{textShadow: GLOW}}>= {DIV}</T></div>
					</div>
				</At>
			)}
			<S at={2} n="whoosh" v={0.45} /><S at={tDiv} n="pop" v={0.35} /><S at={tRyld} n="pop" v={0.4} />
			<S at={tCal} n="whoosh-soft" v={0.4} />{[0, 3, 6, 9].map((i) => <S key={i} at={tPays + i * 3.4} n="coin" v={0.22} />)}
			<S at={tOwn} n="whoosh-soft" v={0.4} /><S at={t107} n="tick" v={0.4} /><S at={t14} n="tick" v={0.4} /><S at={tEach} n="cash" v={0.35} />
		</>
	);
};
