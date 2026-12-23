import {CalendarCheck, Car, ChartLineUp, HouseLine, TrendDown, X} from '@phosphor-icons/react';
import React from 'react';
import {E, kf, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, BankCard, Bg, Burst, Chapter, ExampleTag, P, Pill, S, Stamp, T, Tile, useT} from '../kit';

const Gauge: React.FC<{score: number}> = ({score}) => {
	const q = (score - 300) / 550;
	const R = 330;
	const pt = (t: number, r: number) => [400 - Math.cos(t * Math.PI) * r, 400 - Math.sin(t * Math.PI) * r];
	const N = 28;
	const [nx, ny] = pt(q, 236);
	return (
		<svg width={800} height={440} viewBox="0 0 800 440" style={{overflow: 'visible'}}>
			{Array.from({length: N}).map((_, i) => {
				const t = (i + 0.5) / N;
				const [x1, y1] = pt(t, R - 36);
				const [x2, y2] = pt(t, R + 36);
				const on = t <= q;
				return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? (q > 0.7 ? P.accent : '#DADFE3') : P.line} strokeWidth={22} strokeLinecap="round" />;
			})}
			<circle cx={nx} cy={ny} r={16} fill={q > 0.7 ? P.accent : '#fff'} />
		</svg>
	);
};

export const ScoreScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const t0 = cue('L9');
	const tTime = cue('L9', 'time');
	const tLow = cue('L9', 'low');
	const tUp = cue('L9', 'builds', -0.05);
	const tSave = cue('L9', 'save', -0.1);
	const tTh = cue('L9', 'thousands');
	const tCar = cue('L9', 'car', -0.05);
	const tHouse = cue('L9', 'house', -0.05);
	const tDebit = cue('L10', undefined, -0.05);
	const tNo = cue('L10', 'nothing');
	const g = s(t0 - 2, 'heavy');
	const {scoreFrom, scoreTo} = FACTS;
	const score = mix(scoreFrom.value, scoreTo.value, 0.12 * prog(frame, tTime, 14) + 0.13 * prog(frame, tLow, 14) + 0.75 * prog(frame, tUp, 26, E.inOut)) - 340 * (1 - prog(frame, t0, 20));
	const up = prog(frame, tSave - 4, 14, E.inOut);
	const end = prog(frame, tDebit - 5, 10, E.in);
	const good = frame > tUp + 16;
	const k = shake(frame, tNo, 18, 14);
	return (
		<>
			<Bg strength={good ? 1.7 : 1} glowY={700} />
			<Chapter n={3} lines={['BUILDING', 'CREDIT']} icon={ChartLineUp} end={t0} />
			<div style={{opacity: 1 - end, transform: `translateY(${-end * 200}px)`}}>
				<At y={mix(730, 545, up)} s={g * mix(1.05, 0.62, up)}>
					<div style={{position: 'relative', width: 800, height: 440}}>
						<Gauge score={score} />
						<div style={{position: 'absolute', left: 0, right: 0, top: 245}}><T size={176} color={good ? P.accent : P.ink}>{Math.round(score)}</T></div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 440}}><T size={36} weight={800} color={good ? P.accent : P.muted} ls={5}>CREDIT SCORE</T></div>
					</div>
				</At>
				<ExampleTag y={mix(1035, 735, up)} o={frame > t0 ? 1 : 0} />
				<At y={1130} s={s(tTime) * (1 - up)}><Pill size={58} icon={CalendarCheck}>PAID ON TIME</Pill></At>
				<At y={1275} s={s(tLow) * (1 - up)}><Pill size={58} icon={TrendDown}>LOW BALANCE</Pill></At>
				<At x={325} y={955 + wobble(frame, 1, 1.4, 8)} s={s(tCar)} r={-3}><Tile icon={Car} size={340} /></At>
				<At x={755} y={955 + wobble(frame, 2, 1.4, 8)} s={s(tHouse)} r={3}><Tile icon={HouseLine} size={340} /></At>
				<At x={540} y={955} s={frame >= tCar ? 0 : s(tSave)}><T size={160} color={P.accent}>$$$</T></At>
				<Stamp p={s(tTh, 'heavy')} y={1245} size={80} rot={-4}>SAVED THOUSANDS</Stamp>
			</div>
			{frame >= tDebit - 4 && (
				<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x}px,${k.y}px)`}}>
					<At y={kf(s(tDebit - 4, 'bouncy'), [0, 1], [-200, 770], (t) => t)} r={-5}><BankCard kind="debit" w={640} dim={frame > tNo ? 0.5 : 0} /></At>
					<At y={770} s={0.4 + 0.6 * s(tNo, 'heavy')} o={s(tNo, 'heavy') * 2}><X size={560} weight="bold" color={P.danger} /></At>
					<At y={1200} s={s(tNo + 5)}><T size={92}>SCORE: <span style={{color: P.danger}}>+0</span></T></At>
				</div>
			)}
			<Burst at={tUp + 20} y={740} r={440} />
			<S at={tTime} n="pop" /><S at={tLow} n="pop" />
			<S at={tUp} n="whoosh-soft" v={0.6} />
			<S at={tUp + 20} n="chime" v={0.5} />
			<S at={tTh} n="stamp" v={0.55} />
			<S at={tCar} n="pop" /><S at={tHouse} n="pop" />
			<S at={tDebit - 4} n="whoosh" />
			<S at={tNo} n="thud" v={0.65} />
		</>
	);
};
