import React from 'react';
import {Airplane, Briefcase, ChatCircleDots, GraduationCap, Heart, House, Trophy} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {At, C, Glow, Ring, Rise, Slam, Spark, T, clamp, io, mix, osc, pr, spr, useT} from '../kit';

const Bub: React.FC<{w: number; h: number; bg?: string; flip?: boolean; children?: React.ReactNode}> = ({w, h, bg = C.ink, flip, children}) => (
	<div style={{position: 'relative', width: w, height: h, borderRadius: h * 0.3, background: bg, boxShadow: '0 24px 60px rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
		<svg width={h * 0.4} height={h * 0.3} viewBox="0 0 40 30" style={{position: 'absolute', bottom: -h * 0.17, [flip ? 'right' : 'left']: h * 0.26, transform: flip ? 'scaleX(-1)' : undefined}}><path d="M2,0 L36,0 Q20,12 4,29 Q8,14 2,0 Z" fill={bg} /></svg>{children}
	</div>
);
const B = [[House, 290, 800, 330, 0], [GraduationCap, 720, 760, 380, 1], [Briefcase, 300, 1050, 360, 1], [Airplane, 750, 1040, 300, 0], [Heart, 250, 1255, 220, 0], [Trophy, 660, 1262, 290, 1]] as const;
export const Bubbles: React.FC = () => {
	const {t, c} = useT();
	const at = ['Now,', 'know', 'of', 'did', 'pretty', 'things'].map((w) => c('L14', w) - 0.05), q = c('L14', 'probably') - 0.1, g = c('L14', 'bigger') - 0.05, o = pr(t, q, 0.3), G = spr(t, g, 13);
	return (
		<AbsoluteFill>
			<Glow y={930} r={620} o={0.16 + 0.2 * clamp(G)} />
			{o < 1 && <AbsoluteFill style={{opacity: 1 - o, transform: `scale(${1 + o * 0.25})`}}>
				<Rise at={c('L14') - 0.03} y={450} size={150}>YOUR WINS</Rise><Rise at={c('L14', 'pretty') - 0.05} y={580} size={104} color={C.mint}>THIS YEAR</Rise>
				{B.map(([I, x, y, w, f], i) => { const p = spr(t, at[i], 20); return <At key={i} x={x} y={y + osc(t, 0.6, 8, i * 1.4)} s={p + 0.12 * Math.max(0, 1 - Math.abs(t - c('L14', 'this') - i * 0.09) * 6)} r={osc(t, 0.4, 2, i)}><Bub w={w} h={w * 0.56} bg={i % 2 ? C.green : C.ink} flip={!!f}><I size={w * 0.38} weight="fill" color={i % 2 ? '#fff' : C.bg0} /></Bub></At>; })}
			</AbsoluteFill>}
			{t > q && <>
				<At x={250} y={1170} s={spr(t, q + 0.08) * mix(1, 0.8, clamp(G))}><Bub w={270} h={180} bg={C.card2}><T size={64} color={C.mute}>MINE</T></Bub></At>
				<At x={mix(700, 590, G)} y={mix(900, 720, G)} s={spr(t, q + 0.02) * mix(0.5, 1, G)} r={osc(t, 0.6, 1.5)}><Bub w={720} h={500} bg={C.green} flip><div style={{textAlign: 'center'}}><T size={164} w={900} color="#fff">YOURS</T><T size={80} w={800} color="#04130D" style={{marginTop: 14, opacity: clamp((t - g) * 8)}}>EVEN BIGGER</T></div></Bub></At>
				<Ring at={g} x={590} y={720} r={760} />
			</>}
		</AbsoluteFill>
	);
};

export const Comments: React.FC = () => {
	const {t, c} = useT();
	const a = c('L15'), k = c('L15', 'comment') - 0.05, p = spr(t, a - 0.06, 15), beat = 1 + 0.07 * Math.max(0, Math.sin((t - a) * 9)) * clamp((t - a) * 3);
	return (
		<AbsoluteFill>
			<Glow y={720} r={620} o={0.34} />{[0, 0.36, 0.72, 1.08].map((d) => <Ring key={d} at={a + d} y={720} r={620} w={12} d={0.9} />)}
			<At y={720} s={p * beat} r={osc(t, 1.1, 3)}><ChatCircleDots size={520} weight="fill" color={C.green} /></At>
			<Rise at={c('L15', 'let') - 0.04} y={1066} size={112} color={C.ink}>LET ME KNOW</Rise><Slam at={k} y={1196} size={104} color={C.mint} from={1.4}>IN THE COMMENTS</Slam>
		</AbsoluteFill>
	);
};

export const Cta: React.FC = () => {
	const {t, c} = useT();
	const a = c('L16'), one = c('L16', 'one') - 0.05, yr = c('L16', 'year') - 0.35, pd = c('L16', 'proud') - 0.05, p = spr(t, a - 0.08, 14);
	const typed = 'My 2026 win: '.slice(0, Math.floor(clamp((t - yr) / 0.9) * 13)), hl = (at: number) => pr(t, at, 0.3, io);
	const Mark: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => <span style={{backgroundImage: `linear-gradient(${C.mint},${C.mint})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 62%', backgroundSize: `${hl(at) * 100}% 74%`, padding: '0 14px', margin: '0 -8px', borderRadius: 14}}>{children}</span>;
	const pulse = 1 + 0.035 * Math.max(0, Math.sin((t - pd) * 8)) * clamp((t - pd) * 4);
	return (
		<AbsoluteFill>
			<Glow y={800} r={700} o={0.3} />{[0, 0.45, 0.9].map((d) => <Ring key={d} at={pd + d} y={760} r={980} w={14} d={0.9} />)}
			<At y={740} s={(0.8 + 0.2 * p) * pulse} r={mix(-5, 0, p) + osc(t, 0.35, 0.7)}>
				<Bub w={900} h={680} bg={C.ink}>
					<div style={{fontFamily: 'Outfit', fontWeight: 900, fontSize: 116, lineHeight: 1.12, letterSpacing: -3, color: C.bg0, textAlign: 'center', whiteSpace: 'nowrap'}}>
						<div>Drop <Mark at={one}>1 win</Mark></div><div>from <Mark at={yr}>2026</Mark></div><div>you&rsquo;re <Mark at={pd}>proud of</Mark></div>
						<div style={{fontFamily: 'Noto Color Emoji', fontSize: 104, lineHeight: 1.1, marginTop: 14, transform: `translateY(${10 * Math.abs(Math.sin(t * 6))}px)`}}>👇</div>
					</div>
				</Bub>
			</At>
			<At y={1278} s={spr(t, c('L16', 'accomplished') - 0.05)}>
				<div style={{width: 840, height: 122, borderRadius: 61, background: C.card, boxShadow: `inset 0 0 0 3px ${C.green}, 0 20px 60px rgba(0,0,0,.4)`, display: 'flex', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box', gap: 24}}>
					<div style={{width: 78, height: 78, borderRadius: 39, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Trophy size={48} weight="fill" color="#04130D" /></div>
					<div style={{fontFamily: 'Outfit', fontWeight: 600, fontSize: 52, color: C.ink, whiteSpace: 'pre', display: 'flex', alignItems: 'center'}}>{typed}<div style={{width: 6, height: 60, background: C.mint, opacity: Math.floor(t * 2.6) % 2 ? 0.15 : 1}} /></div>
				</div>
			</At>
			<Spark at={pd} y={740} r0={520} r={980} n={26} />
		</AbsoluteFill>
	);
};
