import {Bank, HourglassMedium, Lock, ShieldCheck, Vault, Warning} from '@phosphor-icons/react';
import React from 'react';
import {formatUSD} from '../../../story/components/NumberCounter';
import {E, kf, prog, shake, wobble} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, BankCard, Bg, Burst, Chapter, ExampleTag, P, Pill, S, Stamp, T, useT} from '../kit';

const V = FACTS.fraud.value;
const LX = 318;
const RX = 762;

const Panel: React.FC<{x: number; o: number; color: string; lit: number}> = ({x, o, color, lit}) => (
	<At x={x} y={860 + (1 - o) * 80} o={o}><div style={{width: 424, height: 1010, borderRadius: 44, background: `linear-gradient(180deg, ${P.paper}, #121518)`, border: `5px solid ${lit ? color : P.line}`, boxShadow: lit ? `0 0 70px ${color}33` : undefined}} /></At>
);

export const FraudScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const t0 = cue('L3');
	const tCharge = cue('L3', '$800', -0.08);
	const tSplit = cue('L3', 'and', -0.1);
	const tGone = cue('L3', 'gone', -0.05);
	const tWait = cue('L3', 'wait', -0.1);
	const tCredit = cue('L4', 'On', -0.05);
	const tBank = cue('L4', "bank's");
	const tNot = cue('L4', 'not');
	const phone = s(t0 - 2, 'heavy');
	const ph = phone * (1 - prog(frame, tSplit - 5, 9, E.in));
	const alert = s(tCharge, 'bouncy');
	const k = shake(frame, tCharge, 16, 14);
	const drain = prog(frame, cue('L3', 'actual'), tGone - cue('L3', 'actual') + 5, E.inOut);
	const L = s(tSplit);
	const R = s(tSplit + 4);
	const lit = frame >= tCredit;
	const shield = s(tBank, 'heavy');
	const dimL = frame > tCredit ? 0.55 : 1;
	const flash = 0.5 + 0.5 * Math.sin(frame / 3);
	return (
		<>
			<Bg glow={frame > tCharge && !lit ? P.danger : P.accent} />
			<Chapter n={1} lines={['FRAUD', 'PROTECTION']} icon={ShieldCheck} end={t0} />
			{/* lock screen */}
			<At x={540 + k.x} y={870 + (1 - ph) * 500 + k.y} o={ph * 1.5} r={wobble(frame, 2, 1.2, 1.4)}>
				<div style={{width: 640, height: 980, borderRadius: 84, background: 'linear-gradient(170deg,#23282D,#101316)', border: '14px solid #30363C', position: 'relative', boxShadow: '0 40px 90px rgba(0,0,0,.6)'}}>
					<div style={{position: 'absolute', left: 230, top: 24, width: 160, height: 40, borderRadius: 20, background: '#07090A'}} />
					<div style={{position: 'absolute', top: 130, width: '100%'}}><T size={34} color={P.body} weight={700} ls={0}>Good morning</T><T size={170} style={{marginTop: 14}}>7:02</T></div>
				</div>
			</At>
			<At x={540 + k.x * 1.4} y={930 - (1 - alert) * 200} s={(0.6 + 0.4 * alert) * (1 - prog(frame, tSplit - 5, 9, E.in))} o={alert} z={5}>
				<div style={{width: 800, borderRadius: 48, padding: '40px 44px', background: '#2A1614', border: `6px solid ${P.danger}`, boxShadow: `0 0 ${50 + 50 * flash}px rgba(240,96,78,.45)`, display: 'flex', alignItems: 'center', gap: 34}}>
					<Warning size={140} weight="fill" color={P.danger} />
					<div><T size={38} color={P.body} weight={800} ls={0} style={{textAlign: 'left'}}>Unknown charge · Debit</T><T size={124} color={P.danger} style={{textAlign: 'left', marginTop: 8}}>-{formatUSD(V)}.00</T></div>
				</div>
			</At>
			{/* split screen */}
			<div style={{opacity: dimL}}>
				<Panel x={LX} o={L} color={P.danger} lit={frame > tSplit ? 1 : 0} />
				<At x={LX} y={440} o={L}><T size={56}>DEBIT</T></At>
				<At x={LX} y={605} s={L} r={-3}><BankCard kind="debit" w={330} /></At>
				<At x={LX} y={785} o={L}><T size={34} color={P.body} weight={800} ls={1}>RENT MONEY</T></At>
				<At x={LX} y={865} o={L} s={frame > tGone ? 1 + 0.12 * (1 - prog(frame, tGone, 10)) : 1}><T size={108} color={drain > 0.05 ? P.danger : P.ink}>{formatUSD(V * (1 - drain))}</T></At>
				<At x={LX} y={965} o={L}><div style={{width: 330, height: 40, borderRadius: 20, background: '#0B0D0F', border: `3px solid ${P.line}`, overflow: 'hidden'}}><div style={{width: `${(1 - drain) * 100}%`, height: '100%', background: P.danger}} /></div></At>
				{frame >= tWait ? (
					<At x={LX} y={1165} s={s(tWait)}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}><div style={{transform: `rotate(${kf(frame % 34, [0, 20, 34], [0, 180, 180])}deg)`}}><HourglassMedium size={130} weight="duotone" color={P.body} /></div><T size={34} weight={800} ls={0} color={P.body}>Waiting on bank…</T></div></At>
				) : (
					<Stamp p={s(tGone, 'heavy')} x={LX} y={1140} size={76} color={P.danger}>GONE</Stamp>
				)}
			</div>
			<div style={{opacity: lit ? 1 : 0.38}}>
				<Panel x={RX} o={R} color={P.accent} lit={lit ? 1 : 0} />
				<At x={RX} y={440} o={R}><T size={56} color={lit ? P.accent : P.ink}>CREDIT</T></At>
				<At x={RX} y={605} s={R * (lit ? 1 + 0.06 * s(tCredit) : 1)} r={3}><BankCard kind="credit" w={330} dim={lit ? 0 : 0.8} shine={prog(frame, tCredit + 4, 22)} /></At>
				{lit && <At x={RX} y={kf(shield, [0, 1], [500, 640])} s={shield * 1.05} z={6}><div style={{filter: 'drop-shadow(0 14px 26px rgba(0,0,0,.6))'}}><ShieldCheck size={210} weight="fill" color="#EFFFF7" /></div></At>}
				<At x={RX} y={838} s={s(tBank + 3)}><Pill size={34} icon={Bank} color={P.body}>{"BANK'S MONEY"}</Pill></At>
				{!lit && <At x={RX} y={1000} o={R}><Lock size={120} weight="duotone" color={P.muted} /></At>}
				<At x={RX} y={1045} s={s(tNot - 4)}><Vault size={230} weight="duotone" color={P.accent} /></At>
				<At x={RX} y={1215} s={s(tNot + 2)}><T size={34} color={P.body} weight={800} ls={1}>YOUR CASH</T></At>
				<At x={RX} y={1290} s={s(tNot + 5)}><T size={82} color={P.accent}>{formatUSD(V)}</T></At>
			</div>
			<Burst at={tBank + 3} x={RX} y={640} r={230} />
			<ExampleTag y={1385} o={frame > tCharge ? 1 : 0} />
			<S at={t0} n="whoosh-soft" />
			<S at={tCharge} n="alert" v={0.6} />
			<S at={tSplit - 3} n="whoosh" />
			<S at={cue('L3', 'actual')} n="drain" v={0.6} />
			<S at={tGone} n="stamp" v={0.55} />
			<S at={tWait} n="tick" v={0.5} /><S at={tWait + 14} n="tick" v={0.5} /><S at={tWait + 28} n="tick" v={0.5} />
			<S at={tBank + 2} n="lock" v={0.6} />
			<S at={tNot + 5} n="chime" v={0.4} />
		</>
	);
};
