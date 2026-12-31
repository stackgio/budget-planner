import React from 'react';
import {CaretLeft, CaretRight, CheckCircle} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {At, C, Glow, Ring, Rise, Slam, Spark, T, clamp, io, mix, osc, pr, shake, spr, useT} from '../kit';

const Half: React.FC<{y26?: boolean}> = ({y26}) => {
	const {t, c} = useT();
	const cl = c('L10', 'last', 0.1);
	return (
		<div style={{position: 'absolute', inset: 0, width: 880, height: 900, background: y26 ? 'linear-gradient(160deg,#17C48B,#08785A)' : 'linear-gradient(160deg,#262C31,#15191C)'}}>
			<T size={50} w={700} ls={4} color={y26 ? '#04130D' : C.mute} style={{position: 'absolute', left: 0, right: 0, top: 62}}>{y26 ? 'TODAY' : 'LAST YEAR'}</T>
			<T size={272} w={900} color={y26 ? '#fff' : '#77828C'} style={{position: 'absolute', left: 0, right: 0, top: 118, transform: y26 ? undefined : `scale(${1 + 0.07 * Math.max(0, 1 - Math.abs(t - cl) * 4)})`}}>{y26 ? '2026' : '2025'}</T>
			<svg width={880} height={900} style={{position: 'absolute'}}>
				<circle cx={440} cy={585} r={128} fill={y26 ? 'rgba(4,19,13,.18)' : 'rgba(255,255,255,.04)'} stroke={y26 ? 'rgba(255,255,255,.65)' : C.dim} strokeWidth={7} strokeDasharray="18 14" />
				{y26 ? <><path d="M440,585 Q560,440 690,520" fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="2 18" strokeLinecap="round" /><circle cx={690} cy={520} r={42 + osc(t, 1.6, 4)} fill="#fff" /></> : <circle cx={440 + osc(t, 0.7, 26)} cy={585 + osc(t, 0.5, 20)} r={36} fill={C.mute} />}
			</svg>
			<T size={y26 ? 74 : 74} w={800} color={y26 ? '#fff' : C.mute} style={{position: 'absolute', left: 0, right: 0, bottom: 70}}>{y26 ? 'OUTSIDE IT' : 'COMFORT ZONE'}</T>
		</div>
	);
};
export const Compare: React.FC = () => {
	const {t, c} = useT();
	const a = c('L10'), m = c('L10', 'compared') - 0.05, z = c('L10', 'today,') - 0.12;
	const k = c('L10', 'at') - 0.05, peek = 110 * (spr(t, k, 16) - spr(t, c('L10', 'last') - 0.1, 16));
	const x = 880 - peek - 440 * spr(t, m, 14) - 440 * spr(t, z, 16, 0.8);
	return (
		<AbsoluteFill>
			<Glow y={820} r={640} o={0.3 * clamp(1 - x / 880)} />
			<At y={830} s={0.88 + 0.12 * spr(t, a - 0.05) + 0.03 * spr(t, z)}>
				<div style={{width: 880, height: 900, borderRadius: 56, overflow: 'hidden', position: 'relative', boxShadow: '0 50px 110px rgba(0,0,0,.55)'}}>
					<Half /><div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${clamp(x, 0, 880)}px)`}}><Half y26 /></div>
					<div style={{position: 'absolute', left: x - 5, top: 0, bottom: 0, width: 10, background: '#fff', opacity: clamp((880 - x) / 20) * clamp(x / 60)}} />
				</div>
				<At x={x} y={450} o={clamp((872 - x) / 40) * clamp((x - 10) / 40)}><div style={{width: 116, height: 116, borderRadius: 58, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 40px rgba(0,0,0,.4)'}}><CaretLeft size={46} weight="bold" color={C.bg0} /><CaretRight size={46} weight="bold" color={C.bg0} /></div></At>
			</At>
			<Ring at={z + 0.1} y={830} r={900} />
		</AbsoluteFill>
	);
};

export const Proud: React.FC = () => {
	const {t, c} = useT();
	const h = c('L11', 'proud') - 0.04, [sx, sy] = shake(t, h, 18);
	return (
		<AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
			<Glow y={820} r={700} o={0.1 + 0.4 * clamp(spr(t, h))} /><Ring at={h} y={820} r={900} w={28} /><Ring at={h + 0.12} y={820} r={760} color={C.ink} w={8} /><Spark at={h} y={820} r0={380} r={860} n={30} />
			<Rise at={c('L11') - 0.02} y={600} size={158}>HONESTLY</Rise>
			<Slam at={h} y={820} size={272} color={C.mint} from={1.9}>PROUD</Slam>
			<Rise at={c('L11', 'of') - 0.04} y={1016} size={146}>OF MYSELF.</Rise>
		</AbsoluteFill>
	);
};

export const Zone: React.FC = () => {
	const {t, c} = useT();
	const a = c('L12'), n1 = c('L12', 'new'), n2 = c('L12', 'things,'), o = c('L12', 'outside') - 0.1, cz = c('L12', 'comfort'), l = c('L12', 'learned') - 0.05, s = c('L12', 'a lot'), me = c('L12', 'myself.');
	const j = io((t - o) / 0.55), g = spr(t, s - 0.05, 12, 0.62), CY = 700;
	const hx = 18 * osc(t, 0.6, 1) + 95 * (spr(t, n1) - spr(t, n2)) - 90 * spr(t, n2) * (1 - j), hy = CY + 14 * osc(t, 0.8, 1) + 60 * (spr(t, n1) - spr(t, n2) * 2) * (1 - j);
	const x = mix(540 + hx, 735, j), y = mix(hy, 525, j) - Math.sin(j * Math.PI) * 130, stage = t < o + 0.2 ? 0 : t < s ? 1 : 2, R = 195;
	const heads = [['TRIED', 'NEW THINGS', a], ['OUTSIDE MY', 'COMFORT ZONE', o + 0.05], ['LEARNED', 'ABOUT MYSELF', l]] as const, hi = t < o + 0.05 ? 0 : t < l ? 1 : 2;
	const nodes = ['COMFORT', 'OUTSIDE', 'SELF-AWARE'];
	return (
		<AbsoluteFill>
			<Glow y={CY} r={560} o={0.1 + 0.25 * clamp(g)} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<circle cx={mix(540, 540, g)} cy={CY} r={mix(R, 306, g)} fill={C.green} fillOpacity={0.14 * clamp(g)} stroke={g > 0.02 ? C.mint : C.dim} strokeWidth={mix(6, 9, clamp(g))} strokeDasharray={g > 0.5 ? undefined : '20 14'} />
				{g > 0.02 && <circle cx={540} cy={CY} r={R} fill="none" stroke={C.dim} strokeWidth={5} strokeDasharray="20 14" />}
				{j > 0 && <path d={Array.from({length: 31}, (_, i) => { const k = (i / 30) * j; return `${i ? 'L' : 'M'}${mix(540, 735, k)},${mix(CY, 525, k) - Math.sin(k * Math.PI) * 130}`; }).join(' ')} fill="none" stroke={C.mint} strokeWidth={9} strokeDasharray="2 20" strokeLinecap="round" />}
			</svg>
			<At y={CY + 110} o={1 - clamp(g)}><T size={29} w={700} color={C.mute} ls={2}>COMFORT ZONE</T></At>
			<Ring at={n1} x={635} y={760} r={110} w={8} /><Ring at={n2} x={450} y={630} r={110} w={8} /><Ring at={cz} x={735} y={525} r={260} /><Ring at={s} y={CY} r={640} />
			<Glow x={x} y={y} r={150} o={0.6} /><At x={x} y={y} s={1 + 0.2 * j}><div style={{width: 84, height: 84, borderRadius: 42, background: C.ink, boxShadow: `0 0 0 12px rgba(52,211,153,.35)`}} /></At>
			<At y={CY} s={spr(t, me - 0.1)}><CheckCircle size={230} weight="fill" color={C.mint} /></At>
			<React.Fragment key={hi}><Rise at={heads[hi][2] - 0.05} y={1064} size={74} color={C.mute} w={700}>{heads[hi][0]}</Rise><Rise at={heads[hi][2] + 0.03} y={1152} size={112} color={hi ? C.mint : C.ink}>{heads[hi][1]}</Rise></React.Fragment>
			<div style={{position: 'absolute', left: 215, top: 1262, width: 650, height: 10, borderRadius: 5, background: C.hair2}}><div style={{width: `${[0, 50, 100][stage] ? mix([0, 0, 50][stage], [0, 50, 100][stage], pr(t, stage === 1 ? o + 0.2 : s, 0.4)) : 0}%`, height: '100%', background: C.green, borderRadius: 5}} /></div>
			{nodes.map((n, i) => <React.Fragment key={n}><At x={215 + i * 325} y={1267} s={i <= stage ? 1 + 0.25 * (1 - pr(t, [a, o + 0.2, s][i], 0.5)) : 0.8}><div style={{width: 40, height: 40, borderRadius: 20, background: i <= stage ? C.green : C.card2, boxShadow: `0 0 0 3px ${i <= stage ? C.mint : C.dim}`}} /></At><At x={215 + i * 325} y={1322}><T size={32} w={700} ls={1} color={i === stage ? C.ink : C.mute}>{n}</T></At></React.Fragment>)}
		</AbsoluteFill>
	);
};
