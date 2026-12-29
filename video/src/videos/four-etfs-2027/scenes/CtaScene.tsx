import {BookmarkSimple, ChatCircleDots, Plus} from '@phosphor-icons/react';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, mix} from '../../../story/lib/motion';
import {At, Bg, Burst, Cam, Cursor, Flash, G, g, glass, P, Rings, S, T, useT} from '../kit';

const NAMES = ['VOO', 'VGT', 'VXUS', 'SCHD'];
const LINE: [number, number][] = [[0, 520], [90, 480], [170, 500], [270, 410], [350, 440], [460, 320], [550, 350], [680, 210], [770, 240], [900, 60], [1080, -60]];

export const CtaScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const l19 = c('L19');
	const first = c('L19', 'first?');
	const drop = c('L20');
	const com = c('L20', 'comments,', -0.06);
	const save = c('L20', 'save', -0.04);
	const foll = c('L20', 'follow', -0.05);
	const build = c('L20', 'build');
	const small = pr(drop - 0.2, 0.45, E.inOut);
	const hop = Math.floor((t - l19) / 0.2);
	const sel = t < l19 ? -1 : hop % 4;
	const press = Math.max(0, 1 - Math.abs(t - foll - 0.34) / 0.12);
	const pulse = 0.5 + 0.5 * Math.sin((t - foll) * 5.2);
	const cw = 224, gap = 16;
	const draw = pr(build, 1.7, E.soft);

	return (
		<AbsoluteFill>
			<Bg k={1.3} y={1100} />
			{/* portfolio line, out in the open */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.55}}>
				<path d={'M' + LINE.map(([x, y]) => `${x},${y + 820}`).join('L')} fill="none" stroke={G} strokeWidth={30} opacity={0.18} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinejoin="round" />
				<path d={'M' + LINE.map(([x, y]) => `${x},${y + 820}`).join('L')} fill="none" stroke={G} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinejoin="round" />
			</svg>
			<Cam hits={[[0.45, 12], [com, 8], [save, 8], [foll, 12]]} z={1 + 0.01 * Math.sin(t * 1.5)}>
				<At y={mix(395, 372, small)} s={spr(l19 - 0.05, 'bouncy') * mix(1, 0.85, small)}><T size={98}>WHICH ONE <span style={{color: G}}>FIRST?</span></T></At>

				{/* four split panels → badge row */}
				{NAMES.map((n, i) => {
					const p = spr(0.12 + i * 0.07, 'snappy');
					const white = i % 2 === 0;
					const h = mix(860, 250, small);
					const on = sel === i && t < drop;
					return (
						<At key={n} x={540 + (i - 1.5) * (cw + gap)} y={mix(910, 565, small) + (1 - p) * (i % 2 ? 1500 : -1500)} s={on ? 1.045 : 1} z={on ? 3 : 1}>
							<div style={{width: cw, height: h, borderRadius: 38, background: white ? '#fff' : G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: on ? `0 0 0 10px ${P.bg}, 0 0 0 18px ${white ? G : '#fff'}, 0 0 80px ${g(0.8)}` : '0 24px 50px rgba(0,0,0,.5)'}}>
								<div style={{transform: `rotate(${mix(-90, 0, small)}deg)`}}><T size={mix(n.length > 3 ? 190 : 220, n.length > 3 ? 66 : 76, small)} color="#0B0D0F">{n}</T></div>
							</div>
						</At>
					);
				})}

				{/* comment + save */}
				<At x={298} y={850} s={spr(com, 'bouncy')}>
					<div style={{...glass(G, 0.8), width: 464, height: 264, borderRadius: 46, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, boxSizing: 'border-box'}}>
						<div style={{transform: `rotate(${6 * Math.sin(t * 7)}deg) scale(${1 + 0.05 * Math.sin(t * 9)})`}}><ChatCircleDots size={124} weight="fill" color="#fff" /></div><T size={39}>COMMENT YOUR PICK</T>
					</div>
				</At>
				<At x={782} y={850} s={spr(save, 'bouncy')}>
					<div style={{...glass(G, 1.2), width: 464, height: 264, borderRadius: 46, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, boxSizing: 'border-box'}}>
						<div style={{transform: `translateY(${-22 * Math.abs(Math.sin((t - save) * 5.2))}px)`}}><BookmarkSimple size={124} weight="fill" color={G} /></div><T size={45}>SAVE FOR <span style={{color: G}}>2027</span></T>
					</div>
				</At>
				<Burst at={save + 0.08} x={782} y={850} r={300} />

				{/* follow */}
				<Rings at={foll + 0.34} y={1130} r={560} n={3} every={0.6} />
				<At y={1130} s={spr(foll, 'bouncy') * (1 + 0.035 * pulse - 0.09 * press)} z={5}>
					<div style={{background: G, borderRadius: 90, padding: '40px 100px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: `0 24px 60px rgba(0,0,0,.55), 0 0 ${50 + 50 * pulse}px ${g(0.6)}`}}><Plus size={104} weight="bold" color="#04140B" /><T size={126} color="#04140B">FOLLOW</T></div>
				</At>
				<At x={mix(1000, 800, pr(foll + 0.05, 0.28, E.inOut))} y={mix(1420, 1225, pr(foll + 0.05, 0.28, E.inOut))} o={pr(foll + 0.05, 0.1) * (1 - pr(foll + 0.75, 0.25))} s={1 - 0.15 * press} z={6}><Cursor size={140} /></At>
				<At y={1310} s={spr(c('L20', 'portfolio'), 'snappy')}><T size={66}>@stackwithgio</T></At>
			</Cam>
			<Flash at={foll + 0.34} color={G} k={0.18} />
			<S at={0} n="whoosh" v={0.45} />{[0, 1, 2, 3].map((i) => <S key={i} at={0.25 + i * 0.07} n="thud" v={0.25} />)}
			{[1, 2, 3, 4, 5].map((i) => <S key={i} at={l19 + i * 0.2} n="tick" v={0.35} />)}<S at={first} n="pop" v={0.35} /><S at={drop - 0.2} n="whoosh-soft" v={0.35} />
			<S at={com} n="pop" v={0.45} /><S at={save} n="pop" v={0.45} /><S at={foll} n="pop" v={0.45} /><S at={foll + 0.34} n="click" v={0.7} /><S at={c('L20', 'open.', 0.35)} n="chime" v={0.4} />
		</AbsoluteFill>
	);
};
