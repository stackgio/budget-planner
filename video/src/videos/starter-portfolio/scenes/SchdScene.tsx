import React from 'react';
import {Bank, Buildings, Factory} from '@phosphor-icons/react';
import {E, mix} from '../../../story/lib/motion';
import {At, C, FundCard, Glass, HeroAmount, Pill, Ring, S, T, useT} from '../kit';

const LX = 540, LY = 985, LR = 176;
const Coin: React.FC<{size: number}> = ({size}) => (
	<div style={{width: size, height: size, borderRadius: size, background: 'linear-gradient(145deg,#3DEBAF,#10B981 55%,#067A55)', border: '2px solid rgba(255,255,255,.45)', boxShadow: '0 0 26px rgba(16,185,129,.7)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={size * 0.62} weight={900} color={C.dark}>$</T></div>
);

/** $20 → SCHD: steady companies drip dividends into a reinvest loop that spins off more shares. */
export const SchdScene: React.FC = () => {
	const {t, c, s, p, pop} = useT();
	const amt = c('L6', '$20');
	const tick = c('L6', 'SCHD.');
	const est = c('L7', 'This') - 0.35;
	const div = c('L7', 'regular') - 0.05;
	const auto = c('L7', 'automatically');
	const re = c('L7', 'reinvest');
	const more = c('L7', 'buy');
	const out = p(div + 0.15, 0.35, E.in);
	const loop = s(div + 0.2, 'bouncy');
	const spin = 50 * Math.max(0, t - div) + 420 * p(auto, 2.6, E.inOut);
	const C0 = 2 * Math.PI * LR;
	const drops = Array.from({length: 11}, (_, k) => div + 0.3 + k * 0.28);
	return (
		<>
			<FundCard i={1} amountAt={tick - 0.04} tickFrom={c('L6', 'SCHD.')} tickTo={c('L6', 'SCHD.', 0, 'end')} meter="ring" />
			<HeroAmount at={amt} to={tick} amount={20} />
			{[Bank, Buildings, Factory].map((I, i) => {
				const k = s(est + i * 0.12, 'bouncy');
				return (
					<At key={i} x={292 + i * 248} y={930 - out * 130} s={k * (1 - 0.5 * out) * pop(c('L7', 'established') + i * 0.1, 0.1)} o={k * (1 - out)}>
						<Glass w={200} h={200} r={52} glow={0.35}><div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><I size={116} weight="duotone" color={C.gHi} /></div></Glass>
					</At>
				);
			})}
			<At y={1110} s={s(c('L7', 'established') - 0.1)} o={1 - out}><T size={50}>Established companies</T></At>

			{loop > 0.01 && (
				<>
					{drops.map((d, k) => {
						const q = p(d, 0.62, E.in);
						if (q <= 0 || q >= 1) return null;
						return <At key={k} x={540 + [-150, 0, 150, -75, 75][k % 5] * (1 - q)} y={mix(600, LY - LR + 8, q)} s={Math.min(1, q * 5)} o={q > 0.9 ? (1 - q) * 10 : 1}><Coin size={62} /></At>;
					})}
					<At x={LX} y={LY} s={loop * pop(re, 0.1)}>
						<div style={{position: 'relative', width: 460, height: 460}}>
							<svg width={460} height={460} viewBox="-230 -230 460 460" style={{position: 'absolute', transform: `rotate(${spin}deg)`, filter: 'drop-shadow(0 0 18px rgba(16,185,129,.75))'}}>
								<circle r={LR} fill="rgba(11,13,15,.75)" stroke="rgba(255,255,255,.1)" strokeWidth={26} />
								{[0, 180].map((a) => (
									<g key={a} transform={`rotate(${a})`}>
										<circle r={LR} fill="none" stroke={C.g} strokeWidth={26} strokeLinecap="round" strokeDasharray={`${C0 * 0.37} ${C0}`} />
										<path d="M-34,-6L34,-6L0,40Z" transform={`rotate(138) translate(${LR},0)`} fill={C.gHi} stroke={C.gHi} strokeWidth={8} strokeLinejoin="round" />
									</g>
								))}
							</svg>
							<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
								<T size={82} weight={900} color={t > auto ? C.ink : C.gHi}>{t > auto ? 'DRIP' : '$'}</T>
								<div style={{opacity: p(auto, 0.25)}}><T size={31} weight={700} color={C.gHi} ls={-0.3}>Auto-Reinvest</T></div>
							</div>
						</div>
					</At>
					{Array.from({length: 8}).map((_, i) => {
						const k = s(more + i * 0.09, 'bouncy');
						const a = ((i % 4) - 1.5) * 0.42 + (i > 3 ? Math.PI : 0) + Math.sin(t * 1.4 + i) * 0.03;
						const rx = mix(LR, 308, k);
						return <At key={i} x={LX + Math.cos(a) * rx} y={LY + Math.sin(a) * rx * 0.98} s={k}><div style={{width: 74, height: 74, borderRadius: 22, background: 'linear-gradient(150deg,#1A3A30,#0E2019)', border: `2px solid ${C.gHi}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 22px rgba(16,185,129,.45)'}}><T size={58} weight={800} color={C.gHi}>+</T></div></At>;
					})}
					<At y={1290} s={s(div + 0.35)} o={1 - p(more - 0.1, 0.15)}><T size={52}>Regular <span style={{color: C.gHi}}>dividends</span></T></At>
					<At y={1290} s={s(more, 'bouncy') * pop(c('L7', 'more'), 0.1)}><Pill kind="solid" size={50}>+ More Shares</Pill></At>
				</>
			)}
			<Ring at={c('L6', 'SCHD.')} y={426} r={620} />
			<S at={0} n="whoosh" v={0.4} /><S at={amt} n="pop" v={0.4} /><S at={c('L6', 'SCHD.')} n="thud" v={0.3} />
			<S at={est} n="pop" v={0.3} /><S at={div + 0.9} n="coin" v={0.3} /><S at={auto} n="whoosh-soft" v={0.35} /><S at={more} n="coin" v={0.35} />
		</>
	);
};
