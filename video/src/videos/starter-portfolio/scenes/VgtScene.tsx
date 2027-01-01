import React from 'react';
import {Cloud, Code, Cpu, DeviceMobile} from '@phosphor-icons/react';
import {E, kf} from '../../../story/lib/motion';
import {At, C, FundCard, HeroAmount, Pill, Ring, S, useT} from '../kit';

const CY = 985;
/** Circuit traces: orthogonal runs leaving the chip with one 45° jog. */
const TRACES: {d: string; end: [number, number]; len: number}[] = [];
for (const sx of [-1, 1]) for (const k of [-1.5, -0.5, 0.5, 1.5]) {
	const y0 = CY + k * 52, x0 = 540 + sx * 125, jog = Math.sign(k) * (Math.abs(k) > 1 ? 92 : 34), x1 = 540 + sx * (Math.abs(k) > 1 ? 180 : 215), x2 = x1 + sx * Math.abs(jog), x3 = 540 + sx * (Math.abs(k) > 1 ? 345 : 300);
	TRACES.push({d: `M${x0},${y0}H${x1}L${x2},${y0 + jog}H${x3}`, end: [x3, y0 + jog], len: 420});
}
for (const sy of [-1, 1]) for (const k of [-1, 0, 1]) {
	const x0 = 540 + k * 62, y0 = CY + sy * 125, x1 = x0 + k * 62, y3 = CY + sy * (k ? 262 : 232);
	TRACES.push({d: `M${x0},${y0}V${y0 + sy * 38}L${x1},${y0 + sy * (38 + Math.abs(k) * 62)}V${y3}`, end: [x1, y3], len: 320});
}
const CURVE = 'M162,1296C420,1284 560,1236 680,1080S840,760 905,668';

/** $20 → VGT: a chip powers up, then the growth curve shoots through it. */
export const VgtScene: React.FC = () => {
	const {t, c, s, p, pop} = useT();
	const amt = c('L8', '$20');
	const tick = c('L8', 'VGT.');
	const tech = tick + 0.4;
	const grow = c('L9', 'market') - 0.15;
	const boost = c('L9', 'boost');
	const sector = c('L9', 'technology');
	const draw = 0.56 * p(grow, 1.0, E.inOut) + 0.44 * p(c('L9', 'extra'), 0.75, E.inOut);
	const dim = 1 - 0.5 * p(grow, 0.5) + 0.5 * p(sector - 0.1, 0.4);
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<g opacity={dim}>
					{TRACES.map((r, i) => {
						const k = p(tech + 0.1 + (i % 5) * 0.05, 0.6, E.inOut);
						const flow = ((t * 0.75 + i * 0.27) % 1) * (r.len + 60);
						return (
							<g key={i}>
								<path d={r.d} fill="none" stroke="#1C6B50" strokeWidth={6} strokeLinejoin="round" strokeDasharray={r.len} strokeDashoffset={r.len * (1 - k)} />
								{k > 0.95 && <path d={r.d} fill="none" stroke={C.gHi} strokeWidth={6} strokeLinecap="round" strokeDasharray={`44 ${r.len * 3}`} strokeDashoffset={-flow + 50} style={{filter: 'drop-shadow(0 0 8px #10B981)'}} />}
								<circle cx={r.end[0]} cy={r.end[1]} r={12 * p(tech + 0.55 + (i % 5) * 0.05, 0.25)} fill={C.bg} stroke={C.g} strokeWidth={6} />
							</g>
						);
					})}
				</g>
				{draw > 0 && (
					<>
						<defs>
							<linearGradient id="vgt-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.g} stopOpacity={0.34} /><stop offset="1" stopColor={C.g} stopOpacity={0} /></linearGradient>
							<clipPath id="vgt-c"><rect x={150} y={600} width={kf(draw, [0, 1], [0, 790], (x) => x)} height={760} /></clipPath>
						</defs>
						<path d={`${CURVE}V1340H162Z`} fill="url(#vgt-a)" clipPath="url(#vgt-c)" />
						<path d={CURVE} pathLength={1} fill="none" stroke={C.gHi} strokeWidth={13} strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset={1 - draw} style={{filter: 'drop-shadow(0 0 16px rgba(16,185,129,.95))'}} />
					</>
				)}
			</svg>
			<At y={CY} s={s(tech, 'bouncy') * pop(c('L9', 'tech'), 0.1) * pop(sector, 0.1)}>
				<div style={{width: 250, height: 250, borderRadius: 48, background: 'linear-gradient(150deg,#1B2B27,#0C1513)', border: `3px solid ${C.g}`, boxSizing: 'border-box', boxShadow: `0 0 ${60 + 24 * Math.sin(t * 5)}px rgba(16,185,129,.55), inset 0 1px 0 rgba(255,255,255,.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{width: 178, height: 178, borderRadius: 30, border: '1px solid rgba(52,224,164,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Cpu size={124} weight="duotone" color={C.gHi} /></div>
				</div>
			</At>
			{([[Cloud, 214, 846], [DeviceMobile, 214, 1150], [Code, 866, 1150]] as const).map(([I, x, y], i) => {
				const k = s(sector + i * 0.12, 'bouncy');
				return <At key={i} x={x} y={y} s={k}><div style={{width: 112, height: 112, borderRadius: 32, background: '#10231D', border: `2px solid ${C.gHi}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(16,185,129,.5)'}}><I size={66} weight="fill" color={C.gHi} /></div></At>;
			})}
			<FundCard i={2} amountAt={tick - 0.04} tickFrom={c('L8', 'VGT.')} tickTo={c('L8', 'VGT.', 0, 'end')} meter="bar" />
			<HeroAmount at={amt} to={tick} amount={20} />
			<At x={445} y={690} s={s(boost - 0.1, 'bouncy') * pop(boost + 0.3, 0.06)}><Pill kind="solid" size={46}>Tech Growth Boost</Pill></At>
			<Ring at={c('L8', 'VGT.')} y={426} r={620} />
			<S at={0} n="whoosh" v={0.45} /><S at={amt} n="pop" v={0.4} /><S at={c('L8', 'VGT.')} n="thud" v={0.3} />
			<S at={tech} n="click" v={0.4} /><S at={grow} n="whoosh-soft" v={0.35} /><S at={boost - 0.1} n="chime" v={0.25} /><S at={sector} n="pop" v={0.3} />
		</>
	);
};
