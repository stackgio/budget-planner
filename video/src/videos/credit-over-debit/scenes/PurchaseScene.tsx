import {CursorClick, DeviceMobileSlash, HandGrabbing, Package, ShieldCheck, ShoppingBag} from '@phosphor-icons/react';
import React from 'react';
import {E, kf, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {At, BankCard, Bg, Burst, Chapter, P, Pill, S, Stamp, T, Tile, useT} from '../kit';

export const PurchaseScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const t0 = cue('L12');
	const tOnline = cue('L12', 'online');
	const tNever = cue('L12', 'never', -0.05);
	const tUp = cue('L12', 'up?', -0.1);
	const tDis = cue('L13', undefined, -0.1);
	const tIt = cue('L13', 'it.', 0.08);
	const t4 = cue('L14', undefined, -0.05);
	const tStolen = cue('L14', 'stolen', -0.05);
	const tBroken = cue('L14', 'broken.', -0.05);
	const box = s(t0 - 2, 'heavy');
	const gone = prog(frame, tNever, 8, E.in);
	const q = s(tNever + 5, 'bouncy');
	const out1 = prog(frame, tDis - 2, 6, E.in);
	const sh = s(tDis, 'heavy');
	const out2 = prog(frame, t4 - 3, 9, E.in);
	const k = shake(frame, tIt, 18, 14);
	const track = kf(frame, [t0, tNever], [0, 0.72]);
	return (
		<>
			<Bg glow={frame > tNever && frame < tDis ? P.danger : P.accent} strength={frame > tDis ? 1.7 : 1} />
			<Chapter n={4} lines={['PURCHASE', 'PROTECTION']} icon={ShoppingBag} end={t0} />
			{frame < tDis + 6 && (
				<div style={{opacity: 1 - out1}}>
					<At y={450} s={s(t0 + 3)}><Pill size={44} color={frame > tNever ? P.danger : P.accent} icon={Package}>{frame > tNever ? 'NEVER ARRIVED' : frame > tOnline ? 'ORDER SHIPPED' : 'ORDER PLACED'}</Pill></At>
					<At y={800 + wobble(frame, 2, 1.6, 10)} s={box * (1 - gone)} r={gone * 25 + wobble(frame, 7, 1.5, 3)}><Package size={560} weight="duotone" color="#D9A866" /></At>
					{gone > 0.6 && <At y={800} s={1 + 0.02 * Math.sin(frame / 3)}><div style={{width: 420, height: 420, border: `10px dashed ${P.muted}`, borderRadius: 50, opacity: 0.7}} /></At>}
					{[0, 1, 2, 3, 4, 5, 6].map((i) => { const p = prog(frame, tNever + 4, 18); return p > 0 && p < 1 ? <At key={i} x={540 + Math.cos(i * 0.9) * 330 * p} y={800 + Math.sin(i * 0.9) * 300 * p} o={0.6 * (1 - p)}><div style={{width: 150, height: 150, borderRadius: 75, background: '#B9C0C6'}} /></At> : null; })}
					<At y={800} s={q * (1 + 0.06 * s(tUp))} r={wobble(frame, 4, 3, 8)}><T size={430} color={P.danger}>?</T></At>
					<At y={1220} o={box}>
						<div style={{width: 760, height: 18, borderRadius: 9, background: P.line, position: 'relative'}}>
							<div style={{width: `${track * 100}%`, height: '100%', borderRadius: 9, background: frame > tNever ? P.danger : P.accent}} />
							{['Ordered', 'Shipped', 'Delivered'].map((l, i) => <div key={l} style={{position: 'absolute', left: `${i * 50}%`, top: -13, transform: 'translateX(-50%)', textAlign: 'center'}}><div style={{width: 44, height: 44, borderRadius: 22, margin: '0 auto 18px', background: track >= i * 0.5 - 0.01 ? (frame > tNever ? P.danger : P.accent) : P.line, border: `6px solid ${P.bg}`}} /><T size={32} weight={700} color={P.body} ls={0}>{l}</T></div>)}
						</div>
					</At>
				</div>
			)}
			{frame >= tDis - 1 && (
				<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x - out2 * 1100}px,${k.y}px)`}}>
					<At y={800} s={sh}><ShieldCheck size={760} weight="duotone" color={P.accent} /></At>
					<Stamp p={s(tIt, 'heavy')} y={880} size={80}>DISPUTED<br />{'& PROTECTED'}</Stamp>
					<At x={820} y={kf(frame, [tDis, tDis + 7], [1300, 1160])} s={s(tDis) * (1 - prog(frame, tIt + 2, 6))}><CursorClick size={130} weight="fill" color="#fff" /></At>
				</div>
			)}
			{frame >= t4 - 2 && (
				<>
					<At y={kf(s(t4), [0, 1], [1500, 600], (t) => t)} r={-3 + wobble(frame, 3, 1.4, 3)}><BankCard kind="credit" w={500} rotY={wobble(frame, 8, 1.4, 16)} shine={prog(frame, t4 + 8, 22)} /></At>
					<At y={830} s={s(cue('L14', 'even'))}><T size={44} weight={800} color={P.body} ls={0}>Some cards even cover:</T></At>
					{([[tStolen, 318, HandGrabbing, 'STOLEN'], [tBroken, 762, DeviceMobileSlash, 'BROKEN']] as const).map(([t, x, I, l], i) => (
						<React.Fragment key={l}>
							<At x={x} y={1040 + wobble(frame, i, 1.4, 6)} s={s(t)}><Tile icon={I} size={270} color="#E7EBEE" /></At>
							<At x={x + 120} y={930} s={s(t + 6)} z={4}><ShieldCheck size={120} weight="fill" color={P.accent} /></At>
							<At x={x} y={1240} s={s(t + 2)}><T size={64}>{l}</T></At>
						</React.Fragment>
					))}
				</>
			)}
			<Burst at={tIt} y={860} r={mix(400, 460, 1)} n={18} />
			<S at={t0} n="pop" /><S at={tOnline} n="tick" v={0.6} />
			<S at={tNever + 2} n="poof" v={0.6} /><S at={tNever + 8} n="alert" v={0.35} />
			<S at={tDis} n="click" v={0.7} /><S at={tIt} n="stamp" v={0.65} /><S at={tIt + 4} n="chime" v={0.45} />
			<S at={t4 - 2} n="whoosh" /><S at={tStolen} n="pop" /><S at={tBroken} n="pop" />
		</>
	);
};
