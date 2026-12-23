import {Buildings, Cpu, Factory, Heartbeat, Storefront, Wallet} from '@phosphor-icons/react';
import React from 'react';
import {E, mix, prog, wobble} from '../../../story/lib/motion';
import {At, Bg, CoinStream, P, Pill, S, T, Tile, useT} from '../kit';

const R = 195;
const pt = (deg: number, r = R): [number, number] => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];
const [A, B] = [pt(-62), pt(-18)];
const STOCKS = [[Factory, 300, 640], [Cpu, 420, 572], [Heartbeat, 660, 572], [Storefront, 780, 640]] as const;

export const ExplainScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tCo = cue('L6', 'buy') - 2;
	const tSlice = cue('L6', 'tiny') - 2;
	const tShare = cue('L6', 'share') - 2;
	const tDiv = cue('L7', 'dividend');
	const tEtf = cue('L8', 'ETF') - 4;
	const tBasket = cue('L8', 'basket') - 5;
	const tPay = cue('L8', 'pay') - 2;
	const tMe = cue('L9', 'shares') - 3;
	const why = 1 - prog(frame, tCo - 4, 8);
	const co = s(tCo, 'bouncy');
	const slice = s(tSlice, 'bouncy');
	const toB = prog(frame, tEtf, 18, E.inOut);
	const you = s(tShare - 10, 'snappy');
	const bas = s(tEtf + 4, 'bouncy');
	const stamp = s(tDiv, 'snappy') * (1 - prog(frame, tEtf - 3, 7));
	const got = (at: number) => (frame > at + 16 && frame < at + 55 ? 1 + 0.05 * Math.sin(frame * 0.9) : 1);
	const [sx, sy] = pt(-40, 62 * slice * (1 - toB));
	return (
		<>
			<Bg glowY={680} />
			<At y={760} s={0.8 + 0.2 * s(2)} o={why}><T size={150}>HERE’S <span style={{color: P.accent}}>WHY</span></T></At>
			<At y={320} o={co * (1 - toB)}><T size={66}>1 STOCK = 1 COMPANY</T></At>
			<At y={320} s={0.8 + 0.2 * bas} o={bas}><T size={68}>ETF = <span style={{color: P.accent}}>BASKET OF STOCKS</span></T></At>
			{/* company → slice → drops into the basket */}
			<At x={540} y={mix(630, 545, toB) + wobble(frame, 1, 1, 5)} s={co * mix(1, 0.36, toB)} z={2}>
				<svg width={600} height={520} viewBox="-300 -260 600 520" style={{overflow: 'visible'}}>
					<path d={`M0,0L${B[0]},${B[1]}A${R},${R} 0 1 1 ${A[0]},${A[1]}Z`} fill={P.paper} stroke={P.line} strokeWidth={5} />
					<g transform={`translate(${sx},${sy})`}><path d={`M0,0L${A[0]},${A[1]}A${R},${R} 0 0 1 ${B[0]},${B[1]}Z`} fill={slice > 0.01 ? P.accent : P.paper} stroke={slice > 0.01 ? '#A7F3C2' : P.line} strokeWidth={5} /></g>
				</svg>
				<div style={{position: 'absolute', left: 300 - 125, top: 260 - 55}}><Buildings size={175} weight="duotone" color={P.ink} /></div>
			</At>
			<At x={835} y={665} s={slice * (1 - toB)} z={3}><Pill size={38} solid>YOUR PIECE</Pill></At>
			{STOCKS.map(([I, x, y], i) => {
				const p = s(tBasket + i * 4, 'bouncy');
				return <At key={i} x={x} y={mix(y - 260, y, p) + wobble(frame, i + 3, 1, 5)} o={p * 2} r={(i - 1.5) * 7}><Tile icon={I} size={150} /></At>;
			})}
			<At y={775 + (1 - bas) * 300} o={bas * 2} z={4}>
				<svg width={740} height={250} viewBox="0 0 740 250">
					<path d="M20,20H720L640,220Q636,236 616,236H124Q104,236 100,220Z" fill="#0F2A19" stroke={P.accent} strokeWidth={8} strokeLinejoin="round" />
					{[1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={20 + i * 100} y1={24} x2={100 + i * 77} y2={232} stroke={P.accent} strokeOpacity={0.3} strokeWidth={5} />)}
					<rect x={6} y={6} width={728} height={42} rx={21} fill={P.accent} />
				</svg>
				<div style={{position: 'absolute', inset: '70px 0 0', textAlign: 'center'}}><T size={118}>ETF</T></div>
			</At>
			<CoinStream at={tShare} from={[540, 800]} to={[540, 1170]} bend={70} n={7} gap={5} />
			{[...STOCKS.map(([, x, y]) => [x, y]), [540, 545]].map(([x, y], i) => <CoinStream key={i} at={tPay + i * 3} n={3} gap={9} from={[x, y - 60]} to={[540, 760]} dur={18} size={50} />)}
			<CoinStream at={tMe} from={[540, 890]} to={[540, 1170]} bend={80} n={8} gap={5} />
			<At y={1235} s={you * got(tShare) * got(tMe)} z={7}>
				<div style={{display: 'flex', alignItems: 'center', gap: 28, padding: '18px 44px 18px 22px', borderRadius: 44, background: P.paper, border: `4px solid ${frame > tMe + 14 || (frame > tShare + 14 && frame < tEtf) ? P.accent : P.line}`}}>
					<Tile icon={Wallet} size={128} bg="#0F2A19" /><T size={92}>ME</T>
				</div>
			</At>
			<At y={985} s={1.8 - 0.8 * Math.min(1, stamp)} o={stamp * 2} r={-5} z={9}><Pill size={92} solid>DIVIDEND</Pill></At>
			<S at={0} n="whoosh-soft" /><S at={tCo} n="pop" /><S at={tSlice} n="card" v={0.45} /><S at={tShare + 6} n="coin" v={0.3} /><S at={tDiv} n="stamp" v={0.45} />
			<S at={tEtf} n="whoosh-soft" />{STOCKS.map((_, i) => <S key={i} at={tBasket + i * 4 + 2} n="pop" v={0.28} />)}<S at={tPay + 8} n="coin" v={0.28} /><S at={tMe + 12} n="cash" v={0.35} />
		</>
	);
};
