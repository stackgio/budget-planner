import React from 'react';
import {Airplane, Star} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {TR} from '../timeline';
import {At, Blur, C, Glow, Ring, Rise, Slam, Spark, T, WinTile, clamp, io, mix, osc, pr, shake, spr, useT} from '../kit';

const wave = (t: number, y: number, amp: number, len: number, sp: number) => `M0,1920 L0,${y} ${Array.from({length: 46}, (_, i) => `L${i * 24},${y + Math.sin((i * 24) / len + t * sp) * amp + Math.sin((i * 24) / (len * 0.43) - t * sp * 0.7) * amp * 0.3}`).join(' ')} L1080,1920 Z`;

/** Full-bleed emerald: the contrast cut out of the dark money cards. */
export const Cruise: React.FC = () => {
	const {t, c} = useT();
	const a = c('L8'), f = c('L8', 'first') - 0.05, x = mix(-120, 560, 1 - Math.exp(-(t - a + 0.2) * 2.6)), bob = osc(t, 0.75, 12);
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#0C9A6C 0%, #18BE87 45%, #7FE7C0 68%)'}}>
			<At x={850} y={450} s={spr(t, a - 0.05, 12)}><div style={{width: 190, height: 190, borderRadius: '50%', background: C.ink, boxShadow: '0 0 0 28px rgba(255,255,255,.16), 0 0 0 60px rgba(255,255,255,.09)'}} /></At>
			<Slam at={f - 0.12} y={428} x={272} size={220} color="#fff" from={1.5}>1ST</Slam>
			<Slam at={c('L8', 'cruise') - 0.06} y={626} x={460} size={204} color={C.bg0} from={1.4}>CRUISE</Slam>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<path d={wave(t, 1130, 14, 95, 2.4)} fill="#0B7F5B" />
				<g transform={`translate(${x},${1050 + bob}) rotate(${osc(t, 0.75, 1.6, 1)})`}>
					<path d="M-330,20 L350,20 Q330,120 250,150 L-260,150 Q-320,110 -330,20 Z" fill={C.bg0} /><path d="M-322,52 L343,52 L338,70 L-316,70 Z" fill={C.green} />
					<rect x={-270} y={-50} width={520} height={74} rx={12} fill="#fff" /><rect x={-215} y={-114} width={400} height={68} rx={12} fill="#EAF3EF" /><rect x={-150} y={-168} width={250} height={58} rx={12} fill="#fff" />
					<path d="M-60,-168 L-46,-262 L26,-262 L16,-168 Z" fill={C.bg0} /><rect x={-52} y={-236} width={74} height={20} fill={C.mint} />
					{Array.from({length: 11}, (_, i) => <circle key={i} cx={-236 + i * 45} cy={-12} r={11} fill={C.deep} />)}{Array.from({length: 8}, (_, i) => <rect key={i} x={-190 + i * 46} y={-92} width={26} height={22} rx={5} fill={C.deep} />)}
					{[0, 1, 2].map((i) => { const k = (t * 0.7 + i / 3) % 1; return <circle key={i} cx={-20 - k * 150} cy={-280 - k * 26} r={14 + k * 24} fill="#fff" opacity={(1 - k) * 0.55} />; })}
				</g>
				<path d={wave(t + 2, 1200, 18, 120, -2.9)} fill="#08614A" /><path d={wave(t + 5, 1260, 22, 150, 3.2)} fill="#0A2F26" /><path d={wave(t + 1, 1390, 20, 170, -2.4)} fill={C.bg0} />
			</svg>
		</AbsoluteFill>
	);
};

/** Spreadsheet doors that slide apart over the cut into the cruise. Rendered above the shots. */
export const SheetDoors: React.FC<{cut: number}> = ({cut}) => {
	const {t} = useT();
	const f = (x: number) => io((x - cut + TR / 2) / TR), p = f(t), arrive = io((t - cut + TR / 2 + 0.2) / 0.2);
	if (t < cut - TR / 2 - 0.2 || p >= 1) return null;
	const v = (f(t + 1 / 60) - p) * 180;
	return <>{[0, 1].map((s) => (
		<div key={s} style={{position: 'absolute', left: s * 540, width: 540, top: 0, bottom: 0, overflow: 'hidden', transform: `translateX(${(s ? 1 : -1) * (p + 1 - arrive) * 560}px)`}}>
			<Blur x={v} style={{position: 'absolute', inset: 0}}><div style={{position: 'absolute', inset: 0, background: '#101416', [s ? 'borderLeft' : 'borderRight']: `6px solid ${C.mint}`, backgroundImage: `linear-gradient(${C.hair2} 2px, transparent 2px), linear-gradient(90deg, ${C.hair2} 2px, transparent 2px)`, backgroundSize: '180px 96px'}}>
				{Array.from({length: 40}, (_, i) => <div key={i} style={{position: 'absolute', left: 24 + (i % 3) * 180, top: 36 + Math.floor(i / 3) * 96 * 1.0, width: 60 + ((i * 37) % 70), height: 24, borderRadius: 6, background: i % 4 === 1 ? C.green : C.dim, opacity: 0.6}} />)}
			</div></Blur>
		</div>
	))}</>;
};

