import React from 'react';
import {E, kf, mix, prog, shake} from '../../../story/lib/motion';
import {FACTS, usd} from '../facts';
import {At, Bg, lerpBox, NOTIF, P, Pill, Proof, S, T, useT} from '../kit';

const FULL = {x: 0, y: 165, w: 1181, h: 670};
const Z1 = {x: 212, y: 180, w: 915, h: 519.1};
const Z2 = {x: 212, y: 315.9, w: 915, h: 519.1};

export const HookScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const HIT = 6;
	const zoom = kf(frame, [0, HIT], [0.8, 1.06], E.in) - 0.06 * s(HIT, 'bouncy');
	const k = shake(frame, HIT, 16, 14);
	const tCard = cue('L1', 'paid', -0.1);
	const tOut = cue('L2') - 3;
	const out = prog(frame, tOut, 12, E.inOut);
	const card = s(tCard, 'bouncy');
	const t16 = cue('L3', '$16.66');
	const t3 = cue('L3', '$3.10');
	const tTot = cue('L4', '$19.76');
	const z1 = prog(frame, cue('L3', 'VXUS') - 4, 16, E.inOut);
	const z2 = prog(frame, cue('L3', 'and', -0.05), 18, E.inOut);
	const zo = prog(frame, cue('L4') - 6, 16, E.inOut);
	const crop = lerpBox(lerpBox(lerpBox(FULL, Z1, z1), Z2, z2), FULL, zo);
	const row1 = s(t16, 'snappy');
	const row2 = s(t3, 'snappy');
	const tot = s(tTot - 3, 'heavy');
	const count = FACTS.divTotal.value * prog(frame, tTot, 24, E.out);
	const sold = s(cue('L4', 'sell'), 'snappy');
	const head = s(tOut + 6, 'snappy');
	const line = (y: number, size: number, text: string, c = P.ink) => <At y={y}><T size={size} color={c}>{text}</T></At>;
	return (
		<>
			<Bg glowY={700} strength={1.3} />
			{out < 1 && (
				<div style={{position: 'absolute', inset: 0, transformOrigin: '540px 560px', transform: `translate(${k.x}px,${k.y - out * 260}px) scale(${zoom * (1 - out * 0.35)})`, opacity: 1 - out}}>
					{line(342, 122, 'MY ROTH IRA')}
					{line(478, 172, 'PAYS ME', P.accent)}
					{line(602, 100, 'FOR DOING')}
					{line(728, 164, 'NOTHING')}
					<At y={862}>
						<div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '16px 34px', borderRadius: 50, background: P.paper, border: `3px solid ${P.line}`}}>
							<T size={42} color={P.danger} ls={0}>VXUS {usd(FACTS.vxusReturn.value)}</T>
							<div style={{width: 4, height: 40, background: P.line}} />
							<T size={42} color={P.accent} ls={0}>+{usd(FACTS.divTotal.value)} PAID</T>
						</div>
					</At>
				</div>
			)}
			<At y={330} s={0.8 + 0.2 * head} o={head}><T size={76}>2 ETFs JUST <span style={{color: P.accent}}>PAID ME</span></T></At>
			<At y={mix(mix(1500, 1148, card), 668, out)} s={mix(0.82, 1, out)} o={card * 2}>
				<Proof {...NOTIF} crop={crop} w={900} rings={[
					{box: {x: 350, y: 270, w: 178, h: 60}, p: prog(frame, t16, 11)},
					{box: {x: 350, y: 610, w: 151, h: 60}, p: prog(frame, t3, 11)},
				]} />
			</At>
			{([['VXUS', FACTS.divVxus.value, row1, 1005], ['VYM', FACTS.divVym.value, row2, 1090]] as const).map(([n, v, p, y]) => (
				<At key={n} y={y + (1 - p) * 40} o={p}>
					<div style={{width: 700, display: 'flex', justifyContent: 'space-between'}}><T size={62} color={P.muted}>{n}</T><T size={62}>+{usd(v)}</T></div>
				</At>
			))}
			<At y={1142} o={tot}><div style={{height: 5, width: 700 * Math.min(1, tot), background: P.line, borderRadius: 3}} /></At>
			<At y={1255} s={0.6 + 0.4 * tot} o={tot}><T size={186} color={P.accent} style={{textShadow: '0 0 50px rgba(34,197,94,.4)'}}>+{usd(count)}</T></At>
			<At y={912} s={1.5 - 0.5 * Math.min(1, sold)} o={sold * 2} z={9}><Pill size={48} solid>0 SHARES SOLD</Pill></At>
			<S at={0} n="whoosh" v={0.55} /><S at={HIT} n="impact" v={0.5} /><S at={tCard} n="pop" v={0.5} />
			<S at={tOut} n="whoosh-soft" /><S at={t16 + 2} n="coin" v={0.32} /><S at={t3 + 2} n="coin" v={0.32} />
			{[0, 4, 8, 12, 16].map((i) => <S key={i} at={tTot + i} n="tick" v={0.25} />)}
			<S at={tTot + 20} n="register" v={0.4} /><S at={cue('L4', 'sell')} n="stamp" v={0.4} />
		</>
	);
};
