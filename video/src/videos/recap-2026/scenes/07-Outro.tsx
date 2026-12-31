import React from 'react';
import {StackSimple} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {At, Blur, C, Glow, Ring, Rise, Spark, clamp, mix, pr, spr, useT} from '../kit';

export const SeeYou: React.FC = () => {
	const {t, c} = useT();
	const f = c('L17', 'next'), p = spr(t, f, 17), v = spr(t + 1 / 60, f, 17) - p, H = 440;
	return (
		<AbsoluteFill>
			<Glow y={860} r={640} o={0.12 + 0.35 * clamp(p)} /><Ring at={f + 0.18} y={880} r={860} /><Spark at={f + 0.18} y={880} r0={420} r={820} n={24} />
			<Rise at={c('L17', 'see') - 0.05} y={580} size={150}>SEE YOU IN</Rise>
			<At y={870} s={0.85 + 0.15 * spr(t, c('L17', 'you') - 0.08)}>
				<div style={{display: 'flex', fontFamily: 'Outfit', fontWeight: 900, fontSize: 368, lineHeight: `${H}px`, letterSpacing: -10, color: p > 0.5 ? C.green : C.ink}}>
					202<div style={{height: H, width: 218, overflow: 'hidden', position: 'relative'}}><Blur y={v * 130} style={{position: 'absolute', left: 0, top: -p * H}}><div style={{height: H}}>6</div><div style={{height: H}}>7</div><div style={{height: H}}>8</div></Blur></div>
				</div>
			</At>
		</AbsoluteFill>
	);
};
export const Lockup: React.FC<{end: number}> = ({end}) => {
	const {t, c} = useT();
	const a = c('L17', 'for an') - 0.12, p = spr(t, a - 0.02, 15);
	return (
		<AbsoluteFill style={{opacity: clamp((end - 0.03 - t) / 0.3)}}>
			<Glow y={760} o={0.26} />
			<At y={640} s={p} r={mix(-25, 0, p)}><div style={{width: 230, height: 230, borderRadius: 64, background: 'linear-gradient(150deg,#1FD59B,#0A8A62)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 80px rgba(16,185,129,.35)'}}><StackSimple size={150} weight="fill" color="#fff" /></div></At>
			<Rise at={a + 0.08} y={862} size={106}>STACK WITH GIO</Rise>
			<Rise at={a + 0.18} y={970} size={56} w={500} color={C.mute} ls={0}>@stackwithgio</Rise>
			<div style={{position: 'absolute', left: 540 - 130 * pr(t, a + 0.25, 0.5), width: 260 * pr(t, a + 0.25, 0.5), top: 1040, height: 8, borderRadius: 4, background: C.green}} />
		</AbsoluteFill>
	);
};
