import {Warning} from '@phosphor-icons/react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, mix} from '../../../story/lib/motion';
import {SHARED} from '../facts';
import {AMBER, At, Bg, Burst, Cam, Card, Flash, G, g, glass, Logo, P, RED, Rings, S, T, useT} from '../kit';

const GRID: [number, number][] = [[325, 700], [755, 700], [325, 1090], [755, 1090]];
const FROM: [number, number][] = [[-400, 300], [1480, 300], [-400, 1500], [1480, 1500]];
const NAMES = ['VOO', 'VGT', 'VXUS', 'SCHD'];
const GOALS = ['BIG U.S.', 'TECH', 'GLOBAL', 'INCOME'];

export const OverlapScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const mis = c('L16', 'mistake.', -0.05);
	const few = c('L17');
	const own = c('L17', 'own');
	const same = c('L17', 'same', -0.05);
	const so = c('L17', 'so');
	const need = c('L17', 'need');
	const four = c('L17', 'four.', -0.05);
	const pick = c('L18');
	const venn = pr(few - 0.15, 0.4, E.inOut) * (1 - pr(so - 0.12, 0.4, E.inOut));
	const close = pr(own - 0.25, 0.5, E.inOut);
	const warnOut = pr(few - 0.2, 0.2, E.in);
	const cx = [mix(335, 375, close), mix(745, 705, close)];
	const R = 275, CY = 800;
	const half = (cx[1] - cx[0]) / 2;
	const lens = half < R ? Math.sqrt(R * R - half * half) : 0;
	const hot = pr(same, 0.2);
	const amber = pr(mis, 0.1) * (1 - pr(few - 0.1, 0.3));
	const no = pr(need, 0.2);
	const noOut = pr(pick - 0.12, 0.2, E.in);
	const steps = [0, 1, 2, 3].map((i) => pick + 0.12 + i * 0.27);

	return (
		<AbsoluteFill>
			<Bg k={1.2} color={amber > 0.3 ? AMBER : G} />
			<Cam hits={[[0.42, 14], [mis, 22], [same, 14], [four, 18], ...steps.map((s) => [s, 6] as [number, number])]} z={1 + 0.012 * Math.sin(t * 1.4)}>
				{/* the four cards */}
				{NAMES.map((n, i) => {
					const p = spr(0.02 + i * 0.05, 'snappy');
					const inVenn = i < 2;
					const [gx, gy] = GRID[i];
					const x = mix(mix(FROM[i][0], gx, p), inVenn ? cx[i] : 380 + (i - 2) * 320, venn);
					const y = mix(mix(FROM[i][1], gy, p), inVenn ? CY : 1322, venn);
					const lit = spr(steps[i], 'bouncy');
					const active = t > steps[i] && (i === 3 || t < steps[i + 1]);
					const o = inVenn ? 1 - Math.min(1, venn * 1.4) : mix(1, 0.45, venn);
					return (
						<At key={n} x={x} y={y} s={mix(1, inVenn ? 1.35 : 0.32, venn) * (1 + (active ? 0.07 : 0) * Math.min(1.2, lit)) * (1 + 0.01 * Math.sin(t * 5 + i))} r={(1 - p) * (i % 2 ? 25 : -25)} o={o * (t > pick && t < steps[i] ? 0.5 : 1)}>
							<Card w={400} h={360} label={n} size={118} sub={t > steps[i] ? GOALS[i] : undefined} color={amber > 0.3 ? AMBER : G} on={active ? 2.2 : 0.8} shine={(t - steps[i]) / 0.5} />
						</At>
					);
				})}

				{/* warning */}
				<At y={895} s={(1.8 - 0.8 * Math.min(1, spr(mis, 'heavy'))) * (1 + 0.025 * Math.sin(t * 16))} o={spr(mis, 'heavy') * 3 * (1 - warnOut)} r={-3} z={10}>
					<div style={{background: Math.floor(t * 7) % 2 ? AMBER : RED, borderRadius: 38, padding: '28px 44px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 30px 80px rgba(0,0,0,.7)'}}><Warning size={130} weight="fill" color="#140A02" /><T size={84} color="#140A02" style={{textAlign: 'left'}}>AVOID THIS<br />MISTAKE</T></div>
				</At>

				{/* Venn */}
				{venn > 0.02 && (
					<div style={{position: 'absolute', inset: 0, opacity: venn}}>
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
							{cx.map((x, i) => (
								<g key={i}>
									<circle cx={x} cy={CY} r={R * mix(0.6, 1, venn)} fill={i ? 'rgba(255,255,255,.07)' : g(0.09)} stroke={i ? '#fff' : G} strokeWidth={20} opacity={0.22} />
									<circle cx={x} cy={CY} r={R * mix(0.6, 1, venn)} fill="none" stroke={i ? '#fff' : G} strokeWidth={7} strokeDasharray="1500 40" strokeDashoffset={t * 90 * (i ? 1 : -1)} />
								</g>
							))}
							{lens > 0 && <path d={`M540,${CY - lens}A${R},${R} 0 0 1 540,${CY + lens}A${R},${R} 0 0 1 540,${CY - lens}Z`} fill={G} opacity={0.35 + 0.5 * hot + 0.1 * Math.sin(t * 9) * hot} stroke="#C9FFE2" strokeWidth={5} />}
						</svg>
						<At x={cx[0] - 135} y={CY}><T size={88}>VOO</T></At>
						<At x={cx[1] + 135} y={CY}><T size={88}>VGT</T></At>
						{SHARED.map((n, i) => (
							<At key={n} x={540} y={CY - 130 + i * 130} s={spr(own + 0.1 + i * 0.17, 'bouncy') * (1 + 0.05 * Math.sin(t * 7 + i))}>
								<div style={{width: 118, height: 118, borderRadius: 60, background: '#0B0D0F', border: '4px solid #C9FFE2', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}><Logo name={n} size={64} /></div>
							</At>
						))}
						<At y={1162} s={spr(same, 'bouncy') * (1 + 0.02 * Math.sin(t * 8))}><div style={{background: G, borderRadius: 32, padding: '18px 44px', boxShadow: `0 0 60px ${g(0.5)}`}}><T size={96} color="#04140B">SAME STOCKS</T></div></At>
						<At y={450} s={spr(few + 0.1, 'snappy')}><T size={104}>OVERLAP</T></At>
					</div>
				)}
				<Rings at={same} y={CY} r={560} />

				{/* you don't need all 4 */}
				<At y={895} s={(1.7 - 0.7 * Math.min(1, spr(need - 0.1, 'heavy'))) * (1 - 0.4 * noOut)} o={spr(need - 0.1, 'heavy') * 3 * (1 - noOut)} z={10}>
					<div style={{...glass(RED, 1), borderRadius: 44, padding: '26px 64px', position: 'relative'}}>
						<T size={170}>ALL 4</T>
						<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, overflow: 'visible'}}><line x1={-4} y1={82} x2={mix(-4, 104, pr(four, 0.14))} y2={mix(82, 18, pr(four, 0.14))} stroke={RED} strokeWidth={18} vectorEffect="non-scaling-stroke" strokeLinecap="round" opacity={t > four ? 1 : 0} /></svg>
					</div>
				</At>
				{no > 0 && <At y={410} o={no * (1 - noOut)} s={0.8 + 0.2 * spr(need, 'snappy')}><T size={84} color={P.ink}>YOU DON'T NEED</T></At>}

				<At y={400} s={spr(pick - 0.05, 'bouncy') * (1 + 0.015 * Math.sin(t * 7))}><T size={108}>PICK YOUR <span style={{color: G}}>GOAL</span></T></At>
				<Burst at={steps[3] + 0.1} y={895} r={600} n={24} />
			</Cam>
			<Flash at={mis} color={AMBER} k={0.55} dur={0.3} />
			<Flash at={mis + 0.32} color={RED} k={0.3} dur={0.25} />
			<Flash at={same} color={G} k={0.2} />
			<S at={0} n="whoosh" v={0.45} /><S at={0.36} n="thud" v={0.45} /><S at={mis} n="warn" v={0.4} /><S at={mis} n="impact" v={0.35} /><S at={few - 0.15} n="whoosh-soft" v={0.35} />
			{[0, 1, 2].map((i) => <S key={i} at={own + 0.12 + i * 0.17} n="pop" v={0.38} />)}<S at={same + 0.05} n="chime" v={0.35} /><S at={so - 0.1} n="whoosh-soft" v={0.35} /><S at={four} n="slash" v={0.5} />
			{steps.map((s, i) => <S key={i} at={s} n={i === 3 ? 'chime' : 'pop'} v={0.38} />)}
		</AbsoluteFill>
	);
};
