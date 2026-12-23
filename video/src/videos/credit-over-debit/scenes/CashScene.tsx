import {Check, Coins} from '@phosphor-icons/react';
import React from 'react';
import {Bill, Coin} from '../../../story/components/Money';
import {formatUSD} from '../../../story/components/NumberCounter';
import {E, kf, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {EXPENSES, FACTS} from '../facts';
import {At, BankCard, Bg, Burst, Chapter, ExampleTag, P, Pill, S, T, useT} from '../kit';

export const CashScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const t0 = cue('L6');
	const tAmt = cue('L6', '$1,500', -0.1);
	const tBills = cue('L6', 'bills');
	const tRate = cue('L6', '2%', -0.12);
	const tHands = cue('L6', 'card');
	const tWin = cue('L6', '$360', -0.05);
	const tSame = cue('L7');
	const tFree = cue('L7', 'free');
	const r = s(t0 - 2, 'heavy');
	const goL = prog(frame, tRate - 6, 11, E.in);
	const total = prog(frame, tAmt, 26, E.out);
	const eqOut = prog(frame, tSame - 5, 9, E.in);
	const win = s(tWin, 'bouncy');
	const k = shake(frame, tWin, 16, 14);
	const eq = [formatUSD(FACTS.monthly.value), '×', '12', '×', `${FACTS.ratePct.value}%`];
	const eqAt = [tRate + 8, tHands - 8, tHands - 5, tHands + 2, tHands + 5];
	return (
		<>
			<Bg strength={frame > tWin ? 1.8 : 1} />
			<Chapter n={2} lines={['FREE', 'CASH BACK']} icon={Coins} end={t0} />
			{/* receipt */}
			<At x={540 - goL * 1300} y={880 + (1 - r) * 700} r={-2 + wobble(frame, 3, 1, 1.5)} o={r}>
				<div style={{width: 700, background: '#F7F8F6', padding: '46px 52px 60px', color: '#121416', clipPath: 'polygon(0 0,100% 0,100% 97%,95% 100%,90% 97%,85% 100%,80% 97%,75% 100%,70% 97%,65% 100%,60% 97%,55% 100%,50% 97%,45% 100%,40% 97%,35% 100%,30% 97%,25% 100%,20% 97%,15% 100%,10% 97%,5% 100%,0 97%)'}}>
					<T size={46} color="#121416" ls={3}>MONTHLY SPENDING</T>
					<div style={{borderTop: '5px dashed #C4C8C6', margin: '30px 0 18px'}} />
					{EXPENSES.map(([n, v], i) => {
						const p = prog(frame, i < 2 ? t0 + 6 + i * 7 : tAmt + (i - 2) * 8, 8);
						return <div key={n} style={{display: 'flex', justifyContent: 'space-between', opacity: p, transform: `translateX(${(1 - p) * -40}px)`, padding: '15px 0'}}><T size={46} weight={700} color="#33383B" ls={-1}>{n}</T><T size={46} weight={800} color="#121416">{formatUSD(v)}</T></div>;
					})}
					<div style={{borderTop: '5px dashed #C4C8C6', margin: '20px 0 30px'}} />
					<T size={134} color="#121416">{formatUSD(FACTS.monthly.value * total)}<span style={{fontSize: 60, color: '#6B7274'}}>/mo</span></T>
					<div style={{height: 26, borderRadius: 13, background: '#DDE1DE', marginTop: 28, overflow: 'hidden'}}><div style={{height: '100%', width: `${total * 100}%`, background: '#121416'}} /></div>
				</div>
			</At>
			<At x={690 - goL * 1300} y={492} s={s(tBills)} r={5}><Pill size={36} solid color="#fff">BILLS + GROCERIES</Pill></At>
			{/* card + equation */}
			<div style={{position: 'absolute', inset: 0, zIndex: 3, transform: `translate(${k.x}px,${k.y}px)`}}>
				<At y={kf(frame, [tRate - 4, tRate + 10], [1500, 590], E.back)} r={-5 + wobble(frame, 1, 1.3, 3)} o={frame < tRate - 4 ? 0 : 1 - eqOut} s={1 - eqOut * 0.4}>
					<div style={{position: 'relative'}}>
						<BankCard kind="credit" w={540} rotY={wobble(frame, 8, 1.4, 18)} shine={prog(frame, tRate + 12, 22)} />
						<div style={{position: 'absolute', right: -70, top: -70, transform: `scale(${s(tRate + 5)}) rotate(10deg)`, width: 210, height: 210, borderRadius: 105, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 18px 40px rgba(0,0,0,.5)'}}><T size={104} color={P.accentDeep}>{FACTS.ratePct.value}%</T></div>
					</div>
				</At>
				<div style={{position: 'absolute', top: 880, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 20, transform: `scale(${1 - eqOut * 0.4})`, opacity: 1 - eqOut}}>
					{eq.map((x, i) => <div key={i} style={{transform: `scale(${s(eqAt[i])})`}}>{x === '×' ? <T size={84} color={P.muted}>×</T> : <div style={{background: P.paper, border: `4px solid ${P.line}`, borderRadius: 26, padding: '14px 26px'}}><T size={78}>{x}</T></div>}</div>)}
				</div>
				<At y={mix(1130, 640, eqOut)} s={win * (1 + 0.02 * Math.sin(frame / 5))}><T size={210} color={P.accent} style={{textShadow: '0 0 60px rgba(23,213,130,.5)'}}>+{formatUSD(FACTS.yearly.value)}<span style={{fontSize: 90}}>/YR</span></T></At>
			</div>
			<Burst at={tWin} y={1130} r={470} n={20} />
			{frame >= tWin && frame < tSame + 6 && Array.from({length: 16}).map((_, i) => {
				const f = frame - tWin - (i % 4);
				if (f < 0) return null;
				const a = -Math.PI / 2 + (i - 7.5) * 0.17;
				const v = 34 + (i % 5) * 5;
				const x = 540 + Math.cos(a) * v * f;
				const y = 1130 + Math.sin(a) * v * f + 1.35 * f * f;
				return i % 3 ? <Coin key={i} size={84} spin={f * 0.35 + i} style={{left: x, top: y}} /> : <Bill key={i} w={170} rot={f * 9 + i * 40} style={{left: x, top: y}} />;
			})}
			{/* same spending → free money */}
			{frame >= tFree - 4 && Array.from({length: 14}).map((_, i) => <Bill key={i} w={200} rot={wobble(frame, i, 2, 30) + i * 25} style={{left: 90 + ((i * 263) % 900), top: ((i * 190) % 900) - 700 + (frame - tFree) * (26 + (i % 4) * 5), opacity: 0.6}} />)}
			<At y={930} s={s(tSame)} z={4}><Pill size={74} color={P.body} icon={Check}>SAME SPENDING</Pill></At>
			<At y={1130} s={s(tFree)} r={-3} z={4}><Pill size={98} solid>FREE MONEY</Pill></At>
			<ExampleTag y={1375} o={frame > tAmt && frame < tSame ? 1 : 0} />
			<S at={t0} n="paper" v={0.6} />
			{[0, 7].map((d) => <S key={d} at={t0 + 6 + d} n="tick" v={0.6} />)}
			<S at={tAmt} n="cash" v={0.5} />
			<S at={tBills} n="pop" />
			<S at={tRate - 5} n="whoosh" />
			<S at={tRate + 5} n="pop" v={0.5} />
			<S at={tHands + 2} n="tick" v={0.6} />
			<S at={tWin} n="register" v={0.75} />
			<S at={tWin + 9} n="coin" v={0.4} /><S at={tWin + 15} n="coin" v={0.35} />
			<S at={tSame} n="pop" />
			<S at={tFree} n="cash" v={0.55} />
		</>
	);
};