export const Passport: React.FC = () => {
	const {t, c} = useT();
	const a = c('L8', 'visited'), h = c('L8', 'new'), p = spr(t, h - 0.05, 30, 0.62), [sx, sy] = shake(t, h + 0.02, 20), k = io((t - a + 0.05) / (h - a));
	const px = (u: number) => mix(190, 890, u), py = (u: number) => 560 - Math.sin(u * Math.PI) * 170;
	return (
		<AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
			<At y={830} r={-2} s={0.86 + 0.14 * spr(t, a - 0.12)}>
				<div style={{width: 900, height: 1010, borderRadius: 48, background: '#F5F7F8', position: 'relative', overflow: 'hidden', boxShadow: '0 50px 110px rgba(0,0,0,.6)'}}>
					<svg width={900} height={1010} style={{position: 'absolute'}}>{Array.from({length: 17}, (_, i) => <ellipse key={i} cx={450} cy={620} rx={60 + i * 42} ry={36 + i * 34} fill="none" stroke="#10B981" strokeOpacity={0.13} strokeWidth={2.5} transform={`rotate(${i * 5} 450 620)`} />)}<line x1={0} x2={900} y1={930} y2={930} stroke="#C9D2D8" strokeWidth={3} /></svg>
					<T size={34} w={600} color="#6B7680" ls={8} style={{position: 'absolute', left: 48, top: 42}}>PASSPORT</T>
					<div style={{position: 'absolute', left: 48, bottom: 26, fontFamily: 'monospace', fontSize: 30, letterSpacing: 6, color: '#98A3AB'}}>{'<<2026<<<<<<<<<<<<<<<<<<<<<<<'}</div>
				</div>
			</At>
			<svg width={1080} height={1920} style={{position: 'absolute'}}><path d={Array.from({length: 41}, (_, i) => `${i ? 'L' : 'M'}${px((i / 40) * k)},${py((i / 40) * k)}`).join(' ')} fill="none" stroke={C.bg0} strokeWidth={7} strokeDasharray="4 20" strokeLinecap="round" /><circle cx={190} cy={560} r={15} fill={C.bg0} /><circle cx={890} cy={560} r={18} fill={C.green} opacity={clamp(k * 5 - 4)} /></svg>
			<At x={px(k)} y={py(k)} r={mix(-10, 95, k) + 35}><Airplane size={96} weight="fill" color={C.bg0} /></At>
			<At y={890} s={mix(2.3, 1, p)} r={-9} o={(t - h + 0.06) * 14}>
				<div style={{border: '14px solid #07835B', borderRadius: 44, padding: 14}}><div style={{border: '5px solid #07835B', borderRadius: 30, padding: '26px 38px 32px', textAlign: 'center'}}>
					<T size={56} w={800} color="#07835B" ls={10}>★ 2026 ★</T><T size={98} w={900} color="#07835B" style={{marginTop: 14}}>NEW COUNTRY</T><T size={98} w={900} color="#07835B" style={{marginTop: 4}}>UNLOCKED</T>
				</div></div>
			</At>
			<Ring at={h + 0.03} y={890} r={700} color="#07835B" />
		</AbsoluteFill>
	);
};

export const SmallWins: React.FC = () => {
	const {t, c} = useT();
	const a = c('L9'), hu = c('L9', 'might'), g = c('L9', 'accomplishment') - 0.05, grow = spr(t, g, 13, 0.62), out = pr(t, g - 0.05, 0.25);
	return (
		<AbsoluteFill style={{perspective: 1600}}>
			<Glow y={960} r={600} o={0.3 * clamp(grow)} />
			{out < 1 && <><At y={mix(520, 440, out)} o={(1 - out) * (t - a) * 10} s={0.9 + 0.1 * spr(t, a - 0.05)}><T size={148} color={C.mute}>NOT HUGE</T></At><At y={680} o={(1 - out) * (t - hu) * 10} s={mix(1.3, 1, spr(t, hu))}><T size={96} color="#7C8791">TO SOME PEOPLE?</T></At></>}
			{t > g && <><Slam at={g} y={420} size={148} from={1.4}>SMALL WINS</Slam><Slam at={c('L9', 'to some') - 0.03} y={562} size={140} color={C.mint} from={1.4}>STILL COUNT.</Slam></>}
			<At y={mix(1060, 985, grow)} s={mix(0.78 - 0.17 * spr(t, c('L9', 'know')) - 0.15 * spr(t, c('L9', 'not')) - 0.14 * spr(t, c('L9', 'huge') - 0.05), 0.84, grow)}>
				<div style={{position: 'relative', width: 832, height: 808}}>
					{[0, 1, 2, 3, 4, 5].map((i) => { const at = g + i * 0.1; return <div key={i} style={{position: 'absolute', left: (i % 2) * 428, top: Math.floor(i / 2) * 276}}><WinTile i={i} open={spr(t, at, 16, 0.75)} pulse={Math.max(0, 1 - Math.abs(t - at - 0.2) * 5)} /></div>; })}
				</div>
			</At>
			<Spark at={c('L9', 'some')} y={960} r0={460} r={860} n={26} />
			{t > c('L9', 'some') && [0, 1, 2, 3].map((i) => <At key={i} x={[110, 975, 100, 985][i]} y={[760, 700, 1230, 1190][i]} s={spr(t, c('L9', 'some') + i * 0.07)} r={osc(t, 0.5, 14, i)}><Star size={70} weight="fill" color={C.mint} /></At>)}
		</AbsoluteFill>
	);
};
