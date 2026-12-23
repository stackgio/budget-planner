import {Bed, CarProfile, CheckCircle, Key, LockKey, Snowflake} from '@phosphor-icons/react';
import React from 'react';
import {formatUSD} from '../../../story/components/NumberCounter';
import {E, kf, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, BankCard, Bg, Burst, Chapter, ExampleTag, P, Pill, S, Stamp, T, Tile, useT} from '../kit';

const ICE = '#A9DDF5';

export const DepositScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const t0 = cue('L16');
	const tRent = cue('L16', 'rental', -0.05);
	const tHold = cue('L16', 'holding', -0.05);
	const tHun = cue('L16', 'hundreds', -0.05);
	const tD = cue('L17', undefined, -0.05);
	const tReal = cue('L17', 'real', -0.1);
	const tFz = cue('L17', 'frozen.', -0.1);
	const tC = cue('L18', undefined, -0.05);
	const tJust = cue('L18', 'holds', -0.1);
	const tLim = cue('L18', 'limit.', -0.05);
	const o1 = prog(frame, tD - 5, 9, E.in);
	const fz = prog(frame, tReal, tFz - tReal + 8, E.inOut);
	const up = prog(frame, tC - 4, 14, E.inOut);
	const k = shake(frame, tFz, 14, 12);
	const hold = prog(frame, tJust, 16, E.inOut);
	const {hold: H, limit: L} = FACTS;
	const pct = H.value / L.value;
	return (
		<>
			<Bg glow={frame > tReal && frame < tC ? ICE : P.accent} glowY={frame > tC ? 1050 : 800} />
			<Chapter n={5} lines={['SECURITY', 'DEPOSITS']} icon={Key} end={t0} />
			{o1 < 1 && (
				<div style={{opacity: 1 - o1, transform: `scale(${1 - 0.15 * o1})`, transformOrigin: '540px 860px', position: 'absolute', inset: 0}}>
					<At x={318} y={690 + wobble(frame, 1, 1.4, 9)} s={s(t0 - 2)} r={-4}>
						<div style={{width: 370, height: 480, borderRadius: 40, background: 'linear-gradient(150deg,#F5F7F8,#C8CED3)', padding: 40, boxSizing: 'border-box', position: 'relative'}}>
							<Bed size={150} weight="fill" color="#1B2024" /><T size={56} color="#1B2024" style={{textAlign: 'left', marginTop: 18}}>HOTEL</T><T size={32} color="#5F676E" weight={700} ls={0} style={{textAlign: 'left', marginTop: 6}}>Room key</T>
							<div style={{position: 'absolute', left: 0, right: 0, bottom: 40, height: 54, background: '#1B2024'}} />
						</div>
					</At>
					<At x={762} y={690 + wobble(frame, 2, 1.4, 9)} s={s(tRent)} r={4}>
						<div style={{width: 370, height: 480, borderRadius: 40, background: P.paper, border: `5px solid ${P.line}`, padding: 36, boxSizing: 'border-box'}}>
							<CarProfile size={230} weight="duotone" color={P.ink} /><T size={56} style={{textAlign: 'left', marginTop: 10}}>RENTAL</T><T size={32} color={P.muted} weight={700} ls={0} style={{textAlign: 'left', marginTop: 6}}>Car keys</T>
						</div>
					</At>
					<At y={1160} s={s(tHold)}>
						<div style={{width: 780, borderRadius: 44, background: P.paper, border: `5px solid ${P.line}`, padding: '34px 44px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 22}}><LockKey size={90} weight="duotone" color={P.body} /><T size={46} style={{textAlign: 'left'}}>DEPOSIT<br />HOLD</T></div>
							<T size={130}>{formatUSD(H.value * prog(frame, tHun, 14))}</T>
						</div>
					</At>
				</div>
			)}
			{frame >= tD - 4 && (
				<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x}px,${k.y}px)`}}>
					<At y={mix(780, 545, up)} s={s(tD - 4) * mix(1, 0.56, up)} r={-3} o={mix(1, 0.85, up)}>
						<div style={{position: 'relative'}}>
							<BankCard kind="debit" w={680} />
							<svg width={800} height={560} viewBox="-60 -65 800 560" style={{position: 'absolute', left: -60, top: -65, clipPath: `inset(0 0 ${(1 - fz) * 100}% 0)`}}>
								<path d="M-30,20L40,-38L250,-22L420,-48L640,-30L712,40L700,210L716,370L640,452L430,436L230,462L30,440L-38,360L-22,190Z" fill="rgba(150,214,242,.42)" stroke="#D8F3FF" strokeWidth={7} strokeLinejoin="round" />
								<path d="M40,-38L110,90L-22,190M110,90L330,60L420,-48M330,60L470,190L700,210M470,190L380,330L430,436M380,330L150,310L30,440M150,310L110,90M640,-30L560,80L470,190M380,330L330,60" fill="none" stroke="rgba(230,248,255,.7)" strokeWidth={4} />
								{[60, 180, 300, 430, 560, 650].map((x, i) => <path key={x} d={`M${x - 20},440L${x},${490 + (i % 3) * 0}L${x + 20},440Z`} fill="#CDEEFC" />)}
							</svg>
						</div>
					</At>
					{[0, 1, 2, 3, 4, 5].map((i) => <At key={i} x={150 + i * 156} y={450 + ((frame * (2 + (i % 3)) + i * 170) % 850)} o={fz * (1 - up) * 0.8} r={frame * 2 + i * 40}><Snowflake size={56 + (i % 3) * 20} color={ICE} /></At>)}
					<Stamp p={s(tFz, 'heavy')} y={mix(1140, 770, up)} size={mix(96, 46, up)} color={ICE} rot={-3}>CASH LOCKED</Stamp>
				</div>
			)}
			{frame >= tC - 4 && (
				<>
					<At y={960} x={mix(1500, 320, s(tC - 2, 'snappy'))} r={3}><BankCard kind="credit" w={340} shine={prog(frame, tC + 8, 20)} /></At>
					<At x={735} y={925} o={prog(frame, tC + 4, 8)}><T size={40} weight={800} color={P.body} ls={1}>CREDIT LIMIT</T></At>
					<At x={735} y={1000} o={prog(frame, tC + 4, 8)}><T size={92}>{formatUSD(L.value)}</T></At>
					<At y={1140} s={s(tC + 5, 'snappy')}>
						<div style={{width: 820, height: 86, borderRadius: 43, background: P.line, overflow: 'hidden', display: 'flex', border: `5px solid ${P.line}`, boxSizing: 'border-box'}}>
							<div style={{flex: 1, background: `linear-gradient(90deg,${P.accentDeep},${P.accent})`}} />
							<div style={{width: `${hold * pct * 100}%`, background: 'repeating-linear-gradient(45deg,#E8ECEF 0 16px,#B5BCC2 16px 32px)', borderLeft: hold > 0 ? `6px solid ${P.bg}` : undefined}} />
						</div>
					</At>
					<At x={830} y={1212} o={hold}><T size={34} weight={800} color={P.body} ls={0}>{formatUSD(H.value)} on hold</T></At>
					<At y={1316} s={s(tLim)}><Pill size={56} solid icon={CheckCircle}>YOUR CASH SAFE</Pill></At>
				</>
			)}
			<Burst at={tLim + 2} y={1310} r={430} />
			<ExampleTag x={kf(frame, [tC - 4, tC - 3], [540, 230])} y={kf(frame, [tC - 4, tC - 3], [1340, 1212])} o={frame > tHun && (frame < tD - 4 || frame > tC + 5) ? 1 : 0} />
			<S at={t0} n="pop" /><S at={tRent} n="pop" /><S at={tHold} n="lock" v={0.5} /><S at={tHun} n="tick" v={0.6} />
			<S at={tD - 4} n="whoosh" /><S at={tReal} n="freeze" v={0.6} /><S at={tFz} n="lock" v={0.65} />
			<S at={tC - 4} n="card" v={0.6} /><S at={tJust} n="whoosh-soft" v={0.55} /><S at={tLim} n="chime" v={0.5} />
		</>
	);
};
