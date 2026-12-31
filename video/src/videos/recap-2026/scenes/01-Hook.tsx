import React from 'react';
import {Rewind, VideoCamera} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {At, Blur, C, Card, Glow, Pill, Ring, Rise, Slam, Spark, T, WinTile, clamp, io, mix, osc, pr, shake, spr, useT} from '../kit';

export const Hook: React.FC = () => {
	const {t, c} = useT();
	const hit = 0.07, e = c('L1', 'ends,');
	const [sx, sy] = shake(t, hit, 16), [ex, ey] = shake(t, e, 9);
	const s = mix(1.09, 1, spr(t, -0.01, 22)) * (1 + 0.05 * clamp(t / 2));
	return (
		<AbsoluteFill style={{transform: `translate(${sx + ex}px,${sy + ey}px)`}}>
			<Glow y={760} r={640} o={0.34 * (1 - pr(t, 0.1, 1.6)) + 0.16} />
			<Ring at={hit} y={760} r={800} w={26} /><Spark at={hit} y={760} r0={330} r={800} n={26} />
			<At y={760} s={s}>
				<T size={400} w={900} ls={-14}>2026</T>
				<T size={93} w={900} ls={-1.5} color={C.mint} style={{marginTop: 6}}>ACCOMPLISHMENTS</T>
			</At>
			<At y={1136} s={mix(1.8, 1, spr(t, e - 0.02, 24))} o={(t - e + 0.04) * 16} r={-3}>
				<Pill solid size={66} icon={VideoCamera}>STARTED CREATING</Pill>
			</At>
		</AbsoluteFill>
	);
};

const M = ['DEC', 'NOV', 'OCT', 'SEP', 'AUG', 'JUL', 'JUN', 'MAY', 'APR', 'MAR', 'FEB', 'JAN'];
export const RewindShot: React.FC = () => {
	const {t, c} = useT();
	const a = c('L1', 'I want', 0.05), z = c('L1', 'back', 0.1);
	const f = (x: number) => io((x - a) / (z - a)) * 11, p = f(t), v = (f(t + 1 / 60) - p) * 330;
	const R = 420, L = 2 * Math.PI * R;
	return (
		<AbsoluteFill>
			<Glow y={810} r={560} o={0.16} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<circle cx={540} cy={810} r={R} fill="none" stroke={C.hair} strokeWidth={22} />
				<circle cx={540} cy={810} r={R} fill="none" stroke={C.green} strokeWidth={22} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (p / 11) * 0.985} transform="rotate(-90 540 810)" />
				{M.map((_, i) => { const g = (i / 12) * 6.283; return <line key={i} x1={540 + Math.sin(g) * 350} y1={810 - Math.cos(g) * 350} x2={540 + Math.sin(g) * 374} y2={810 - Math.cos(g) * 374} stroke={C.dim} strokeWidth={5} strokeLinecap="round" />; })}
			</svg>
			<div style={{position: 'absolute', left: 190, width: 700, top: 640, height: 300, overflow: 'hidden'}}>
				<Blur y={v * 0.2} style={{position: 'absolute', left: 0, right: 0, top: -(11 - p) * 300}}>
					{[...M].reverse().map((m) => <T key={m} size={264} w={900} style={{height: 300, lineHeight: '300px'}}>{m}</T>)}
				</Blur>
			</div>
			<At y={1010} o={0.65 + osc(t, 3, 0.35)}><Rewind size={96} weight="fill" color={C.mint} /></At>
			<At y={600}><T size={48} w={700} color={C.mute} ls={5}>2026</T></At>
		</AbsoluteFill>
	);
};

export const Board: React.FC = () => {
	const {t, c} = useT();
	const a = c('L1', 'everything'), k = c('L1', 'accomplished');
	return (
		<AbsoluteFill style={{perspective: 1600}}>
			<Rise at={a - 0.02} y={406} size={104} color={C.ink}>6 WINS <span style={{color: C.mint}}>THIS YEAR</span></Rise>
			{[0, 1, 2, 3, 4, 5].map((i) => {
				const p = spr(t, a - 0.06 + i * 0.07), q = Math.max(0, 1 - Math.abs(t - k - 0.1 - i * 0.07) * 7);
				return <At key={i} x={326 + (i % 2) * 428} y={640 + Math.floor(i / 2) * 276 + (1 - p) * 260} s={0.7 + 0.3 * p} o={p * 2}><WinTile i={i} open={0} pulse={q * 1.6} /></At>;
			})}
		</AbsoluteFill>
	);
};

export const Creator: React.FC = () => {
	const {t, c} = useT();
	const a = c('L2'), s1 = c('L2', 'started') - 0.12, s2 = c('L2', 'content.') - 0.15;
	const p = spr(t, a - 0.06, 15), flash = clamp(1 - Math.abs(t - c('L2', 'started') - 0.02) * 9);
	return (
		<AbsoluteFill style={{perspective: 1500}}>
			<Glow y={700} r={560} o={0.24} /><Ring at={a - 0.05} y={680} r={760} />
			<At y={690} s={0.75 + 0.25 * p}>
				<Card w={860} h={560} r={52} style={{transform: `rotateX(${(1 - p) * 55}deg)`, overflow: 'hidden'}}>
					{[[36, 36, 0], [764, 36, 90], [764, 464, 180], [36, 464, 270]].map(([x, y, r], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 60, height: 60, transform: `rotate(${r}deg)`, borderLeft: `6px solid ${C.mute}`, borderTop: `6px solid ${C.mute}`, borderTopLeftRadius: 16}} />)}
					<div style={{position: 'absolute', left: 118, top: 50, display: 'flex', alignItems: 'center', gap: 16}}><div style={{width: 26, height: 26, borderRadius: 13, background: C.mint, opacity: Math.floor(t * 3) % 2 ? 0.25 : 1}} /><T size={38} w={700} ls={2}>REC</T></div>
					<At x={430} y={225} s={spr(t, a + 0.02)}><VideoCamera size={210} weight="fill" color={C.ink} /></At>
					{Array.from({length: 31}, (_, i) => { const h = 16 + Math.abs(Math.sin(i * 1.7 + t * 9) * Math.sin(i * 0.6 + t * 4.2)) * 118 * pr(t, a + 0.1, 0.4); return <div key={i} style={{position: 'absolute', left: 128 + i * 20, top: 420 - h / 2, width: 10, height: h, borderRadius: 5, background: i / 31 < pr(t, a, c('L2', 'content.', 0.4) - a, (x) => clamp(x)) ? C.green : C.dim}} />; })}
					<AbsoluteFill style={{background: '#fff', opacity: flash * 0.75}} />
				</Card>
			</At>
			<Rise at={s1} y={1070} size={94} color={C.ink}>STARTED CREATING</Rise>
			<Slam at={s2} y={1183} size={136} color={C.mint}>CONTENT</Slam>
			<div style={{position: 'absolute', left: 150, width: 780, top: 1292, display: 'flex', alignItems: 'center', gap: 22}}>
				<T size={42} w={800} color={C.mute}>2026</T>
				<div style={{flex: 1, height: 18, borderRadius: 9, background: C.hair2}}><div style={{width: `${io((t - a) / (c('L2', 'content.', 0.3) - a)) * 100}%`, height: '100%', borderRadius: 9, background: C.green, boxShadow: `0 0 30px ${C.green}`}} /></div>
			</div>
		</AbsoluteFill>
	);
};
