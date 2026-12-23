import {ChartPieSlice, Coins, Stack} from '@phosphor-icons/react';
import React from 'react';
import {E, kf, prog} from '../../../story/lib/motion';
import {FACTS, usd} from '../facts';
import {At, Bg, P, Pill, S, T, Tile, useT} from '../kit';

const curve = (t: number): [number, number] => [150 + 690 * t, 1215 - 680 * Math.pow(t, 2.5)];
const NODES = [[540, 470, Stack, 'NEW SHARES'], [785, 890, Coins, 'MORE DIVIDENDS'], [295, 890, ChartPieSlice, 'REINVEST']] as const;

export const GrowScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tNode = [4, cue('L16', 'more') - 2, cue('L16', 'next') - 2];
	const tPay = cue('L16', 'without');
	const tSure = cue('L17') - 4;
	const tSnow = cue('L17', 'snowball') - 4;
	const tComp = cue('L17', 'compounding') - 3;
	const tEnd = cue('L17', 'time.', 0, 'end');
	const out = prog(frame, tSure - 5, 10, E.inOut);
	const spin = prog(frame, tNode[0], 60, E.inOut);
	const C = 2 * Math.PI * 285;
	const amt = s(tSure + 4, 'heavy');
	const dock = prog(frame, tSnow - 4, 14, E.inOut);
	// ball creeps from "snowball starts small", then compounds
	const t = kf(frame, [tSnow, tComp], [0, 0.3], E.soft) + kf(frame, [tComp, tEnd + 4], [0, 0.7], E.inOut);
	const ball = s(tSnow, 'bouncy');
	const r = 20 + 82 * Math.pow(t, 1.5);
	const [cx, cy] = curve(t);
	const pts = Array.from({length: 61}, (_, i) => curve((i / 60) * t));
	const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
	const slope = Math.atan2(-680 * 2.5 * Math.pow(t, 1.5), 690);
	const bx = cx + Math.sin(slope) * r;
	const by = cy - Math.cos(slope) * r;
	const rot = ((cx - 150) / Math.max(20, r)) * 60;
	return (
		<>
			<Bg glowY={820} strength={1 + t} />
			{out < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - out, transform: `scale(${1 - 0.15 * out})`, transformOrigin: '540px 750px'}}>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<g transform={`rotate(${-90 + frame * 0.25} 540 750)`}>
							<circle cx={540} cy={750} r={285} fill="none" stroke={P.line} strokeWidth={14} />
							<circle cx={540} cy={750} r={285} fill="none" stroke={P.accent} strokeWidth={14} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - spin)} />
						</g>
					</svg>
					{NODES.map(([x, y, I, label], i) => {
						const p = s(tNode[i], 'bouncy');
						return <At key={label} x={x} y={y} s={p} z={2}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}><Tile icon={I} size={170} bg="#0F2A19" /><div style={{padding: '6px 14px', background: P.bg, borderRadius: 14}}><T size={44}>{label}</T></div></div></At>;
					})}
					<At y={1235} s={s(tPay, 'snappy')}><Pill size={54} solid>$0 FROM MY PAYCHECK</Pill></At>
				</div>
			)}
			<At x={540 - dock * 215} y={740 - dock * 370} s={(0.6 + 0.4 * amt) * (1 - 0.55 * dock)} o={amt * 1.5}>
				<T size={230} color={P.accent}>{usd(FACTS.divTotal.value)}</T>
				<T size={dock > 0.5 ? 92 : 80} color={P.muted}>TODAY</T>
			</At>
			{ball > 0.01 && (
				<>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<defs>
							<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.accent} stopOpacity={0.45} /><stop offset="1" stopColor={P.accent} stopOpacity={0.03} /></linearGradient>
							<radialGradient id="sn" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="0.65" stopColor="#E3EEF2" /><stop offset="1" stopColor="#9FB6BF" /></radialGradient>
						</defs>
						<line x1={120} y1={1250} x2={120 + 850 * Math.min(1, ball)} y2={1250} stroke={P.line} strokeWidth={6} strokeLinecap="round" />
						<path d={`${path}L${cx},1247L150,1247Z`} fill="url(#gr)" />
						<path d={path} fill="none" stroke={P.accent} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
						<g transform={`translate(${bx},${by}) scale(${ball})`}>
							<circle r={r} fill="url(#sn)" />
							<g transform={`rotate(${rot})`} fill="none" stroke="#9DB3BC" strokeWidth={Math.max(2.5, r * 0.055)} strokeLinecap="round">
								<path d={`M${-r * 0.5},${-r * 0.25}q${r * 0.2},${-r * 0.3} ${r * 0.5},${-r * 0.25}`} /><path d={`M${r * 0.1},${r * 0.45}q${r * 0.3},${r * 0.05} ${r * 0.45},${-r * 0.3}`} /><path d={`M${-r * 0.45},${r * 0.35}q${r * 0.1},${r * 0.2} ${r * 0.28},${r * 0.22}`} />
							</g>
						</g>
					</svg>
					<At x={275} y={1040} s={s(cue('L17', 'small'), 'snappy')}><Pill size={38}>STARTS SMALL</Pill></At>
					<At x={420} y={650} s={s(cue('L17', 'bigger') - 3, 'bouncy')}><Pill size={52} solid>BIGGER CHECKS</Pill></At>
					<At y={1290} o={ball}><div style={{width: 850, display: 'flex', justifyContent: 'space-between'}}><T size={27} color={P.muted} weight={800} ls={3}>ILLUSTRATION, NOT A PROJECTION</T><T size={27} color={P.muted} weight={800} ls={3}>TIME →</T></div></At>
				</>
			)}
			{tNode.map((a, i) => <S key={i} at={a} n="pop" v={0.35} />)}<S at={tPay} n="stamp" v={0.35} /><S at={tSure} n="whoosh-soft" /><S at={tSnow} n="pop" /><S at={tComp} n="whoosh" v={0.35} /><S at={cue('L17', 'bigger')} n="chime" v={0.35} />
		</>
	);
};
