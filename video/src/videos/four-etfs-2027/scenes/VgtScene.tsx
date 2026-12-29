import {Brain, Cloud, Code, Cpu, Database, DeviceMobile, GameController, Robot} from '@phosphor-icons/react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, mix} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, Bg, Burst, Cam, Cursor, Flash, G, g, glass, hash, Head, P, Pill, RED, Rings, S, T, useT} from '../kit';

/** Circuit traces: leave the chip straight, bend 45°, run straight again. */
const TRACES = Array.from({length: 36}).map((_, i) => {
	const side = i % 4;
	const k = (Math.floor(i / 4) - 4) * 40;
	const run = 80 + hash(i) * 130;
	const bend = 40 + Math.abs(k) * 0.9 + hash(i + 40) * 60;
	const dir = k >= 0 ? 1 : -1;
	const rest = 120 + hash(i + 80) * 330;
	const p: [number, number][] = [[k, 200], [k, 200 + run], [k + dir * bend, 200 + run + bend], [k + dir * bend, 200 + run + bend + rest]];
	const rot = p.map(([x, y]) => (side === 0 ? [x, y] : side === 1 ? [x, -y] : side === 2 ? [y, x] : [-y, x]) as [number, number]);
	return {d: 'M' + rot.map((q) => q.map((v) => v.toFixed(0)).join(',')).join('L'), end: rot[3]};
});

const Circuit: React.FC<{p: number; y: number; o?: number}> = ({p, y, o = 1}) => {
	const {t} = useT();
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o, maskImage: 'linear-gradient(180deg, transparent 415px, #000 500px, #000 1330px, transparent 1400px)'}}>
			<g transform={`translate(540,${y})`}>
				{TRACES.map(({d, end}, i) => {
					const q = Math.min(1, Math.max(0, p * 1.5 - hash(i + 7) * 0.5));
					return q <= 0 ? null : (
						<g key={i}>
							<path d={d} fill="none" stroke={G} strokeWidth={4} opacity={0.38} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q} />
							{q >= 1 && <path d={d} fill="none" stroke="#B6FFD9" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="0.09 1.2" strokeDashoffset={-((t * 0.75 + hash(i) * 1.29) % 1.29) + 0.09} />}
							{q >= 1 && <circle cx={end[0]} cy={end[1]} r={9 + 3 * Math.sin(t * 6 + i)} fill={G} />}
						</g>
					);
				})}
			</g>
		</svg>
	);
};

const Chip: React.FC<{size: number; glitch?: number; label: boolean}> = ({size, glitch = 0, label}) => {
	const {t} = useT();
	const j = glitch > 0 ? (hash(Math.floor(t * 30)) - 0.5) * 50 * glitch : 0;
	return (
		<div style={{position: 'relative', width: size, height: size}}>
			{Array.from({length: 32}).map((_, i) => {
				const s = Math.floor(i / 8), k = 0.12 + (i % 8) * 0.108;
				const pos = s === 0 ? {left: k * size, top: -size * 0.07, width: size * 0.045, height: size * 0.08} : s === 1 ? {left: k * size, bottom: -size * 0.07, width: size * 0.045, height: size * 0.08} : s === 2 ? {top: k * size, left: -size * 0.07, height: size * 0.045, width: size * 0.08} : {top: k * size, right: -size * 0.07, height: size * 0.045, width: size * 0.08};
				return <div key={i} style={{position: 'absolute', background: G, borderRadius: 4, opacity: 0.55 + 0.45 * Math.sin(t * 8 + i), ...pos}} />;
			})}
			<div style={{...glass(G, 1.4), position: 'absolute', inset: 0, borderRadius: size * 0.1, boxSizing: 'border-box'}} />
			<div style={{position: 'absolute', inset: size * 0.1, borderRadius: size * 0.06, border: `3px solid ${g(0.35)}`}} />
			{!label && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={size * 0.5} color={G} glow={1} style={{opacity: 0.55 + 0.45 * Math.sin(t * 26)}}>?</T></div>}
			{label && (
				<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					{glitch > 0 && <T size={size * 0.33} color={RED} style={{position: 'absolute', transform: `translateX(${-14 * glitch + j}px)`, opacity: 0.7}}>VGT</T>}
					{glitch > 0 && <T size={size * 0.33} color={G} style={{position: 'absolute', transform: `translateX(${14 * glitch - j}px)`, opacity: 0.8}}>VGT</T>}
					<T size={size * 0.33} glow={1.2} style={{transform: `translateX(${j * 0.4}px)`}}>VGT</T>
				</div>
			)}
		</div>
	);
};

