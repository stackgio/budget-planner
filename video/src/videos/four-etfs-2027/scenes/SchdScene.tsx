import {Buildings, CalendarCheck, Moon} from '@phosphor-icons/react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, mix} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, Bg, Burst, Cam, Card, Flash, G, g, glass, hash, Head, P, Pill, Rings, S, T, useT} from '../kit';

const Coin: React.FC<{size: number}> = ({size}) => (
	<div style={{width: size, height: size, borderRadius: size, background: 'radial-gradient(circle at 35% 28%, #8CFFC4 0%, #00E676 42%, #008A48 100%)', border: `${size * 0.045}px solid #C9FFE2`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${size * 0.08}px ${size * 0.2}px rgba(0,0,0,.5), 0 0 ${size * 0.35}px ${g(0.5)}`}}><T size={size * 0.66} color="#04331C">$</T></div>
);

export const SchdScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const name = c('L13', 'SCHD.', -0.05);
	const want = c('L14');
	const paid = c('L14', 'paid');
	const sleep = c('L14', 'sleep?');
	const holds = c('L15');
	const hund = c('L15', '100');
	const cash = c('L15', 'cash-flowing');
	const wit = c('L15', 'with');
	const track = c('L15', 'massive');
	const div = c('L15', 'dividends.');
	const introOut = pr(want - 0.3, 0.3, E.inOut);
	const sleepOut = pr(holds - 0.12, 0.28, E.in);
	const count = pr(holds + 0.1, hund + 0.42 - holds - 0.1, E.soft);
	const statOut = pr(wit - 0.1, 0.28, E.in);
	const beat = Math.pow(Math.max(0, Math.sin(t * 7.5)), 3);

	return (
		<AbsoluteFill>
			<Bg k={1.3} />
			<Head n={4} ticker="SCHD" at={want - 0.1} />
			<Cam hits={[[0.3, 16], [name + 0.05, 20], [hund + 0.4, 20], [div, 16]]} z={1 + 0.012 * Math.sin(t * 1.4)}>
				{introOut < 1 && (
					<At y={mix(840, 372, introOut)} s={mix(1, 0.2, introOut) * (1 + 0.12 * Math.max(0, 1 - Math.abs(t - name - 0.08) / 0.16))} o={1 - Math.max(0, introOut * 2 - 1)} r={t < name ? Math.sin(t * 34) * 1.6 : 0}>
						<Card w={760} h={620} label={t < name ? '?' : 'SCHD'} size={t < name ? 330 : 236} sub={t < name ? undefined : 'ETF #4'} on={t < name ? 0.6 : 1.6} shine={(t - name - 0.2) / 0.6} />
					</At>
				)}
				<Rings at={name + 0.05} y={840} r={700} />

				{/* paid while you sleep */}
				{t > want - 0.15 && sleepOut < 1 && (
					<div style={{position: 'absolute', inset: 0, opacity: 1 - sleepOut, transform: `scale(${1 + sleepOut * 0.3})`, transformOrigin: '540px 880px'}}>
						{Array.from({length: 26}).map((_, i) => <div key={i} style={{position: 'absolute', left: 60 + hash(i) * 960, top: 480 + hash(i + 50) * 800, width: 8, height: 8, borderRadius: 4, background: '#fff', opacity: (0.2 + 0.6 * Math.abs(Math.sin(t * 2.4 + i))) * pr(want, 0.3)}} />)}
						<Rings at={paid - 0.05} y={900} r={620} n={4} every={0.26} dollar end={holds} />
						<At y={900} s={spr(paid - 0.08, 'bouncy') * (1 + 0.07 * beat)}><Coin size={330} /></At>
						<At x={820} y={600} s={spr(want - 0.05, 'bouncy')} r={-12 + 5 * Math.sin(t * 2)}><Moon size={230} weight="fill" color="#fff" /></At>
						{[0, 1, 2].map((i) => { const q = ((t - sleep + 0.1) * 1.1 - i * 0.25); return q < 0 ? null : <At key={i} x={640 - i * 60 + 16 * Math.sin(t * 4 + i)} y={640 - i * 62} s={spr(sleep - 0.1 + i * 0.12, 'bouncy')}><T size={88 + i * 26}>Z</T></At>; })}
						{[0, 1].map((i) => <At key={i} x={340 + i * 20} y={1210 + i * 112} s={spr(paid + 0.02 + i * 0.3, 'bouncy')}><Pill size={48} icon={CalendarCheck}>DIVIDEND PAID</Pill></At>)}
					</div>
				)}

				{/* ~100 cash-flowing companies */}
				{t > holds - 0.1 && statOut < 1 && (
					<div style={{position: 'absolute', inset: 0, opacity: 1 - statOut, transform: `translateX(${-statOut * 300}px)`}}>
						<Rings at={hund + 0.4} y={690} r={640} n={4} every={0.42} dollar end={wit} />
						<At y={690} s={(0.6 + 0.4 * spr(holds, 'snappy')) * (1 + 0.1 * Math.max(0, 1 - Math.abs(t - hund - 0.44) / 0.14) + 0.02 * beat)}>
							<div style={{...glass(G, 1.5), borderRadius: 70, padding: '26px 70px 38px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
								<T size={270} color={G} glow={1}>~{Math.round(count * FACTS.schd.value)}</T><T size={72}>U.S. COMPANIES</T>
							</div>
						</At>
						{Array.from({length: 100}).map((_, i) => {
							const p = E.back(Math.min(1, Math.max(0, count * 112 - i) / 12));
							return <At key={i} x={113 + (i % 20) * 45} y={1010 + Math.floor(i / 20) * 70 - 12 * Math.max(0, Math.sin(t * 6 - (i % 20) * 0.35))} s={p}><Buildings size={46} weight="fill" color={t > cash && (i * 7 + Math.floor(t * 8)) % 9 === 0 ? '#fff' : G} /></At>;
						})}
						{t > cash && Array.from({length: 14}).map((_, i) => { const q = ((t - cash) * 1.1 + hash(i)) % 1; return t - cash < hash(i) * 0.4 ? null : <At key={i} x={130 + hash(i + 9) * 820} y={mix(1330, 760, q)} o={Math.sin(Math.PI * q)} s={0.9}><Coin size={74} /></At>; })}
					</div>
				)}

				{/* dividend track record */}
				{t > wit - 0.05 && (
					<div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - pr(wit - 0.08, 0.35)) * 500}px)`, opacity: pr(wit - 0.08, 0.2)}}>
						<div style={{...glass(G, 0.7), position: 'absolute', left: 110, top: 500, width: 860, height: 600, borderRadius: 50, boxSizing: 'border-box'}} />
						{Array.from({length: 10}).map((_, i) => {
							const p = spr(track - 0.25 + i * 0.13, 'snappy');
							const h = (110 + i * 34) * p * (1 + 0.03 * Math.sin(t * 8 - i * 0.7));
							return (
								<React.Fragment key={i}>
									<div style={{position: 'absolute', left: 165 + i * 77, bottom: 1920 - 1050, width: 56, height: h, borderRadius: 14, background: `linear-gradient(180deg, #7DFFBC, ${G} 30%, #00994F)`, boxShadow: `0 0 26px ${g(0.35)}`}} />
									<At x={193 + i * 77} y={1050 - h - 36} s={p}><Coin size={50} /></At>
								</React.Fragment>
							);
						})}
						<At x={330} y={575} o={pr(wit + 0.2, 0.2)}><T size={50} color={P.body}>TRACK RECORD</T></At>
						{['MAR', 'JUN', 'SEP', 'DEC'].map((m, i) => {
							const p = spr(track + 0.1 + i * 0.26, 'bouncy');
							return (
								<At key={m} x={210 + i * 220} y={1190} s={p}>
									<div style={{width: 196, height: 134, borderRadius: 26, overflow: 'hidden', border: `4px solid ${G}`, background: P.paper, boxSizing: 'border-box'}}><div style={{background: G, height: 34}} /><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 92}}><T size={62}>{m}</T></div></div>
								</At>
							);
						})}
						<At y={700} x={440} r={-6} s={(1.9 - 0.9 * Math.min(1, spr(div, 'heavy'))) * (1 + 0.02 * Math.sin(t * 9))} o={spr(div, 'heavy') * 3}><div style={{background: G, borderRadius: 30, padding: '18px 40px', boxShadow: '0 30px 70px rgba(0,0,0,.65)'}}><T size={108} color="#04140B">DIVIDENDS</T></div></At>
						<At x={850} y={1076} o={pr(wit + 0.3, 0.3)}><T size={24} color={P.muted} weight={800} ls={3}>ILLUSTRATION</T></At>
						<Burst at={div + 0.08} x={440} y={700} r={480} n={20} />
					</div>
				)}
			</Cam>
			<Flash at={name + 0.03} color={G} k={0.3} />
			<S at={0} n="whoosh" v={0.45} /><S at={0.28} n="thud" v={0.5} /><S at={name} n="impact" v={0.3} /><S at={want - 0.05} n="pop" v={0.35} /><S at={paid - 0.05} n="register" v={0.35} /><S at={paid + 0.32} n="coin" v={0.4} />
			{[0, 1, 2, 3, 4, 5].map((i) => <S key={i} at={holds + 0.2 + i * 0.13} n="tick" v={0.26} />)}<S at={hund + 0.4} n="thud" v={0.5} /><S at={cash + 0.1} n="cash" v={0.35} /><S at={wit - 0.05} n="whoosh-soft" v={0.35} />
			{[0, 2, 4, 6, 8].map((i) => <S key={i} at={track - 0.2 + i * 0.13} n="coin" v={0.24} />)}<S at={div + 0.04} n="stamp" v={0.55} />
		</AbsoluteFill>
	);
};
