import React from 'react';
import {ArrowUp, Compass, LockSimple, LockSimpleOpen, PiggyBank, TrendUp, VideoCamera} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {At, Blur, C, Card, Glow, Ring, Rise, Slam, Spark, T, clamp, io, mix, pr, shake, spr, useT} from '../kit';

const LESSONS = [['CREATE', VideoCamera], ['INVEST', TrendUp], ['SAVE', PiggyBank], ['EXPLORE', Compass]] as const;
export const Rail: React.FC = () => {
	const {t, c} = useT();
	const a = c('L13'), z = c('L13', '2027,') - 0.05, b = c('L13', 'even') - 0.05;
	const lock = [c('L13', 'learned'), c('L13', 'year,'), c('L13', 'taking', 0.2), c('L13', 'with')];
	// rail position eases from lesson to lesson, then sprints to 2027
	const cam = (x: number) => mix(-0.5, 0, pr(x, a - 0.2, 0.7)) + [1, 2, 3].reduce((s, i) => s + io((x - lock[i] + 0.36) / 0.38), 0) + 3.2 * io((x - z + 0.32) / 0.36);
	const k = cam(t), v = (cam(t + 1 / 60) - k) * 560, X = (i: number) => 540 + (i - k) * 560, hit = spr(t, z, 22), up = spr(t, b, 14), [sx, sy] = shake(t, z, 18);
	return (
		<AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
			{t < z + 0.05 && <>
				<Rise at={a - 0.04} y={470} size={88} color={C.mute} w={700}>EVERYTHING I</Rise><Rise at={c('L13', 'learned') - 0.05} y={586} size={148}>LEARNED</Rise>
				<Blur x={v * 0.3} style={{position: 'absolute', inset: 0}}>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1150, height: 10, background: C.hair2}} /><div style={{position: 'absolute', left: 0, width: 540, top: 1150, height: 10, background: C.green}} />
					{Array.from({length: 60}, (_, i) => { const x = X(-1.5 + i * 0.2); return x < -20 || x > 1100 ? null : <div key={i} style={{position: 'absolute', left: x, top: i % 5 ? 1172 : 1172, width: 4, height: i % 5 ? 24 : 46, background: x < 540 ? C.green : C.dim}} />; })}
					{LESSONS.map(([n, I], i) => {
						const x = X(i), on = t >= lock[i], p = spr(t, lock[i], 24);
						return x < -300 || x > 1400 ? null : (
							<React.Fragment key={n}>
								<At x={x} y={900} s={0.86 + 0.14 * p}><Card w={440} h={360} r={48} border={on ? C.mint : C.hair} bg={on ? 'linear-gradient(160deg,#0F4433,#10211B 75%)' : undefined}>
									<At x={220} y={132}><I size={150} weight="duotone" color={on ? C.mint : C.dim} /></At><At x={220} y={282}><T size={78} color={on ? C.ink : C.mute}>{n}</T></At>
								</Card></At>
								<At x={x} y={1155} s={0.8 + 0.3 * p}><div style={{width: 92, height: 92, borderRadius: 46, background: on ? C.green : C.card2, boxShadow: `0 0 0 6px ${C.bg0}, 0 0 0 9px ${on ? C.mint : C.dim}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{on ? <LockSimple size={50} weight="fill" color="#04130D" /> : <LockSimpleOpen size={50} weight="fill" color={C.mute} />}</div></At>
							</React.Fragment>
						);
					})}
				</Blur>
			</>}
			{t >= z - 0.02 && <>
				<Glow y={760} r={720} o={0.24 + 0.4 * (1 - pr(t, z, 1))} /><Ring at={z} y={760} r={900} w={28} /><Spark at={z} y={760} r0={400} r={860} n={30} />
				<At y={mix(760, 640, up)} s={mix(0.25, 1, hit) * mix(1, 0.88, up)} o={(t - z + 0.02) * 20}><Blur x={clamp(1 - hit) * 24}><T size={392} w={900} ls={-14} color={C.green} style={{textShadow: '0 0 90px rgba(16,185,129,.55)'}}>2027</T></Blur></At>
				{LESSONS.map(([n, I], i) => <At key={n} x={216 + i * 216} y={mix(1070, 910, up)} s={spr(t, z + 0.14 + i * 0.07)}><Card w={180} h={150} r={36} border={C.mint}><At x={90} y={75}><I size={88} weight="duotone" color={C.mint} /></At></Card></At>)}
				<Slam at={b} y={1120} size={136} from={1.4}>EVEN BETTER</Slam>
				{[0, 1, 2].map((i) => <At key={i} x={400 + i * 140} y={1268 - ((t * 60 + i * 14) % 34)} s={spr(t, b + 0.2 + i * 0.12)} o={1 - ((t * 60 + i * 14) % 34) / 60}><ArrowUp size={104} weight="bold" color={C.mint} /></At>)}
			</>}
		</AbsoluteFill>
	);
};
