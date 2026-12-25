import {ArrowsClockwise, ChartLineUp, LockSimple, Money} from '@phosphor-icons/react';
import React from 'react';
import {arc, E, mix, prog, wobble} from '../../../story/lib/motion';
import {DIV, FACTS} from '../facts';
import {At, Badge, Burst, GLOW, P, S, Snow, T, useT} from '../kit';

const Confetti: React.FC<{at: number; f: number; y: number}> = ({at, f, y}) => {
	const t = f - at;
	if (t < 0 || t > 46) return null;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: 46}).map((_, i) => {
				const a = i * 2.399, v = 13 + ((i * 7) % 11);
				return <rect key={i} x={-9} y={-5} width={18} height={10} rx={2} fill={[P.accent, '#fff', '#7BFF7E', P.accentDeep][i % 4]} opacity={1 - (t / 46) ** 2} transform={`translate(${540 + Math.cos(a) * v * t * 0.9},${y + Math.sin(a) * v * t * 0.8 - 7 * t + 0.42 * t * t}) rotate(${i * 40 + t * 14})`} />;
			})}
		</svg>
	);
};

export const SnowballScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tAdd = cue('L8', 'investing');
	const tAddict = cue('L8', 'addict');
	const tRe = cue('L8', 'reinvested');
	const tPlus = cue('L8', 'another');
	const tNow = cue('L9', undefined, -0.12);
	const t108 = cue('L9', '108', 0.12);
	const tNew = cue('L9', 'and');
	const tWork = cue('L9', 'already');
	const tPay = cue('L9', 'pay');
	const tHow = cue('L10', undefined, -0.12);
	const tInc = cue('L10', 'monthly');
	const tWithout = cue('L10', 'without');
	const tCheck = cue('L10', 'paycheck.');
	const a = 1 - prog(frame, tRe - 6, 7);
	const b = 1 - prog(frame, tNow - 5, 7);
	const c = 1 - prog(frame, tHow - 5, 8);
	const fall = prog(frame, tRe + 5, 12, E.in);
	const eat = prog(frame, tPlus - 9, 9, E.in);
	const [bx, by] = arc(fall, [540, 330], [540, 820], 0);
	const spin = 4 * Math.max(0, frame - tRe) + 120 * eat;
	const roll = s(t108, 'bouncy');
	const up = prog(frame, tNew - 2, 14, E.inOut);
	// loop diagram
	const nodes = [{t: `${DIV} Dividend`, at: tNew + 4, y: 700}, {t: '+1 New Share', at: tWork - 10, y: 940}, {t: 'More Monthly Income', at: tPay, y: 1180}];
	// snowball
	const g = prog(frame, tHow, Math.max(1, tCheck + 6 - tHow), (x) => x);
	const R = mix(46, 215, g);
	const sx = mix(215, 610, g), ground = mix(720, 1130, g);
	return (
		<>
			<Snow glowY={820} strength={1.3} />
			{a > 0 && (
				<>
					<At y={620} s={s(tAdd - 12) * a}><div style={{padding: 44, borderRadius: 70, background: P.paper, border: `4px solid ${P.accent}`, boxShadow: GLOW}}><ChartLineUp size={220} weight="bold" color={P.accent} /></div></At>
					<At y={900} s={s(tAdd, 'snappy') * a}><T size={128}>INVESTING</T></At>
					<At y={1050} s={s(tAddict) * a} r={-3}><T size={156} color={P.accent} style={{textShadow: GLOW}}>ADDICT</T></At>
				</>
			)}
			{frame >= tRe - 4 && b > 0 && (
				<>
					<At y={820} s={s(tRe - 3) * b} r={spin}><ArrowsClockwise size={860} weight="regular" color={P.accent} style={{filter: 'drop-shadow(0 0 34px rgba(0,200,5,.5))'}} /></At>
					<At x={bx} y={by} s={s(tRe) * mix(1, 0.1, eat) * b} z={3}><Badge size={84} solid>{DIV}</Badge></At>
					<At y={820} s={s(tPlus) * b} z={4}><div style={{borderRadius: 70, background: P.bg, border: `7px solid ${P.accent}`, padding: '24px 44px', boxShadow: GLOW, textAlign: 'center'}}><T size={170} color={P.accent}>+1</T><T size={64}>SHARE</T></div></At>
					<Burst at={tPlus + 2} y={820} r={440} n={22} />
				</>
			)}
			{frame >= tNow - 2 && c > 0 && (
				<At y={mix(760, 400, up)} s={s(tNow, 'snappy') * mix(1, 0.5, up) * c}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
						<div style={{display: 'flex', gap: 18}}>
							{['1', '0', '7'].map((d, i) => (
								<div key={i} style={{position: 'relative', width: 230, height: 350, borderRadius: 40, overflow: 'hidden', background: 'linear-gradient(#0C0F11,#1D2327 48%,#101315 52%,#0A0C0E)', border: `5px solid ${roll > 0.2 ? P.accent : P.line}`, boxShadow: roll > 0.2 ? '0 0 60px rgba(0,200,5,.45)' : undefined}}>
									{(i < 2 ? [d] : [d, String(FACTS.sharesAfter.value % 10)]).map((n, j) => (
										<div key={j} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(j - (i < 2 ? 0 : roll)) * 350}px)`}}><T size={300} color={roll > 0.5 ? P.accent : '#fff'}>{n}</T></div>
									))}
								</div>
							))}
						</div>
						<T size={150} ls={6}>SHARES</T>
					</div>
				</At>
			)}
			<Burst at={t108 + 3} y={700} r={470} n={26} /><Confetti at={t108 + 3} f={frame} y={680} />
			{frame >= tNew && c > 0 && (
				<div style={{opacity: c}}>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						{[0, 1].map((i) => <path key={i} d={`M540,${nodes[i].y + 62}V${nodes[i + 1].y - 78}m-22,-20l22,22l22,-22`} fill="none" stroke={P.accent} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={prog(frame, nodes[i + 1].at - 4, 6)} />)}
						<path d="M885,1180H905Q945,1180 945,1140V740Q945,700 905,700H800m26,-26l-26,26l26,26" fill="none" stroke={P.accent} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, tPay + 6, 14, E.inOut)} />
					</svg>
					{nodes.map((n, i) => <At key={i} y={n.y} s={s(n.at) * (1 + 0.05 * Math.max(0, Math.sin((frame - tPay - 14) / 4 - i * 1.4)) * (frame > tPay + 14 ? 1 : 0))}><Badge size={i === 2 ? 54 : 60} solid={i === 1}>{n.t}</Badge></At>)}
				</div>
			)}
			{frame >= tHow - 2 && (
				<>
					<At y={300} s={s(tInc)}><T size={104}>REAL MONTHLY</T></At>
					<At y={420} s={s(tInc + 5)}><T size={132} color={P.accent} style={{textShadow: GLOW}}>INCOME</T></At>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(frame, tHow, 8)}}>
						<path d="M130,650C330,820 440,1080 640,1165S860,1190 950,1190" fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={12} strokeLinecap="round" />
						<g transform={`translate(${sx},${ground - R * 0.82})`}>
							<circle r={R + 10} fill={P.accent} opacity={0.35} />
							<circle r={R} fill="#F4F9F5" />
							<g transform={`rotate(${g * 620})`}>
								<path d={`M${-R * 0.62},${-R * 0.3}A${R * 0.7},${R * 0.7} 0 0 1 ${R * 0.1},${-R * 0.68}`} stroke="#C5D6CB" strokeWidth={R * 0.09} fill="none" strokeLinecap="round" />
								<path d={`M${R * 0.66},${R * 0.24}A${R * 0.7},${R * 0.7} 0 0 1 ${-R * 0.1},${R * 0.7}`} stroke="#C5D6CB" strokeWidth={R * 0.09} fill="none" strokeLinecap="round" />
							</g>
							<text textAnchor="middle" y={R * 0.36} fontFamily="Inter" fontWeight={900} fontSize={R * 1.02} fill={P.accentDeep}>$</text>
						</g>
					</svg>
					<At x={795} y={622 + wobble(frame, 4, 1.4, 6)} s={s(tWithout)} z={3}>
						<div style={{position: 'relative', width: 280, padding: '26px 0', borderRadius: 32, background: P.paper, border: `4px solid ${P.line}`, textAlign: 'center'}}>
							<Money size={110} weight="duotone" color={P.body} /><T size={40}>PAYCHECK</T>
							<div style={{position: 'absolute', right: -26, top: -34, transform: `scale(${s(tCheck - 4)})`, width: 100, height: 100, borderRadius: 50, background: P.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: GLOW}}><LockSimple size={62} weight="fill" color="#041205" /></div>
						</div>
					</At>
					<At y={1330} o={prog(frame, tWithout, 10)}><T size={39} weight={800} color={P.body}>Compounding without touching my paycheck.</T></At>
				</>
			)}
			<S at={tAdd} n="pop" v={0.35} /><S at={tAddict} n="stamp" v={0.35} /><S at={tRe} n="card" v={0.4} /><S at={tPlus - 9} n="whoosh" v={0.4} /><S at={tPlus} n="coin" v={0.5} />
			<S at={tNow} n="whoosh-soft" v={0.4} /><S at={t108} n="click" v={0.6} /><S at={t108 + 4} n="register" v={0.4} />
			{nodes.map((n, i) => <S key={i} at={n.at} n="pop" v={0.3} />)}
			<S at={tInc} n="pop" v={0.35} /><S at={tCheck - 4} n="lock" v={0.45} />
		</>
	);
};
