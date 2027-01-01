import React from 'react';
import {CheckCircle, HandPointing} from '@phosphor-icons/react';
import {E, kf} from '../../../story/lib/motion';
import {At, Bento, C, Glass, Ring, S, T, useT} from '../kit';

/** Everything on the board at once. Also rendered (blurred) behind the CTA, so its end state is static. */
export const PayoffScene: React.FC = () => {
	const {t, c, s, p, pop} = useT();
	const pill = c('L13', 'fractional');
	const btn = c('L13', 'brokerages,') - 0.15;
	const tap = c('L13', 'put');
	const words = [c('L13', 'exact'), c('L13', 'exact', 0.25), c('L13', 'dollar'), c('L13', 'amounts')];
	const strike = c('L13', 'full');
	const press = pop(tap, -0.09, 0.3);
	const done = p(tap + 0.16, 0.2);
	const hand = s(btn + 0.25, 'smooth');
	const gone = p(tap + 0.6, 0.3, E.in);
	// extras clear before the cut; the grid alone carries into the CTA
	const bye = 1 - p(c('L14', 'Save', -0.4), 0.24, E.in);
	return (
		<>
			<Bento k={(i) => s(0.08 + i * 0.07, 'snappy')} amt={(i) => pop(words[i], 0.2, 0.45)} ring={p(0.55, 1.1, E.inOut)} />
			<At y={322} s={s(pill, 'bouncy') * pop(c('L13', 'exact'), 0.06)} o={bye}>
				<div style={{background: '#fff', borderRadius: 44, padding: '26px 46px', boxShadow: '0 20px 60px rgba(0,0,0,.5), 0 0 60px rgba(16,185,129,.45)'}}>
					<T size={58} weight={900} color="#0B0D0F">FRACTIONAL SHARES</T>
					<T size={47} weight={800} color="#0A7D57" style={{marginTop: 8}}>= Exact $ Amounts</T>
				</div>
			</At>
			<At x={346} y={1194} s={s(btn, 'bouncy') * press} o={bye}>
				<div style={{width: 340, height: 132, borderRadius: 42, background: 'linear-gradient(145deg,#1FD79A,#10B981 60%,#0A9468)', boxShadow: `0 0 ${46 + 50 * done * Math.max(0, 1 - (t - tap) / 1.2)}px rgba(16,185,129,.7)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12}}>
					{done > 0 && <div style={{width: 50 * done, overflow: 'hidden', display: 'flex'}}><CheckCircle size={50} weight="fill" color={C.dark} style={{flexShrink: 0}} /></div>}
					<T size={53} weight={900} color={C.dark}>Buy $40</T>
				</div>
			</At>
			<At x={734} y={1194} s={s(btn + 0.12, 'bouncy')} o={bye * (1 - 0.35 * p(strike, 0.3))}>
				<Glass w={340} h={132} r={42}>
					<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4}}>
						<T size={54} weight={900} color={C.body}>$500+</T><T size={33} weight={700} color={C.muted} ls={-0.3}>Full Share</T>
					</div>
				</Glass>
			</At>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<line x1={590} y1={1236} x2={kf(t, [tap + 0.5, tap + 0.78], [590, 878])} y2={kf(t, [tap + 0.5, tap + 0.78], [1236, 1152])} stroke="#fff" strokeWidth={11 * pop(strike, 0.6)} strokeLinecap="round" opacity={t > tap + 0.5 ? bye : 0} />
			</svg>
			<At x={470 + (1 - hand) * 260} y={1278 + (1 - hand) * 120} s={pop(tap, -0.16, 0.3)} o={hand * (1 - gone)} z={10}><HandPointing size={112} weight="fill" color="#fff" style={{filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.7))'}} /></At>
			<Ring at={tap + 0.02} x={440} y={1224} r={230} dur={0.5} />
			{[0, 0.07, 0.14, 0.21].map((d) => <S key={d} at={0.1 + d} n="card" v={0.28} />)}
			<S at={pill} n="pop" v={0.4} /><S at={tap} n="click" v={0.6} /><S at={tap + 0.18} n="cash" v={0.3} /><S at={strike} n="stamp" v={0.3} />
		</>
	);
};
