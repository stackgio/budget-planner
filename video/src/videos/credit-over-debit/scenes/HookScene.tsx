import {AirplaneTilt, DeviceMobile, ForkKnife, GasPump, Handbag, ShoppingCart} from '@phosphor-icons/react';
import React from 'react';
import {E, kf, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {At, BankCard, Bg, Burst, P, S, T, Tile, useT} from '../kit';

const ICONS = [ShoppingCart, GasPump, ForkKnife, AirplaneTilt, DeviceMobile, Handbag];

export const HookScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const HIT = 13;
	const fly = prog(frame, 0, HIT, E.in);
	const settle = s(HIT, 'bouncy');
	const out = Math.max(0, frame - HIT);
	const k = shake(frame, HIT, 18, 14);
	const tCard = cue('L1', 'credit');
	const tDebit = cue('L1', 'debit');
	const tAll = cue('L1', 'almost', -0.1);
	const pulse = 1 + 0.035 * Math.max(0, Math.sin((frame - tCard) / 4.2)) * (frame > tCard ? 1 : 0.4);
	const strike = prog(frame, tDebit, 10);
	const cx = frame < HIT ? mix(-120, 390, fly) : mix(390, 540, settle);
	return (
		<>
			<Bg glowY={1000} strength={1.3} />
			<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x}px,${k.y}px)`}}>
				<At y={235}><T size={70}>WHY YOU SHOULD USE A</T></At>
				<At y={365} s={pulse}><T size={132} color={P.accent} style={{textShadow: `0 0 ${46 * pulse}px rgba(23,213,130,.45)`}}>CREDIT CARD</T></At>
				<At y={485}><T size={70}>INSTEAD OF A</T></At>
				<At y={600}>
					<div style={{position: 'relative'}}>
						<T size={122} color={frame > tDebit ? P.muted : P.ink}>DEBIT CARD</T>
						<div style={{position: 'absolute', left: -12, top: '48%', height: 14, borderRadius: 7, width: `calc(${strike * 100}% + ${strike * 24}px)`, background: P.danger}} />
					</div>
				</At>
				{out < 26 && (
					<At x={600 + out * 46 + out * out * 1.2} y={1010 - out * 24 + out * out * 1.3} r={6 + out * 15}><BankCard kind="debit" w={540} rotY={out * 9} /></At>
				)}
				<At x={cx} y={1010 + wobble(frame, 1, 1.4, 12)} r={kf(frame, [0, HIT], [-22, -4])} s={mix(1, 1.04, settle)} z={2}>
					<BankCard kind="credit" w={600} rotY={kf(frame, [0, HIT], [-150, 0], E.out) + wobble(frame, 4, 1.3, 16)} rotX={wobble(frame, 6, 1.1, 8)} shine={prog(frame, HIT + 8, 26, E.inOut)} />
				</At>
				<Burst at={HIT} x={650} y={1010} r={380} n={18} />
				{ICONS.map((I, i) => {
					const p = s(tAll + i * 3);
					const a = (i / 6) * Math.PI * 2 - 0.5 + frame * 0.012;
					return <At key={i} x={540 + Math.cos(a) * 365 * p} y={1010 + Math.sin(a) * 285 * p} s={p} z={3}><Tile icon={I} size={128} /></At>;
				})}
			</div>
			<S at={1} n="whoosh" v={0.7} />
			<S at={HIT} n="knock" v={0.7} />
			<S at={HIT + 1} n="pop" v={0.5} />
			<S at={tDebit} n="card" v={0.5} />
			{[0, 2, 4].map((i) => <S key={i} at={tAll + i * 3} n="pop" v={0.32} />)}
		</>
	);
};
