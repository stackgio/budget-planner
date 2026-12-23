import {CalendarCheck, CheckCircle, Receipt, Wallet} from '@phosphor-icons/react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, kf, prog, shake, wobble} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, BankCard, Bg, Burst, P, S, T, useT} from '../kit';

export const RuleScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tCredit = cue('L19', 'credit', -0.1);
	const tLike = cue('L19', 'exactly', -0.05);
	const tDebit = cue('L19', 'debit', -0.1);
	const tOnly = cue('L20', undefined, -0.05);
	const rows = [
		{t: tOnly, done: cue('L20', 'have'), I: Wallet, a: 'ONLY SPEND', b: 'money you have'},
		{t: cue('L20', 'pay', -0.05), done: cue('L20', 'balance'), I: Receipt, a: 'PAY IN FULL', b: 'statement balance'},
		{t: cue('L20', 'every', -0.05), done: cue('L20', 'month,'), I: CalendarCheck, a: 'EVERY MONTH', b: 'no exceptions'},
	];
	const tScale = cue('L20', 'because', -0.05);
	const t2 = cue('L20', '2%', -0.05);
	const t25 = cue('L20', '25%', -0.05);
	const tLose = cue('L20', 'losing', -0.05);
	const tEnd = cue('L21', undefined, -0.05);
	const tNot = cue('L21', 'not', -0.05);
	const tBud = cue('L21', 'budget.', -0.08);
	const flash = Math.max(kf(frame, [3, 13], [1, 0], E.out), frame >= tEnd ? kf(frame, [tEnd, tEnd + 7], [0.5, 0], E.out) : 0);
	const k0 = shake(frame, 2, 30, 20);
	const k1 = shake(frame, t25 + 5, 30, 20);
	const k2 = shake(frame, tBud, 16, 14);
	const oA = prog(frame, tOnly - 5, 8, E.in);
	const oB = prog(frame, tScale - 5, 8, E.in);
	const oC = prog(frame, tEnd - 4, 6, E.in);
	const drop = prog(frame, t25 - 2, 8, E.in);
	const tilt = -7 * s(t2 + 4) + (frame >= t25 + 5 ? 25 * s(t25 + 5, 'bouncy') : 0) + (frame > t25 + 30 ? wobble(frame, 3, 2, 1.2) : 0);
	const rad = (tilt * Math.PI) / 180;
	const ARM = 285;
	const PX = 540;
	const PY = 620;
	const Lx = PX - Math.cos(rad) * ARM;
	const Ly = PY - Math.sin(rad) * ARM;
	const Rx = PX + Math.cos(rad) * ARM;
	const Ry = PY + Math.sin(rad) * ARM;
	const heavy = frame > t25 + 4;
	const pan = (x: number, y: number) => <><path d={`M${x},${y}L${x - 125},${y + 330}M${x},${y}L${x + 125},${y + 330}`} stroke="#8F979F" strokeWidth={6} /><path d={`M${x - 150},${y + 330}H${x + 150}Q${x + 110},${y + 385} ${x},${y + 385}Q${x - 110},${y + 385} ${x - 150},${y + 330}Z`} fill="#C7CDD3" /></>;
	return (
		<>
			<Bg glow={heavy && frame < tEnd ? P.danger : P.accent} strength={heavy && frame < tEnd ? 2 : 1.2} />
			<div style={{position: 'absolute', inset: 0, transform: `translate(${k0.x + k1.x + k2.x}px,${k0.y + k1.y + k2.y}px)`}}>
				{oA < 1 && (
					<div style={{opacity: 1 - oA}}>
						<At y={kf(frame, [tCredit - 7, tCredit + 5], [780, 300])} s={kf(frame, [tCredit - 7, tCredit + 5], [1.3, 1]) + 0.6 * (1 - prog(frame, 3, 9)) + 0.02 * Math.sin(frame / 4)}><T size={150}>THE <span style={{color: P.accent}}>RULE</span></T></At>
						<At x={540} y={620 + wobble(frame, 1, 1.4, 8)} s={s(tCredit)} r={-4}><BankCard kind="credit" w={520} shine={prog(frame, tCredit + 8, 22)} /></At>
						<At y={858} s={s(tLike)}><T size={190} color={P.ink}>=</T></At>
						<At x={540} y={1110 + wobble(frame, 2, 1.4, 8)} s={s(tDebit)} r={4}><BankCard kind="debit" w={520} /></At>
					</div>
				)}
				{frame >= tOnly - 3 && oB < 1 && (
					<div style={{opacity: 1 - oB, transform: `translateX(${-oB * 300}px)`}}>
						<At y={300} o={prog(frame, tOnly, 8)}><T size={110}>THE <span style={{color: P.accent}}>RULE</span></T></At>
						{rows.map(({t, done, I, a, b}, i) => {
							const d = s(done);
							return (
								<At key={a} x={540 + (1 - s(t, 'snappy')) * 900} y={545 + i * 285}>
									<div style={{width: 840, height: 240, borderRadius: 48, background: P.paper, border: `5px solid ${frame >= done ? P.accent : P.line}`, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', boxSizing: 'border-box'}}>
										<I size={120} weight="duotone" color={P.ink} style={{flexShrink: 0}} />
										<div style={{flex: 1}}><T size={60} style={{textAlign: 'left'}}>{a}</T><T size={38} weight={700} color={P.body} ls={0} style={{textAlign: 'left', marginTop: 10}}>{b}</T></div>
										<div style={{transform: `scale(${d})`}}><CheckCircle size={116} weight="fill" color={P.accent} /></div>
									</div>
								</At>
							);
						})}
					</div>
				)}
				{frame >= tScale - 3 && oC < 1 && (
					<div style={{opacity: Math.min(prog(frame, tScale - 3, 6), 1 - oC)}}>
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
							<path d={`M${PX},${PY}V1240`} stroke="#8F979F" strokeWidth={22} strokeLinecap="round" />
							<path d={`M${PX - 170},1262H${PX + 170}`} stroke="#8F979F" strokeWidth={34} strokeLinecap="round" />
							<path d={`M${Lx},${Ly}L${Rx},${Ry}`} stroke="#C7CDD3" strokeWidth={24} strokeLinecap="round" />
							<circle cx={PX} cy={PY} r={30} fill="#fff" />
							{pan(Lx, Ly)}{pan(Rx, Ry)}
						</svg>
						<At x={Lx} y={Ly + 330 - 68} s={s(t2)}><div style={{width: 232, padding: '18px 0', borderRadius: 60, background: P.accent}}><T size={66} color="#06150D">{FACTS.ratePct.value}%</T><T size={27} color="#06150D" weight={800} ls={0}>Cash Back</T></div></At>
						{frame >= t25 - 2 && (
							<At x={Rx} y={(drop < 1 ? -200 + drop * (Ry + 330 + 200) : Ry + 330) - 158}>
								<div style={{width: 340, height: 310, background: 'linear-gradient(180deg,#F57766,#C23B2B)', clipPath: 'polygon(16% 14%,36% 14%,36% 0,64% 0,64% 14%,84% 14%,100% 100%,0 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 50, boxSizing: 'border-box'}}><T size={108}>{FACTS.interestPct.value}%</T><T size={46} weight={900} ls={0}>Interest</T></div>
							</At>
						)}
						<At y={335} s={s(tLose, 'heavy')} r={-2}><T size={118} color={P.danger}>LOSING GAME</T></At>
						<At y={335} o={prog(frame, tScale, 8) * (frame < tLose - 2 ? 1 : 0)}><T size={74}>IS IT WORTH IT?</T></At>
					</div>
				)}
				{frame >= tEnd - 2 && (
					<>
						<At y={500} s={1.6 - 0.6 * s(tEnd, 'heavy')} o={s(tEnd, 'heavy') * 2}><T size={100}>YOUR</T></At>
						<At y={630} s={1.6 - 0.6 * s(tEnd + 3, 'heavy')} o={s(tEnd + 3, 'heavy') * 2}><T size={126}>CREDIT LIMIT</T></At>
						<At y={850} s={s(tNot)} r={(1 - s(tNot)) * -90}><div style={{width: 230, height: 230, borderRadius: 115, background: P.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={210} color="#06150D" ls={0} style={{lineHeight: 0.9}}>≠</T></div></At>
						<At y={1075} s={1.6 - 0.6 * s(tBud - 5, 'heavy')} o={s(tBud - 5, 'heavy') * 2}><T size={100}>YOUR</T></At>
						<At y={1210} s={1.6 - 0.6 * s(tBud, 'heavy')} o={s(tBud, 'heavy') * 2}><T size={186}>BUDGET</T></At>
					</>
				)}
			</div>
			<Burst at={tBud + 1} y={1210} r={470} n={20} />
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
			<S at={0} n="impact" v={0.75} />
			<S at={tCredit} n="card" v={0.6} /><S at={tLike} n="pop" /><S at={tDebit} n="card" v={0.6} />
			{rows.map((r) => <React.Fragment key={r.a}><S at={r.t} n="whoosh-soft" v={0.45} /><S at={r.done} n="pop" v={0.45} /></React.Fragment>)}
			<S at={tScale - 3} n="whoosh" /><S at={t2} n="coin" v={0.4} />
			<S at={t25 + 5} n="impact" v={0.8} /><S at={tLose} n="alert" v={0.4} />
			<S at={tEnd} n="thud" v={0.6} /><S at={tNot} n="pop" v={0.5} /><S at={tBud} n="impact" v={0.55} />
		</>
	);
};
