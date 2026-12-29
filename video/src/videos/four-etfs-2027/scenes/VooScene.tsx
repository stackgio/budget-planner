import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, mix} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, Bg, Burst, Cam, Card, Flash, G, g, glass, hash, Head, Logo, P, Pill, Rings, S, T, useT} from '../kit';
import us from '../us.json';

const W = 975, H = 610, K = 0.96;

/** Jagged but steep climb; illustrative, no axis values. */
const PTS: [number, number][] = [[0, 640], [70, 600], [130, 622], [210, 540], [270, 566], [350, 452], [410, 490], [490, 366], [550, 396], [640, 236], [700, 268], [800, 60]];
const along = (p: number) => {
	const seg = PTS.slice(1).map((q, i) => Math.hypot(q[0] - PTS[i][0], q[1] - PTS[i][1]));
	let d = p * seg.reduce((a, b) => a + b, 0);
	const out: [number, number][] = [PTS[0]];
	let ang = 0;
	for (let i = 0; i < seg.length; i++) {
		const [a, b] = [PTS[i], PTS[i + 1]];
		const k = Math.min(1, d / seg[i]);
		out.push([mix(a[0], b[0], k), mix(a[1], b[1], k)]);
		ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
		d -= seg[i];
		if (d <= 0) break;
	}
	return {pts: out, tip: out[out.length - 1], ang: (ang * 180) / Math.PI};
};

