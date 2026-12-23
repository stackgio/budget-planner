import {Bank, Check, CursorClick, Plus} from '@phosphor-icons/react';
import React from 'react';
import {Coin} from '../../../story/components/Money';
import {arc, E, kf, prog, shake, wobble} from '../../../story/lib/motion';
import {BrandLogo} from '../../../story/components/Chrome';
import {At, Bg, Burst, P, S, T, useT} from '../kit';

export const OutroScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tStop = cue('L22', 'stop', -0.05);
	const tWin = cue('L22', 'win');
	const tMake = cue('L22', 'make', -0.1);
	const tWork = cue('L22', 'work', -0.05);
	const tHit = cue('L22', 'hit', -0.15);
	const tFol = cue('L22', 'follow.', 0.12);
	const tPost = cue('L23', undefined, -0.05);
	const tAt = cue('L23', -1, -0.05);
	const o1 = prog(frame, tMake - 6, 9, E.in);
	const o2 = prog(frame, tHit - 5, 8, E.in);
	const k = shake(frame, tWin, 18, 14);
	const press = frame >= tFol && frame < tFol + 5 ? 0.9 : 1;
	const done = frame >= tFol + 3;
	const again = frame > tAt ? 1 + 0.035 * Math.sin((frame - tAt) / 4) : 1;
	return (
		<>
			<Bg strength={1.8} glowY={820} />
			{o1 < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - o1, transform: `translate(${k.x}px,${k.y}px)`}}>
					<At y={330} s={s(tStop)}><T size={108}>STOP LETTING</T></At>
					<At y={450} s={s(tStop + 4)}><T size={108}>BANKS WIN</T></At>
					<At y={870 + prog(frame, tWin, 12, E.in) * 60} s={s(4)} r={frame > tWin ? 14 * s(tWin) : wobble(frame, 2, 1.4, 2)}><Bank size={600} weight="duotone" color={frame > tWin ? '#6D747B' : '#E4E8EB'} /></At>
					<At y={870}><div style={{width: 760 * prog(frame, tWin, 7), height: 34, borderRadius: 17, background: P.accent, transform: 'rotate(-24deg)'}} /></At>
				</div>
			)}
			{frame >= tMake - 3 && o2 < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - o2}}>
					<At y={330} s={s(tMake)}><T size={96}>MAKE YOUR MONEY</T></At>
					<At y={460} s={s(tWork)}><T size={120} color={P.accent}>WORK FOR YOU</T></At>
					{[0, 1, 2, 3, 4].map((i) => { const h = (150 + i * 125) * s(tMake + 2 + i * 4, 'bouncy'); return <div key={i} style={{position: 'absolute', left: 172 + i * 152, width: 126, bottom: 1920 - 1300, height: h, borderRadius: '26px 26px 8px 8px', background: `linear-gradient(180deg,${P.accent},${P.accentDeep})`, opacity: 0.55 + i * 0.11}} />; })}
					{[0, 1, 2, 3, 4].map((i) => { const p = prog(frame, tMake + 6 + i * 4, 20, E.inOut); const [x, y] = arc(p, [60, 1300], [235 + i * 152, 1300 - 150 - i * 125 - 55], 240); return p > 0 ? <Coin key={i} size={96} spin={p * 9} style={{left: x, top: y}} /> : null; })}
				</div>
			)}
			{frame >= tHit - 3 && (
				<>
					<At y={kf(s(tPost, 'snappy'), [0, 1], [560, 470], (t) => t)} s={s(tHit - 2)}><div style={{width: 230, height: 230, borderRadius: 64, background: P.paper, border: `6px solid ${P.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${wobble(frame, 2, 1.5, 4)}deg)`}}><BrandLogo size={132} ink="#fff" accent={P.accent} /></div></At>
					<At y={680} s={1.4 - 0.4 * s(tPost, 'heavy')} o={s(tPost, 'heavy') * 2}><T size={106}>STACK WITH GIO</T></At>
					<At y={772}><div style={{width: 760 * prog(frame, tPost + 4, 16, E.inOut), height: 16, borderRadius: 8, background: P.accent}} /></At>
					<At y={875} s={frame >= tAt ? 1 + 0.12 * (1 - prog(frame, tAt, 12)) : 1} o={prog(frame, tPost + 8, 8)}><T size={76} color={P.accent}>@stackwithgio</T></At>
					<At y={kf(s(tPost, 'snappy'), [0, 1], [880, 1095], (t) => t)} s={s(tHit) * press * again}>
						<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, width: 770, height: 172, borderRadius: 86, background: done ? '#fff' : P.accent, boxShadow: `0 0 ${70 + 25 * Math.sin(frame / 5)}px rgba(23,213,130,.5)`}}>
							{done ? <Check size={84} weight="bold" color={P.accentDeep} /> : <Plus size={84} weight="bold" color="#06150D" />}
							<T size={84} color={done ? P.accentDeep : '#06150D'}>{done ? 'FOLLOWING' : 'FOLLOW'}</T>
						</div>
					</At>
					<At x={kf(frame, [tHit, tFol], [900, 760])} y={kf(frame, [tHit, tFol], [1290, 960])} o={1 - prog(frame, tFol + 12, 7)} s={press} z={5}><CursorClick size={150} weight="fill" color="#fff" /></At>
					<Burst at={tFol + 2} y={880} r={430} n={20} />
				</>
			)}
			<S at={0} n="whoosh" /><S at={tStop} n="pop" /><S at={tWin} n="thud" v={0.6} />
			<S at={tMake - 3} n="whoosh-soft" />{[0, 1, 2, 3, 4].map((i) => <S key={i} at={tMake + 24 + i * 4} n="coin" v={0.25} />)}
			<S at={tHit - 2} n="whoosh" v={0.4} /><S at={tFol} n="click" v={0.8} /><S at={tFol + 3} n="chime" v={0.5} />
			<S at={tPost} n="pop" /><S at={tAt} n="pop" v={0.4} />
		</>
	);
};
