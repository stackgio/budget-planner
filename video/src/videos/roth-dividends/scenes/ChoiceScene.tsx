import {ArrowsClockwise, BowlFood} from '@phosphor-icons/react';
import React from 'react';
import {E, lerp0, mix, prog} from './util';
import {FACTS, usd} from '../facts';
import {At, Bg, lerpBox, NOTIF, P, Pill, Proof, S, T, useT} from '../kit';

const Face: React.FC<{on: string; bg: string; children: React.ReactNode}> = ({on, bg, children}) => (
	<div style={{width: 432, height: 600, borderRadius: 48, background: bg, border: `6px solid ${on}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, boxShadow: '0 30px 70px rgba(0,0,0,.55)', boxSizing: 'border-box'}}>{children}</div>
);

export const ChoiceScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tAmt = cue('L13', '$19.76') - 2;
	const tChip = cue('L13', 'Chipotle') - 8;
	const tBut = cue('L14') - 2;
	const tOn = cue('L14', 'turned') - 2;
	const tZoom = cue('L15') - 5;
	const tShares = cue('L15', 'bought');
	const amt = s(tAmt, 'bouncy');
	const f1 = prog(frame, tChip, 13, E.inOut);
	const f2 = prog(frame, tBut, 14, E.inOut);
	const cross = prog(frame, tBut + 4, 12);
	const on = s(tOn, 'snappy');
	const out = prog(frame, tZoom - 3, 11, E.inOut);
	const card = s(tZoom + 3, 'smooth');
	const z = prog(frame, tZoom + 16, 18, E.inOut);
	const w = (word: string) => s(cue('L14', word) - 2, 'snappy');
	const flip = (p: number, back: React.ReactNode, front: React.ReactNode) => (
		<div style={{perspective: 1600}}><div style={{transform: `rotateY(${p < 0.5 ? p * 180 : (p - 1) * 180}deg)`}}>{p < 0.5 ? back : front}</div></div>
	);
	const q = <Face on={P.line} bg={P.paper}><T size={260} color={P.line}>?</T></Face>;
	const pop = lerp0(s(tAmt), 1);
	return (
		<>
			<Bg glowY={820} />
			{out < 1 && (
				<div style={{position: 'absolute', inset: 0, transform: `translateY(${-out * 500}px)`, opacity: 1 - out}}>
					<At y={350} s={0.7 + 0.3 * amt} o={0.35 + pop}><T size={150} color={P.accent}>{usd(FACTS.divTotal.value)}</T></At>
					<At x={312} y={765} s={s(3, 'snappy') * (1 - 0.06 * cross)} r={-2 * cross}>
						<div style={{filter: `grayscale(${cross}) brightness(${1 - 0.5 * cross})`}}>
							{flip(f1, q, <Face on="#E8A33D" bg="#1E1710"><BowlFood size={210} weight="duotone" color="#F2B661" /><T size={64} style={{whiteSpace: 'pre'}}>{'CHIPOTLE\nBOWL'}</T></Face>)}
						</div>
						<svg width={432} height={600} style={{position: 'absolute', inset: 0}}>
							{[[60, 70, 372, 530], [372, 70, 60, 530]].map((l, i) => { const p = prog(frame, tBut + 4 + i * 5, 8); return p > 0 && <line key={i} x1={l[0]} y1={l[1]} x2={mix(l[0], l[2], p)} y2={mix(l[1], l[3], p)} stroke={P.danger} strokeWidth={24} strokeLinecap="round" />; })}
						</svg>
					</At>
					<At x={768} y={765} s={s(6, 'snappy') * (1 + 0.04 * on)}>
						{flip(f2, q, <Face on={P.accent} bg="#0D2316">
							<div style={{transform: `rotate(${frame * 3}deg)`, display: 'flex'}}><ArrowsClockwise size={190} weight="bold" color={P.accent} /></div>
							<T size={112}>DRIP</T>
							<div style={{width: 190, height: 92, borderRadius: 46, background: on > 0.5 ? P.accent : P.line, position: 'relative'}}><div style={{position: 'absolute', top: 10, left: mix(10, 108, on), width: 72, height: 72, borderRadius: 40, background: '#fff'}} /></div>
						</Face>)}
					</At>
					{([['dividend', 'D', 'IVIDEND', '', '', 1130], ['reinvestment', 'R', 'E', 'I', 'NVESTMENT', 1212], ['plan.', 'P', 'LAN', '', '', 1294]] as const).map(([word, c1, r1, c2, r2, y]) => (
						<div key={word} style={{position: 'absolute', left: 250 + (1 - w(word)) * 60, top: y - 40, opacity: w(word)}}>
							<T size={76}><span style={{color: P.accent}}>{c1}</span>{r1}<span style={{color: P.accent}}>{c2}</span>{r2}</T>
						</div>
					))}
				</div>
			)}
			<At y={320} o={card}><T size={72}>CASH → <span style={{color: P.accent}}>MORE SHARES</span></T></At>
			<At y={655 + (1 - card) * 600} o={card * 2}>
				<Proof {...NOTIF} w={900} crop={lerpBox({x: 0, y: 165, w: 1181, h: 670}, {x: 212, y: 180, w: 915, h: 519.1}, z)} rings={[{box: {x: 385, y: 208, w: 514, h: 62}, p: prog(frame, tZoom + 32, 14)}]} />
			</At>
			{(['VXUS', 'VYM'] as const).map((n, r) => {
				const a = s(tShares - 12 + r * 4, 'snappy');
				return (
					<At key={n} y={1050 + r * 150} o={a} s={0.9 + 0.1 * a}>
						<div style={{width: 890, display: 'flex', alignItems: 'center', gap: 16}}>
							<div style={{width: 210}}><T size={62} style={{textAlign: 'left'}}>{n}</T></div>
							{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: 88, height: 104, borderRadius: 18, background: '#12351F', border: `4px solid ${P.accentDeep}`, boxSizing: 'border-box'}} />)}
							{[0, 1].map((i) => { const p = s(cue('L15', i ? 'shares' : 'more') + r * 4, 'bouncy'); return <div key={i} style={{width: 38, height: 104, borderRadius: 14, background: P.accent, transform: `translateY(${(1 - p) * -120}px) scale(${Math.max(0, p)})`, opacity: Math.min(1, p * 2), boxShadow: '0 0 34px rgba(34,197,94,.7)'}} />; })}
						</div>
					</At>
				);
			})}
			<At y={1325} s={s(cue('L15', 'exact') - 2)} z={5}><Pill size={38} icon={ArrowsClockwise}>SAME ETFs. AUTOMATIC.</Pill></At>
			<S at={tAmt} n="pop" /><S at={tChip} n="card" v={0.45} /><S at={tBut} n="whoosh-soft" /><S at={tBut + 6} n="knock" v={0.4} /><S at={tOn} n="click" v={0.5} />
			<S at={tZoom} n="whoosh" v={0.4} /><S at={tZoom + 33} n="tick" /><S at={cue('L15', 'more')} n="lock" v={0.35} /><S at={cue('L15', 'shares')} n="lock" v={0.35} />
		</>
	);
};