export const VooScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const flipAt = c('L3', 'VOO.', -0.14);
	const map = c('L4');
	const piece = c('L4', 'piece');
	const five = c('L4', '500');
	const inc = c('L4', 'including');
	const eco = c('L5');
	const win = c('L5', 'you');
	const flip = spr(flipAt, 'bouncy') * 180;
	const front = flip < 90;
	const intro = pr(map - 0.32, 0.34, E.inOut);
	const count = pr(piece + 0.1, five + 0.38 - piece - 0.1, E.soft);
	const shown = Math.round(count * FACTS.voo.value);
	const mapOut = pr(inc - 0.12, 0.35, E.inOut);
	const orbIn = spr(inc - 0.02, 'bouncy');
	const orbOut = pr(eco - 0.12, 0.3, E.in);
	const draw = pr(eco + 0.12, win - eco - 0.25, E.inOut);
	const ch = along(Math.max(0.001, draw));
	const line = 'M' + ch.pts.map((p) => p.join(',')).join('L');
	const names = [['nvidia', c('L4', 'Nvidia,'), 'NVIDIA'], ['apple', c('L4', 'Apple,'), 'APPLE'], ['microsoft', c('L4', 'Microsoft.'), 'MICROSOFT']] as const;

	return (
		<AbsoluteFill>
			<Bg k={1.2} />
			<Head n={1} ticker="VOO" at={map - 0.1} />
			<Cam hits={[[flipAt + 0.2, 16], [five + 0.36, 20], [names[0][1], 7], [names[1][1], 7], [names[2][1], 7], [win + 0.12, 18]]} z={1 + 0.012 * Math.sin(t * 1.3)}>
				{/* card flip */}
				{intro < 1 && (
					<At y={mix(820, 372, intro)} r={t < flipAt ? Math.sin(t * 34) * 1.3 * pr(0.25, 0.4) : 0} s={mix(1, 0.2, intro)} o={1 - Math.max(0, intro * 2 - 1)}>
						<div style={{perspective: 1800}}>
							<div style={{transform: `rotateY(${flip}deg)`}}>
								<div style={{transform: front ? undefined : 'scaleX(-1)'}}>
									<Card w={620} h={690} label={front ? '?' : 'VOO'} size={front ? 352 : 236} sub={front ? undefined : 'ETF #1'} on={front ? 0.8 : 1.5} shine={(t - flipAt - 0.45) / 0.6} />
								</div>
							</div>
						</div>
					</At>
				)}
				<Rings at={flipAt + 0.2} y={820} r={640} />

				{/* 500 companies light up the U.S. */}
				{t > map - 0.1 && mapOut < 1 && (
					<At y={775} o={1 - mapOut} s={mix(1, 1.35, mapOut) * (1 + 0.02 * spr(five + 0.36, 'snappy'))}>
						<svg width={W * K} height={H * K} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
							<path d={us.path} fill={g(0.08 + 0.12 * count + 0.05 * Math.sin(t * 6) * count)} stroke={G} strokeWidth={16} opacity={0.18} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(map - 0.05, 0.9, E.inOut)} />
							<path d={us.path} fill="none" stroke={G} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(map - 0.05, 0.9, E.inOut)} />
							{us.dots.slice(0, shown).map(([x, y], i) => {
								const age = count * 500 - i;
								const from = Math.min(1, age / 60);
								return <circle key={i} cx={mix(487, x, E.out(from))} cy={mix(305, y, E.out(from))} r={5.2 + 2.2 * Math.sin(t * 5 + hash(i) * 20)} fill={i % 5 === 0 ? '#fff' : G} />;
							})}
						</svg>
					</At>
				)}
				{/* one share */}
				<At y={800} s={spr(c('L4', 'One'), 'bouncy') * (1 - pr(piece, 0.16, E.in))} r={-5 + 2 * Math.sin(t * 6)}>
					<div style={{...glass(), borderRadius: 36, padding: '36px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}><T size={130}>1 SHARE</T><T size={54} color={G} ls={4}>VOO</T></div>
				</At>
				<Burst at={piece + 0.08} y={800} r={300} />
				<At y={1178} s={(0.6 + 0.4 * spr(piece + 0.1, 'snappy')) * (1 + 0.1 * Math.max(0, 1 - Math.abs(t - five - 0.42) / 0.14))} o={pr(piece + 0.1, 0.12) * (1 - mapOut)}><T size={210} color={G} glow={1}>{shown}</T></At>
				<At y={1312} s={spr(c('L4', 'companies,', -0.5), 'snappy')} o={1 - mapOut}><T size={92}>COMPANIES</T></At>

				{/* orbit */}
				{t > inc - 0.1 && orbOut < 1 && (
					<div style={{position: 'absolute', inset: 0, transformOrigin: '540px 850px', transform: `scale(${1 - 0.7 * orbOut})`, opacity: 1 - orbOut}}>
						<svg width={1080} height={1920} style={{position: 'absolute'}}>
							{[0, 1].map((i) => <ellipse key={i} cx={540} cy={850} rx={(350 - i * 60) * orbIn} ry={(320 - i * 60) * orbIn} fill="none" stroke={G} strokeWidth={i ? 2 : 4} strokeDasharray="14 18" strokeDashoffset={t * (i ? 50 : -70)} opacity={i ? 0.3 : 0.55} />)}
						</svg>
						<At y={850} s={orbIn * (1 + 0.02 * Math.sin(t * 6))}><Card w={330} h={330} label="VOO" size={122} on={1.3} shine={(t - inc - 0.3) % 1.5} /></At>
						{names.map(([k, at, label], i) => {
							const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + (t - inc) * 0.42 - 0.6;
							const p = spr(at - 0.06, 'bouncy');
							return (
								<At key={k} x={540 + Math.cos(a) * 350 * mix(0.3, 1, p)} y={850 + Math.sin(a) * 320 * mix(0.3, 1, p)} s={p} z={5}>
									<div style={{...glass(G, 0.8), width: 196, height: 196, borderRadius: 98, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, boxSizing: 'border-box'}}><Logo name={k} size={86} /><T size={25} ls={1}>{label}</T></div>
								</At>
							);
						})}
					</div>
				)}

				{/* the economy climbs */}
				{t > eco - 0.1 && (
					<div style={{position: 'absolute', left: 130, top: 560, opacity: pr(eco - 0.05, 0.2)}}>
						<svg width={840} height={720} style={{overflow: 'visible'}}>
							{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} x2={820 * pr(eco - 0.05 + i * 0.05, 0.4)} y1={680 - i * 155} y2={680 - i * 155} stroke={P.line} strokeWidth={3} />)}
							<defs><linearGradient id="vfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={G} stopOpacity={0.4} /><stop offset="1" stopColor={G} stopOpacity={0} /></linearGradient></defs>
							<path d={`${line}L${ch.tip[0]},680L0,680Z`} fill="url(#vfill)" />
							<path d={line} fill="none" stroke={G} strokeWidth={34} opacity={0.2} strokeLinejoin="round" strokeLinecap="round" />
							<path d={line} fill="none" stroke={G} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
							<g transform={`translate(${ch.tip[0]},${ch.tip[1]}) rotate(${ch.ang}) scale(${1 + 0.08 * Math.sin(t * 12)})`}><path d="M46,0L-24,-42L-10,0L-24,42Z" fill={G} /></g>
						</svg>
					</div>
				)}
				<At x={390} y={560} s={spr(c('L5', 'American', -0.05), 'bouncy')}><Pill solid size={58}>U.S. ECONOMY</Pill></At>
				<At x={860} y={1290} o={pr(eco + 0.2, 0.3)}><T size={26} color={P.muted} weight={800} ls={3}>ILLUSTRATION</T></At>
				<At x={540} y={960} s={(1.9 - 0.9 * Math.min(1, spr(win, 'heavy'))) * (1 + 0.02 * Math.sin(t * 9))} o={spr(win, 'heavy') * 3} r={-5}>
					<div style={{background: G, borderRadius: 34, padding: '22px 52px', boxShadow: '0 30px 70px rgba(0,0,0,.65)'}}><T size={156} color="#04140B">YOU WIN</T></div>
				</At>
				<Burst at={win + 0.12} y={960} r={520} n={22} />
			</Cam>
			<Flash at={flipAt + 0.18} color={G} k={0.3} />
			<S at={flipAt - 0.05} n="whoosh" v={0.45} /><S at={flipAt + 0.18} n="impact" v={0.35} /><S at={map - 0.3} n="whoosh-soft" v={0.35} /><S at={c('L4', 'One')} n="pop" v={0.45} />
			{Array.from({length: 7}).map((_, i) => <S key={i} at={piece + 0.12 + i * 0.12} n="tick" v={0.28} />)}
			<S at={five + 0.36} n="thud" v={0.5} />{names.map(([k, at]) => <S key={k} at={at - 0.03} n="pop" v={0.45} />)}
			<S at={eco} n="riser" v={0.3} /><S at={win + 0.05} n="register" v={0.35} />
		</AbsoluteFill>
	);
};