const ICONS = [Robot, Cloud, DeviceMobile, Code, Brain, Database, GameController, Cpu];
const SPOTS: [number, number][] = [[200, 590], [540, 560], [880, 590], [175, 850], [905, 850], [200, 1150], [540, 1210], [880, 1150]];

export const VgtScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const name = c('L6', 'VGT.', -0.04);
	const think = c('L7');
	const packs = c('L8');
	const three = c('L8', '300');
	const into = c('L8', 'into');
	const click = c('L8', 'click,', 0.02);
	const giving = c('L8', 'giving');
	const heavy = c('L8', 'heavy');
	const pills = [['AI', c('L8', 'AI,', -0.04), Brain], ['SOFTWARE', c('L9', 'software,', -0.04), Code], ['SEMICONDUCTORS', c('L9', 'semiconductors.', -0.04), Cpu]] as const;
	const count = pr(packs, three + 0.4 - packs, E.soft);
	const chipOut = pr(packs - 0.15, 0.3, E.inOut);
	const phC = t > packs - 0.1 && t < giving + 0.2;
	const cOut = pr(giving - 0.12, 0.28, E.in);
	const dIn = spr(giving, 'bouncy');
	const press = Math.max(0, 1 - Math.abs(t - click) / 0.1);
	const cur = pr(into, click - into - 0.05, E.inOut);
	const gauge = pr(heavy, 0.75, E.inOut);
	const N = FACTS.vgtExact.value;

	return (
		<AbsoluteFill>
			<Bg k={1.3} />
			<Circuit p={pr(name - 0.1, 2.2, E.soft)} y={mix(850, 660, pr(giving - 0.1, 0.4, E.inOut))} o={phC ? 0.35 : 0.9} />
			<Head n={2} ticker="VGT" at={think - 0.1} />
			<Cam hits={[[name, 16], [three + 0.38, 20], [click, 16], ...pills.map(([, at]) => [at + 0.05, 10] as [number, number])]} z={1 + 0.012 * Math.sin(t * 1.4)}>
				{chipOut < 1 && (
					<At y={850} s={mix(spr(0.15, 'bouncy'), 0.2, chipOut) * mix(1, 0.62, pr(think - 0.1, 0.4, E.inOut))} o={1 - chipOut}>
						<Chip size={560} label={t > name} glitch={Math.max(0, 1 - Math.abs(t - name - 0.12) / 0.3)} />
					</At>
				)}
				<Rings at={name + 0.05} y={850} r={680} />
				{/* tech takes over the frame */}
				{SPOTS.map(([x, y], i) => {
					const I = ICONS[i];
					const p = spr(think + 0.06 + i * 0.12, 'bouncy');
					return (
						<At key={i} x={mix(540, x, p)} y={mix(850, y, p) + Math.sin(t * 3 + i) * 8} s={p * (1 - chipOut)}>
							<div style={{...glass(G, 0.8), width: 178, height: 178, borderRadius: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}><I size={108} weight="duotone" color={G} /></div>
						</At>
					);
				})}

				{/* 300+ → one click */}
				{phC && (
					<div style={{position: 'absolute', inset: 0, opacity: 1 - cOut, transform: `translateY(${-cOut * 200}px)`}}>
						<At y={610} s={(0.6 + 0.4 * spr(packs, 'snappy')) * (1 + 0.1 * Math.max(0, 1 - Math.abs(t - three - 0.42) / 0.14))}>
							<div style={{display: 'flex', alignItems: 'baseline'}}><T size={300} color={G} glow={1}>{Math.round(count * FACTS.vgt.value)}</T><T size={220} color={G} style={{opacity: pr(three + 0.38, 0.05)}}>+</T></div>
						</At>
						<At y={810} s={spr(c('L8', 'tech', -0.05), 'bouncy')}><T size={118}>TECH GIANTS</T></At>
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
							{Array.from({length: N}).map((_, i) => {
								const col = i % 27, row = Math.floor(i / 27);
								const on = Math.min(1, Math.max(0, count * 1.15 * N - i) / 14);
								const k = E.in(Math.min(1, Math.max(0, (t - into - hash(i) * 0.28) / 0.38)));
								if (on <= 0 || k >= 1) return null;
								const s = 24 * on * (1 - 0.5 * k);
								return <rect key={i} x={mix(124 + col * 32, 540, k) - s / 2} y={mix(930 + row * 32, 1110, k) - s / 2} width={s} height={s} rx={5} fill={hash(i + 3) > 0.8 ? '#fff' : G} opacity={0.55 + 0.45 * Math.sin(t * 7 + hash(i) * 12)} />;
							})}
						</svg>
						<At y={1110} s={spr(into + 0.25, 'bouncy') * (1 - 0.1 * press)}>
							<div style={{background: G, borderRadius: 60, padding: '38px 90px', boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 60px ${g(0.5)}`}}><T size={110} color="#04140B">1 CLICK</T></div>
						</At>
						<Rings at={click} y={1110} r={520} />
						<At x={mix(1000, 760, cur)} y={mix(1420, 1205, cur) + press * -8} s={1 - 0.15 * press} o={pr(into, 0.15)} z={8}><Cursor size={150} /></At>
					</div>
				)}

				{/* heavy exposure → three pills */}
				{t > giving - 0.05 && (
					<>
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
							<circle cx={540} cy={660} r={200} fill="none" stroke={P.line} strokeWidth={20} opacity={Math.min(1, dIn)} />
							<circle cx={540} cy={660} r={200} fill="none" stroke={G} strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gauge} transform="rotate(-90 540 660)" />
							{gauge > 0.02 && pills.map(([k, at], i) => <line key={k} x1={540} x2={540} y1={i ? 990 + (i - 1) * 150 : 870} y2={mix(i ? 990 + (i - 1) * 150 : 870, 940 + i * 150, pr(at - 0.12, 0.15))} stroke={G} strokeWidth={8} />)}
						</svg>
						<At y={660} s={dIn * (1 + 0.03 * Math.sin(t * 7))}><Chip size={244} label /></At>
						<At y={932} s={spr(heavy, 'heavy')} o={1 - pr(pills[0][1] - 0.12, 0.12)}><T size={84}>HEAVY EXPOSURE</T></At>
						{pills.map(([k, at, I], i) => {
							const p = spr(at, 'bouncy');
							return <At key={k} x={540} y={955 + i * 150} s={p * (1 + 0.025 * Math.sin(t * 6 + i))}><Pill solid={t < at + 0.16 || Math.floor((t - at) * 2.2) % 3 === 1} icon={I} size={60}>{k}</Pill></At>;
						})}
						<Burst at={pills[2][1] + 0.05} y={1255} r={430} />
					</>
				)}
			</Cam>
			<Flash at={name} color="#fff" k={0.35} dur={0.14} />
			<S at={0} n="glitch" v={0.55} /><S at={0.1} n="whoosh" v={0.35} /><S at={name - 0.02} n="glitch" v={0.45} /><S at={name} n="impact" v={0.25} />
			{[0, 2, 4, 6].map((i) => <S key={i} at={think + 0.08 + i * 0.12} n="pop" v={0.32} />)}
			<S at={packs} n="riser" v={0.25} /><S at={three + 0.38} n="thud" v={0.5} /><S at={into + 0.02} n="whoosh-soft" v={0.35} /><S at={click} n="click" v={0.7} /><S at={giving} n="whoosh-soft" v={0.3} />
			{pills.map(([k, at]) => <S key={k} at={at} n="pop" v={0.5} />)}
		</AbsoluteFill>
	);
};
