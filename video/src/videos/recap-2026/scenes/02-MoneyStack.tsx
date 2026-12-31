import React from 'react';
import {ArrowUpRight, CheckCircle, Coin, LockSimple, ShieldCheck, Umbrella} from '@phosphor-icons/react';
import {AbsoluteFill} from 'remotion';
import {At, Blur, C, Card, Glow, Odometer, Pill, Ring, Rise, Slam, Spark, T, clamp, io, mix, osc, out, pr, shake, spr, useT} from '../kit';
import {FACTS} from '../facts';

export const Invested: React.FC = () => {
	const {t, c} = useT();
	const a = c('L3', 'invested', 0.22), z = c('L3', '$10,000.', 0.42);
	const val = (x: number) => { const k = clamp((x - a) / (z - a)); return FACTS.invested.value * (k < 1 ? 1 - (1 - k) ** 1.8 : 1); };
	const v = val(t), g = spr(t, z), [sx, sy] = shake(t, z, 9);
	return (
		<AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
			<Glow y={640} r={620} o={0.1 + 0.42 * clamp(g) - 0.14 * pr(t, z, 1)} /><Ring at={z} y={640} r={820} /><Spark at={z} y={640} r0={360} r={760} n={24} />
			<At y={620} s={0.92 + 0.08 * spr(t, a - 0.2) + 0.05 * clamp(g)}>
				<Odometer value={v} digits={5} size={226} prefix="$" comma color={t >= z ? C.mint : C.ink} vel={clamp((val(t + 1 / 60) - v) / 90)} />
			</At>
			<Rise at={c('L3', 'invested') - 0.04} y={810} size={150}>INVESTED</Rise>
			{Array.from({length: 10}, (_, i) => {
				const at = a + (z - a) * (1 - (1 - (i + 1) / 10) ** (1 / 1.8)) - 0.06, p = spr(t, at, 24), row = Math.floor(i / 5);
				return (
					<At key={i} x={204 + (i % 5) * 168} y={1246 - row * 126 - (1 - p) * 360} o={(t - at) * 18}>
						<div style={{width: 152, height: 108, borderRadius: 18, background: 'linear-gradient(150deg,#159E72,#0A5E45)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.18), 0 16px 30px rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
							<div style={{position: 'absolute', left: 56, width: 40, top: 0, bottom: 0, background: 'rgba(255,255,255,.13)'}} /><T size={46} w={900}>$1K</T>
						</div>
					</At>
				);
			})}
		</AbsoluteFill>
	);
};

export const Roth: React.FC = () => {
	const {t, c} = useT();
	const f = c('L4', 'Roth') - 0.06, st = c('L4', 'started'), rot = 180 * spr(t, f, 13, 0.62), front = rot > 90;
	const D = 520;
	return (
		<AbsoluteFill style={{perspective: 1700}}>
			<Glow y={690} o={front ? 0.34 : 0.08} /><Ring at={f + 0.12} y={690} r={620} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}><circle cx={540} cy={690} r={300} fill="none" stroke={C.hair2} strokeWidth={4} strokeDasharray="4 22" strokeLinecap="round" transform={`rotate(${t * 26} 540 690)`} /></svg>
			<At y={690} s={0.8 + 0.2 * spr(t, c('L4') - 0.05)}>
				<div style={{width: D, height: D, borderRadius: '50%', transform: `rotateY(${rot}deg)`, background: front ? 'radial-gradient(circle at 65% 25%, #2BD79C, #0C8F65 60%, #076247)' : `radial-gradient(circle at 35% 25%, #2A3036, ${C.card})`, boxShadow: `inset 0 0 0 10px ${front ? 'rgba(255,255,255,.22)' : C.hair}, 0 40px 90px rgba(0,0,0,.5)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{transform: front ? 'scaleX(-1)' : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
						{front ? <><ShieldCheck size={150} weight="fill" color="#fff" /><T size={96} w={900} color="#fff">ROTH IRA</T></> : <LockSimple size={220} weight="fill" color={C.dim} />}
					</div>
				</div>
			</At>
			{[0, 1, 2, 3, 4].map((i) => {
				const at = st + 0.02 + i * 0.2, k = (t - at) / 0.44;
				if (k < 0 || k > 1) return null;
				const x0 = i % 2 ? 1010 : 70, e = io(k), x = mix(x0, 540, e), y = mix(1180, 690, e) - Math.sin(k * Math.PI) * 330;
				return <At key={i} x={x} y={y} s={mix(1, 0.45, e)} r={k * 300}><Coin size={150} weight="fill" color={C.mint} /></At>;
			})}
			{t < st - 0.05 ? <Slam at={c('L4', 'IRA', 0.02)} y={1095} size={168}>OPENED</Slam> : <Rise at={st - 0.05} y={1095} size={128} color={C.mint}>+ INVESTING</Rise>}
			<At x={540} y={1262} s={spr(t, c('L4', 'IRA', 0.2))}><Pill size={44} icon={CheckCircle}>TAX-ADVANTAGED</Pill></At>
		</AbsoluteFill>
	);
};

export const Control: React.FC = () => {
	const {t, c} = useT();
	const f = c('L5', 'responsible', 0.08), p = spr(t, f, 17), on = t > f + 0.05;
	return (
		<AbsoluteFill>
			<Glow y={720} o={0.32 * clamp(p)} /><Ring at={f + 0.12} y={720} r={680} />
			<Rise at={c('L5') - 0.04} y={470} size={96} color={C.mute} w={700}>MY MONEY</Rise>
			<At y={720} s={0.75 + 0.25 * spr(t, c('L5') - 0.05)}>
				<div style={{width: 640, height: 300, borderRadius: 150, background: on ? C.green : '#23292E', boxShadow: `inset 0 0 0 2px ${C.hair2}, inset 0 16px 40px rgba(0,0,0,.3)`, position: 'relative'}}>
					<div style={{position: 'absolute', top: 26, left: mix(26, 366, p), width: 248, height: 248, borderRadius: '50%', background: C.ink, boxShadow: '0 16px 40px rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						{on ? <CheckCircle size={170} weight="fill" color={C.green} /> : <div style={{width: 90, height: 18, borderRadius: 9, background: C.dim}} />}
					</div>
				</div>
			</At>
			{on ? <><Slam at={f + 0.04} y={1010} size={170} color={C.mint}>MORE</Slam><Slam at={f + 0.14} y={1152} size={126}>RESPONSIBLE</Slam></> : <Rise at={c('L5') + 0.06} y={1040} size={96} color="#7C8791">ON AUTOPILOT</Rise>}
		</AbsoluteFill>
	);
};

export const Fund: React.FC = () => {
	const {t, c} = useT();
	const a = c('L5', 'built') - 0.05, z = c('L5', 'fund.', -0.12), k = io((t - a) / (z - a)) ** 0.8, W = 560, H = 580;
	const top = H * (1 - k * 0.93), wave = (ph: number, amp: number) => `M0,${H} L0,${top} ${Array.from({length: 29}, (_, i) => `L${(i * W) / 28},${top + Math.sin(i * 0.45 + t * 8 + ph) * amp * (0.35 + 0.65 * Math.sin(Math.PI * clamp(k)))}`).join(' ')} L${W},${H} Z`;
	const done = t >= z;
	return (
		<AbsoluteFill>
			<Glow y={700} o={0.12 + 0.28 * k} /><Ring at={z} y={700} r={720} /><Spark at={z} y={700} r0={330} r={620} />
			<At y={700} s={0.85 + 0.15 * spr(t, a - 0.08) + 0.03 * spr(t, z)}>
				<div style={{width: W, height: H, borderRadius: 110, overflow: 'hidden', position: 'relative', background: '#111517', boxShadow: `0 0 0 10px ${done ? C.mint : '#2A3136'}, 0 40px 90px rgba(0,0,0,.5)`}}>
					<svg width={W} height={H} style={{position: 'absolute'}}><path d={wave(2, 20)} fill="#0A6B4E" /><path d={wave(0, 15)} fill={C.green} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={90 + i * 78} cy={H - ((t * 330 + i * 133) % (H * k + 1))} r={7 + (i % 3) * 5} fill="rgba(255,255,255,.25)" />)}</svg>
					<At x={W / 2} y={185}><Umbrella size={150} weight="fill" color="#fff" /></At>
					<At x={W / 2} y={385}><Odometer value={Math.round(k * 100)} digits={3} size={176} suffix="%" color="#fff" /></At>
				</div>
			</At>
			<Rise at={a + 0.1} y={1110} size={98}>EMERGENCY FUND</Rise>
			<Slam at={z - 0.08} y={1248} size={164} color={C.mint}>BUILT</Slam>
		</AbsoluteFill>
	);
};

export const Dividends: React.FC = () => {
	const {t, c} = useT();
	const hits = [c('L6', 'started'), c('L6', 'receiving'), c('L6', 'dividends'), c('L6', 'investment.')].map((x) => x - 0.04);
	return (
		<AbsoluteFill>
			<Glow y={860} o={0.2} />
			<Slam at={c('L6') - 0.02} y={450} size={158}>DIVIDENDS</Slam>
			<Rise at={c('L6', 'started') - 0.05} y={582} size={104} color={C.mint}>ROLLING IN</Rise>
			<div style={{position: 'absolute', left: 0, right: 0, top: 660, height: 680, overflow: 'hidden', maskImage: 'linear-gradient(#000 82%, transparent)'}}>
				{hits.map((h, i) => {
					const p = spr(t, h, 18), push = hits.slice(i + 1).reduce((s, x) => s + spr(t, x, 18), 0), v = spr(t + 1 / 60, h, 18) - p;
					return (
						<At key={i} y={mix(-160, 100, p) + push * 174} o={(t - h) * 14}>
							<Blur y={v * 120}>
								<Card w={820} h={152} r={40} border={push < 0.5 ? 'rgba(52,211,153,.5)' : C.hair} style={{display: 'flex', alignItems: 'center', padding: '0 34px', gap: 28}}>
									<div style={{transform: `rotateY(${(1 - p) * 540}deg)`}}><Coin size={92} weight="fill" color={C.mint} /></div>
									<div style={{flex: 1}}><T size={50} w={700} style={{textAlign: 'left'}}>Dividend</T><T size={33} w={500} color={C.mute} ls={0} style={{textAlign: 'left', marginTop: 10}}>paid to me</T></div>
									<T size={76} w={900} color={C.mint}>+ $</T>
								</Card>
							</Blur>
						</At>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

export const Compounding: React.FC = () => {
	const {t, c} = useT();
	const a = c('L7') - 0.02, h = c('L7', 'hey,') - 0.05, z = c('L7', 'there.', 0.12);
	const k = 0.16 * pr(t, a, 0.7) + 0.84 * io((t - h) / (z - h)), X = (u: number) => 130 + u * 800, Y = (u: number) => 1290 - (Math.exp(u * 3.4) - 1) / (Math.exp(3.4) - 1) * 640;
	const pts = Array.from({length: 61}, (_, i) => (i / 60) * k), d = pts.map((u, i) => `${i ? 'L' : 'M'}${X(u)},${Y(u)}`).join(' ');
	const go = t > h;
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<defs><linearGradient id="cmp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.green} stopOpacity=".5" /><stop offset="1" stopColor={C.green} stopOpacity="0" /></linearGradient></defs>
				{[0, 1, 2, 3].map((i) => <line key={i} x1={130} x2={950} y1={1290 - i * 200} y2={1290 - i * 200} stroke={C.hair} strokeWidth={2} />)}
				<path d={Array.from({length: 61}, (_, i) => `${i ? 'L' : 'M'}${X(i / 60)},${Y(i / 60)}`).join(' ')} fill="none" stroke={C.dim} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" opacity={pr(t, a, 0.6)} />
				<path d={`${d} L${X(k)},1290 L130,1290 Z`} fill="url(#cmp)" /><path d={d} fill="none" stroke={C.mint} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			<Glow x={X(k)} y={Y(k)} r={230} o={0.55} />
			<At x={X(k)} y={Y(k)} s={1 + osc(t, 2.4, 0.06)}><Coin size={mix(88, 168, clamp(k))} weight="fill" color={C.ink} /></At>
			{!go ? <><Rise at={a} y={480} size={132}>NOT HUGE</Rise><Rise at={a + 0.12} y={612} size={132} color={C.mute}>YET</Rise></> : <><Slam at={h + 0.08} y={470} size={112} color={C.mint} from={1.35}>COMPOUNDING</Slam><At x={350} y={600} s={spr(t, c("L7", "getting"))}><Pill size={42} icon={ArrowUpRight}>GETTING THERE</Pill></At></>}
			<At x={840} y={1322} o={0.8}><T size={26} w={500} color={C.mute} ls={1}>Illustration</T></At>
		</AbsoluteFill>
	);
};
