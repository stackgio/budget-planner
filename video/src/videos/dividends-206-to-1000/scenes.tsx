import React from 'react';
import {Img, staticFile} from 'remotion';
import {E, mix} from '../../story/lib/motion';
import {FACTS, SCREENSHOT} from './facts';
import {At, Burst, C, FONT, kick, Move, pr, Sfx, Slam, spr, T, useT} from './kit';

const D26 = FACTS.d2026.value;
const GOAL = FACTS.goal2027.value;
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** Cut points (sec): just ahead of each line. */
export const useCuts = () => {
	const {cue} = useT();
	return {reframe: cue('L2', undefined, -0.1), drip: cue('L3', undefined, -0.18), goal: cue('L4', undefined, -0.14), momentum: cue('L6', undefined, -0.16), cta: cue('L7', undefined, -0.18)};
};

/* ---------------- 1+2: evidence card, banner, reframe ---------------- */
const CW = 800;
const Highlight: React.FC<{p: number; t: number; style: React.CSSProperties}> = ({p, t, style}) => (
	<div style={{position: 'absolute', ...style, borderRadius: 26, border: `7px solid ${C.greenHi}`, background: 'rgba(16,185,129,.13)', boxShadow: `0 0 ${40 + 18 * Math.sin(t * 7)}px rgba(16,185,129,.6)`, transform: `scale(${1.5 - 0.5 * p})`, opacity: Math.min(1, p * 1.6)}} />
);

const Evidence: React.FC<{count: number; lock: number; sweep: number; glow: number; t: number}> = ({count, lock, sweep, glow, t}) => {
	const sh = SCREENSHOT;
	const k = sh ? Math.min(CW / sh.w, 770 / sh.h) : 1;
	const w = sh ? sh.w * k : CW;
	const h = sh ? sh.h * k : 620;
	return (
		<div style={{position: 'relative', width: w, height: h, borderRadius: 44, border: `4px solid rgba(16,185,129,${0.55 + 0.4 * glow})`, boxShadow: `0 50px 90px rgba(0,0,0,.65), 0 0 ${50 + 50 * glow}px rgba(16,185,129,${0.25 + 0.3 * glow})`, background: 'linear-gradient(155deg,#1C2022,#121416 60%,#0F1513)', fontFamily: FONT}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 40, overflow: 'hidden'}}>
				{sh ? <Img src={staticFile(sh.src)} style={{width: w, height: h, display: 'block'}} /> : (
					<>
						<div style={{position: 'absolute', left: 56, top: 54, display: 'flex', alignItems: 'center', gap: 20}}>
							<div style={{width: 62, height: 62, borderRadius: 18, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={40} color="#06231A">$</T></div>
							<T size={44} w={800} ls={-1}>2026 dividends</T>
						</div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 176}}><T size={230} color={C.greenHi}>{usd(count)}</T></div>
						<div style={{position: 'absolute', left: 56, right: 56, top: 478, height: 24, borderRadius: 12, background: '#262B2E'}}><div style={{width: `${(count / GOAL) * 100}%`, height: '100%', borderRadius: 12, background: C.green, boxShadow: '0 0 20px rgba(16,185,129,.7)'}} /></div>
						<div style={{position: 'absolute', left: 56, right: 56, top: 524, display: 'flex', justifyContent: 'space-between'}}><T size={34} w={700} color={C.gray} ls={0}>Received</T><T size={34} w={700} color={C.gray} ls={0}>{`2027 goal ${usd(GOAL)}`}</T></div>
					</>
				)}
				{sweep > 0 && sweep < 1 && <div style={{position: 'absolute', top: -300, bottom: -300, width: 190, left: -350 + sweep * (w + 600), transform: 'rotate(20deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.26),transparent)'}} />}
			</div>
			{lock > 0 && <Highlight p={lock} t={t} style={sh ? {left: sh.box.x * k, top: sh.box.y * k, width: sh.box.w * k, height: sh.box.h * k} : {left: 66, right: 66, top: 160, height: 268}} />}
			{sh && lock > 0 && <div style={{position: 'absolute', right: 34, top: (sh.box.y + sh.box.h / 2) * k - 72, transform: `scale(${lock})`, transformOrigin: '0% 50%', background: C.green, borderRadius: 34, padding: '20px 34px', boxShadow: '0 16px 40px rgba(0,0,0,.6), 0 0 50px rgba(16,185,129,.6)'}}><T size={104} color="#04140E">{usd(count)}</T></div>}
		</div>
	);
};

const Coin: React.FC<{i: number; at: number}> = ({i, at}) => {
	const {t} = useT();
	const u = (t - at - i * 0.09) / 0.62;
	if (u <= 0 || u >= 1) return null;
	const side = i % 2 ? 1 : -1;
	const x = mix(540 + side * 620, 540 + side * 60, E.soft(u));
	const y = mix(1300 - i * 50, 900, u) - Math.sin(u * Math.PI) * 300;
	return <At x={x} y={y} s={1 - u * 0.45} r={u * 300 * side} o={u > 0.85 ? (1 - u) / 0.15 : 1}><div style={{width: 110, height: 110, borderRadius: 60, background: `radial-gradient(circle at 35% 30%,#6EE7B7,${C.green} 55%,#047857)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(0,0,0,.5)'}}><T size={66} color="#04301F">$</T></div></At>;
};

export const HookReframe: React.FC = () => {
	const {t, cue} = useT();
	const k = useCuts();
	const say = cue('L1', '206');
	const fly = (x: number) => spr(x, k.reframe, 200, 24);
	const but = cue('L2', "that's", -0.03);
	const n206 = cue('L2', '206', -0.03);
	const zero = cue('L2', 'have', -0.05);
	const notAt = cue('L2', 'not', -0.05);
	const from = SCREENSHOT ? say - 0.05 : cue('L1', 'investments', 0.3); // each coin that lands adds to the total, which settles on "206"
	const count = D26 * pr(t, from, say + 0.7 - from, E.soft);
	const clockOut = pr(t, zero + 0.55, 0.01);
	const m = fly(t);
	return (
		<Move pose={(x) => ({y: -1500 * pr(x, k.drip - 0.12, 0.34, E.in), s: 1 + 0.05 * pr(x, 0, k.reframe, (v) => v) * (1 - fly(x)) + kick(x, [say, n206, zero])})}>
			{/* card */}
			<Move origin="540px 900px" pose={(x) => ({x: -262 * fly(x), y: -270 * fly(x), s: mix(mix(0.5, 1, spr(x + 0.12, 0, 170, 22)), 0.5, fly(x))})}>
				<At y={900}>
					<div style={{transform: `perspective(1700px) rotateY(${mix(-11, 7, m) + Math.sin(t * 1.1) * 2.5}deg) rotateX(${mix(7, 3, m) + Math.sin(t * 0.8) * 1.5}deg) rotateZ(${mix(-1.5, -3, m)}deg)`}}>
						<Evidence count={count} t={t} lock={spr(t, say - 0.05)} glow={0.5 + 0.5 * Math.sin(t * 5)} sweep={t < 2 ? (t - 0.45) / 0.9 : (t - say - 0.9) / 0.9} />
					</div>
				</At>
			</Move>
			{[0, 1, 2, 3, 4, 5].map((i) => <Coin key={i} i={i} at={cue('L1', 'investments', -0.15)} />)}
			<Burst at={say + 0.72} y={885} r={470} n={20} />
			{/* banner: complete on frame 0 */}
			<Move origin="540px 380px" pose={(x) => ({s: mix(1 + 0.12 * (1 - spr(x + 0.1, 0)), 0.62, fly(x)), y: -28 * fly(x)})}>
				<At y={336}><T size={80}>2026 DIVIDENDS: <span style={{color: C.greenHi}}>{usd(D26)}</span></T></At>
				<At y={430}><T size={80}><svg width={74} height={56} style={{verticalAlign: '2px', marginRight: 18}}><path d="M6,28H64M42,7L65,28L42,49" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>2027 GOAL: <span style={{color: C.greenHi}}>{usd(GOAL)}</span></T></At>
			</Move>
			{/* "not a lot?" gets crossed out */}
			{t < n206 + 0.02 && (
				<Move pose={(x) => ({o: 1 - 0.45 * pr(x, but + 0.1, 0.2)})}>
					<Slam at={notAt} y={960} size={210} color={C.gray}>NOT</Slam>
					<Slam at={cue('L2', 'a', -0.05)} y={1160} size={210} color={C.gray}>A LOT?</Slam>
					<div style={{position: 'absolute', left: 170, top: 1050, width: 740 * pr(t, but, 0.22), height: 24, borderRadius: 8, background: C.white, transform: 'rotate(-9deg)'}} />
				</Move>
			)}
			{t > n206 && t < zero + 0.02 && <Slam at={n206} y={1080} size={370} color={C.greenHi} from={2.1} glow>{usd(D26)}</Slam>}
			<Burst at={n206 + 0.05} y={1080} r={500} n={20} />
			{/* zero extra hours */}
			{t > zero && (
				<>
					<At x={735} y={650} s={spr(t, zero)}>
						<svg width={300} height={300} viewBox="-150 -150 300 300">
							<circle r={130} fill="#15191A" stroke={C.green} strokeWidth={12} />
							{Array.from({length: 12}).map((_, i) => <rect key={i} x={-4} y={-112} width={8} height={i % 3 ? 14 : 24} rx={4} fill={C.gray} transform={`rotate(${i * 30})`} />)}
							<rect x={-7} y={-62} width={14} height={70} rx={7} fill={C.white} transform={`rotate(${-400 * (1 - pr(t, zero, 1.1, E.soft))})`} />
							<rect x={-5} y={-94} width={10} height={102} rx={5} fill={C.greenHi} transform={`rotate(${-1800 * (1 - pr(t, zero, 1.1, E.soft))})`} />
							<circle r={12} fill={C.white} opacity={clockOut ? 1 : 0.9} />
						</svg>
					</At>
					<Slam at={zero} y={960} size={300} from={2.2}>0</Slam>
					<Slam at={zero + 0.14} y={1165} size={122}>EXTRA HOURS</Slam>
					<Slam at={zero + 0.28} y={1288} size={122}>WORKED</Slam>
					<div style={{position: 'absolute', left: 280, top: 1362, width: 520 * pr(t, zero + 0.5, 0.35), height: 18, borderRadius: 9, background: C.green, boxShadow: '0 0 30px rgba(16,185,129,.8)'}} />
					<div style={{position: 'absolute', inset: -400, background: '#fff', opacity: 0.35 * Math.max(0, 1 - (t - zero) / 0.14)}} />
				</>
			)}
			<Sfx at={0} n="whoosh" /><Sfx at={cue('L1', 'investments', 0.35)} n="coin" v={0.25} /><Sfx at={say + 0.6} n="register" v={0.3} />
			<Sfx at={k.reframe} n="whoosh-soft" /><Sfx at={notAt} n="pop" v={0.3} /><Sfx at={n206} n="impact" v={0.3} /><Sfx at={zero} n="thud" v={0.45} /><Sfx at={zero + 0.5} n="whoosh-soft" v={0.3} />
		</Move>
	);
};

/* ---------------- 3: DRIP flywheel ---------------- */
const CX = 540, CY = 860, RX = 288, RY = 300;
const pt = (u: number): [number, number] => [CX + RX * Math.sin(u * 2 * Math.PI), CY - RY * Math.cos(u * 2 * Math.PI)];
const ellipse = (to: number) => Array.from({length: 121}).map((_, i) => { const [x, y] = pt((i / 120) * to); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('');

export const Drip: React.FC = () => {
	const {t, cue, s} = useT();
	const k = useCuts();
	const at = [cue('L3', 'better', -0.1), cue('L3', 'reinvesting', -0.05), cue('L3', 'more', -0.05), cue('L3', 'dividends', -0.05)];
	const close = cue('L3', 'working', -0.1);
	const stops = [at[0], ...at.slice(1), close];
	let P = 0;
	for (let i = 0; i < 4; i++) P += 0.25 * pr(t, stops[i + 1] - 0.5, 0.55, E.inOut);
	const spin = 0.28 * (t - at[0]) + 0.45 * Math.max(0, t - close) ** 1.6;
	const tag = close;
	const shares = mix(FACTS.sharesFrom.value, FACTS.sharesTo.value, pr(t, at[2], k.goal - at[2], (v) => v * v));
	const labels: React.ReactNode[] = ['DIVIDENDS', 'REINVESTED', 'MORE SHARES', <>BIGGER<br />DIVIDENDS</>];
	return (
		<Move pose={(x) => ({y: 1700 * (1 - spr(x, k.drip - 0.02, 170, 24)), s: (1 + 0.05 * pr(x, k.drip, k.goal - k.drip, (v) => v) + kick(x, [...at.slice(1), close], 0.022)) * (1 + 2.6 * pr(x, k.goal - 0.14, 0.26, E.in)), o: 1 - pr(x, k.goal, 0.12)})}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={ellipse(1)} fill="none" stroke="#24292C" strokeWidth={10} />
				{P > 0.001 && <>
					<path d={ellipse(P)} fill="none" stroke={C.green} strokeWidth={34} strokeLinecap="round" opacity={0.16} />
					<path d={ellipse(P)} fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" />
				</>}
				{[0.125, 0.375, 0.625, 0.875].map((u, i) => {
					const o = Math.max(0, Math.min(1, (P - u) * 16));
					const [x, y] = pt(u);
					const [x2, y2] = pt(u + 0.01);
					return <path key={i} d="M-16,-22L16,0L-16,22" fill="none" stroke={C.greenHi} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={o} transform={`translate(${x},${y}) rotate(${(Math.atan2(y2 - y, x2 - x) * 180) / Math.PI})`} />;
				})}
				{Array.from({length: 10}).map((_, i) => {
					const u = (((i / 10 + spin) % 1) + 1) % 1;
					if (u > P - 0.005) return null;
					return [0, 1, 2, 3, 4].map((j) => { const v = u - j * 0.009; if (v < 0) return null; const [x, y] = pt(v); return <circle key={`${i}-${j}`} cx={x} cy={y} r={(j ? 9 : 12) - j} fill={j ? C.greenHi : '#D1FAE5'} opacity={0.95 - j * 0.2} />; });
				})}
			</svg>
			{labels.map((l, i) => {
				const [x, y] = pt(i / 4);
				const p = s(at[i]);
				const hot = t > at[i] && t < at[i] + 0.6;
				return <React.Fragment key={i}><At x={x} y={y} o={0.3 * (1 - p)}><div style={{padding: '22px 30px', borderRadius: 30, background: '#121517', border: '5px solid #3A4046'}}><T size={38} ls={0} color={C.gray} style={{lineHeight: 1.1}}>{l}</T></div></At><At x={x} y={y} s={p}><div style={{padding: '22px 30px', borderRadius: 30, background: hot || i === 3 ? C.green : '#14191A', border: `5px solid ${C.green}`, boxShadow: `0 14px 40px rgba(0,0,0,.6), 0 0 ${hot ? 60 : 24}px rgba(16,185,129,.45)`}}><T size={38} ls={0} color={hot || i === 3 ? '#04140E' : C.white} style={{lineHeight: 1.1}}>{l}</T></div></At></React.Fragment>;
			})}
			<At y={CY} s={s(at[2] + 0.1)}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
					<T size={28} w={800} color={C.gray} ls={4}>SHARES</T><T size={66} color={C.white}>{shares.toFixed(2)}</T><T size={24} w={700} color={C.gray} ls={3}>EXAMPLE</T>
				</div>
			</At>
			<Slam at={at[1]} y={338} size={104}>EVERY PENNY</Slam>
			<Slam at={at[1] + 0.12} y={446} size={104} color={C.greenHi}>REINVESTED</Slam>
			<At y={1318 + 20 * (1 - s(tag))} o={pr(t, tag, 0.2)}><T size={52} w={700} color={C.gray} ls={-0.5}>Money making money</T></At>
			<Sfx at={k.drip - 0.1} n="whoosh" />{at.map((a, i) => <Sfx key={i} at={a} n="pop" v={0.28} />)}<Sfx at={close} n="chime" v={0.22} />
		</Move>
	);
};

/* ---------------- 4: the $1,000 bar ---------------- */
const BASE = 1290, FULL = 725;
const X1 = 300, X2 = 730, BW = 250;
export const Goal: React.FC = () => {
	const {t, cue, s} = useT();
	const k = useCuts();
	const big = k.goal + 0.04; // lands on "For" so the cut never leaves an empty frame
	const land = cue('L4', "I'm", -0.05);
	const ghost = cue('L4', 'big', -0.05);
	const shoot = cue('L4', '1,000', -0.03);
	const badge = cue('L5', 'nearly', -0.03);
	const stack = cue('L5', 'times');
	const h1 = FULL * (D26 / GOAL) * spr(t, land + 0.1);
	const rise = pr(t, shoot, 0.8, E.inOut);
	const val = mix(D26, GOAL, rise);
	const h2 = FULL * (rise > 0 ? val / GOAL : 0) * (1 + 0.025 * Math.sin(Math.max(0, t - shoot - 0.75) * 22) * Math.exp(-Math.max(0, t - shoot - 0.75) * 7) * (t > shoot + 0.75 ? 1 : 0));
	const unit = FULL * (D26 / GOAL);
	const hit = shoot + 0.72;
	const q = t - hit;
	const sh = q > 0 && q < 0.35 ? (1 - q / 0.35) ** 2 * 12 : 0;
	const m = spr(t, land, 190, 24);
	return (
		<Move pose={(x) => ({s: mix(0.35, 1, spr(x, k.goal - 0.02, 220, 24)) * (1 + 0.04 * pr(x, land, k.momentum - land, (v) => v) + kick(x, [hit, badge], 0.035)), o: pr(x, k.goal - 0.02, 0.1), x: Math.sin(x * 90) * sh - 1300 * pr(x, k.momentum - 0.14, 0.3, E.in), y: Math.cos(x * 77) * sh})}>
			{t > land && <>
				<div style={{position: 'absolute', left: 110, top: BASE, width: 830 * pr(t, land, 0.4), height: 8, borderRadius: 4, background: '#3A4046'}} />
				<div style={{position: 'absolute', left: X1 - BW / 2, top: BASE - h1, width: BW, height: h1, borderRadius: '22px 22px 0 0', background: `linear-gradient(180deg,#3F7F6C,${C.slate})`}} />
				<At x={X1} y={BASE - h1 - 62} s={s(land + 0.15)}><T size={96}>{usd(D26)}</T></At>
				<At x={X1} y={BASE + 52} o={pr(t, land + 0.1, 0.2)}><T size={50} w={800} color={C.gray} ls={0}>2026</T></At>
				{t > ghost && <div style={{position: 'absolute', left: X2 - BW / 2, top: BASE - FULL, width: BW, height: FULL, boxSizing: 'border-box', borderRadius: '22px 22px 0 0', border: '5px dashed rgba(16,185,129,.55)', borderBottom: 'none', clipPath: `inset(${100 - 100 * pr(t, ghost, 0.45)}% 0 0 0)`}} />}
				{t > ghost && t < shoot && <At x={X2} y={BASE - FULL / 2} s={s(ghost)}><T size={190} color={C.greenHi}>?</T></At>}
				{h2 > 0 && <div style={{position: 'absolute', left: X2 - BW / 2, top: BASE - h2, width: BW, height: h2, borderRadius: '22px 22px 0 0', background: `linear-gradient(180deg,#6EE7B7,${C.green} 30%,#047857)`, boxShadow: `0 0 ${70 + 25 * Math.sin(t * 6)}px rgba(16,185,129,.75)`}} />}
				{/* $206 blocks stacked inside the goal bar */}
				{[1, 2, 3, 4].map((i) => { const a = stack + (i - 1) * 0.12; return t > a && <React.Fragment key={i}><div style={{position: 'absolute', left: X2 - BW / 2, top: BASE - unit * i - 3, width: BW * pr(t, a, 0.2), height: 6, background: 'rgba(4,20,14,.75)'}} /><At x={X2} y={BASE - unit * (i - 0.5)} s={s(a)}><T size={50} color="#04140E">{usd(D26)}</T></At></React.Fragment>; })}
				{h2 > 0 && <At x={X2} y={BASE - h2 - 100} s={1 + 0.16 * Math.exp(-Math.max(0, q) * 5) * (q > 0 ? 1 : 0)}><T size={mix(96, 138, rise)} color={C.greenHi} style={{textShadow: '0 0 50px rgba(16,185,129,.6)'}}>{usd(val)}</T></At>}
			</>}
			{/* giant 2027 falls into place as the bar's label */}
			{t > big && <At x={mix(540, t > ghost ? mix(X2, X2 - 82, s(ghost)) : X2, m)} y={mix(850, BASE + 52, m)} s={mix(1.8 - 0.8 * spr(t, big), 50 / 370, m)} o={(t - big) / 0.06}><T size={370} color={C.greenHi} ls={mix(-12, 0, m)} style={{textShadow: m > 0.5 ? undefined : '0 0 80px rgba(16,185,129,.5)'}}>2027</T></At>}
			{t > ghost && <At x={X2 + 72} y={BASE + 52} s={s(ghost)}><T size={50} color={C.greenHi} ls={0}>GOAL</T></At>}
			<Burst at={hit} x={X2} y={BASE - FULL - 80} r={290} />
			<At x={318} y={760 + Math.sin(t * 3) * 7} s={spr(t, badge, 260, 14)} r={-4}>
				<div style={{padding: '26px 38px', borderRadius: 60, background: C.green, boxShadow: '0 20px 50px rgba(0,0,0,.5), 0 0 50px rgba(16,185,129,.5)'}}><T size={66} color="#04140E" ls={-1}>NEARLY 5X</T></div>
			</At>
			<Sfx at={k.goal - 0.12} n="whoosh" /><Sfx at={big} n="thud" v={0.4} /><Sfx at={land + 0.1} n="pop" v={0.28} /><Sfx at={shoot} n="whoosh-soft" v={0.45} /><Sfx at={hit} n="register" v={0.32} /><Sfx at={badge} n="pop" v={0.35} />{[0, 1, 2, 3].map((i) => <Sfx key={i} at={stack + i * 0.12} n="tick" v={0.3} />)}
		</Move>
	);
};

/* ---------------- 5: momentum ---------------- */
const LINE: [number, number][] = [[-20, 1330], [90, 1290], [180, 1310], [290, 1200], [380, 1235], [500, 1060], [590, 1095], [710, 890], [800, 920], [920, 690], [1000, 660], [1110, 480]];
export const Momentum: React.FC = () => {
	const {t, cue} = useT();
	const k = useCuts();
	const swap = cue('L6', 'and', -0.06);
	const p = pr(t, k.momentum, k.cta - k.momentum - 0.3, E.soft);
	const d = LINE.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');
	const pulse = kick(t, [cue('L6', 'momentum')], 0.12);
	return (
		<Move pose={(x) => ({x: 1300 * (1 - spr(x, k.momentum - 0.02, 190, 25)), y: -1500 * pr(x, k.cta - 0.12, 0.32, E.in), s: 1 + 0.05 * pr(x, k.momentum, k.cta - k.momentum, (v) => v) + kick(x, [swap])})}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.42}}>
				<defs><linearGradient id="mfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.green} stopOpacity={0.35} /><stop offset="1" stopColor={C.green} stopOpacity={0} /></linearGradient><clipPath id="mclip"><rect x={-20} y={0} width={1130 * p} height={1920} /></clipPath></defs>
				<g clipPath="url(#mclip)"><path d={`${d}L1110,1420L-20,1420Z`} fill="url(#mfill)" /><path d={d} fill="none" stroke={C.green} strokeWidth={36} strokeLinejoin="round" opacity={0.25} /><path d={d} fill="none" stroke={C.greenHi} strokeWidth={11} strokeLinejoin="round" /></g>
			</svg>
			<Move pose={(x) => ({s: 1 - 0.3 * pr(x, swap - 0.08, 0.14, E.in), o: 1 - pr(x, swap - 0.06, 0.12)})}>
				<Slam at={cue('L6', 'Everybody', -0.05)} y={700} size={132}>EVERYBODY</Slam>
				<Slam at={cue('L6', 'starts', -0.05)} y={840} size={132}>STARTS</Slam>
				<Slam at={cue('L6', 'somewhere', -0.05)} y={980} size={132} color={C.greenHi}>SOMEWHERE.</Slam>
			</Move>
			<Move pose={() => ({s: 1 + pulse})}><Slam at={swap} y={690} size={132} color={C.greenHi} glow>MOMENTUM</Slam></Move>
			<Slam at={swap + 0.14} y={845} size={150}>{'>'}</Slam>
			<Slam at={swap + 0.26} y={1000} size={124} color={C.gray}>PERFECTION</Slam>
			<Sfx at={k.momentum - 0.12} n="whoosh" /><Sfx at={swap} n="thud" v={0.4} />
		</Move>
	);
};

/* ---------------- 6: comment CTA ---------------- */
const Field: React.FC<{label: string; on: number; y: number}> = ({label, on, y}) => {
	const {t, s} = useT();
	const a = pr(t, on, 0.25);
	const dashes = Math.min(4, Math.floor(Math.max(0, t - on - 0.15) / 0.11));
	return (
		<At y={y} s={0.9 + 0.1 * s(on)} o={0.35 + 0.65 * a}>
			<div style={{width: 760, height: 190, boxSizing: 'border-box', borderRadius: 34, border: `5px solid ${a > 0.5 ? C.green : C.line}`, background: '#0F1113', boxShadow: a > 0.5 ? '0 0 40px rgba(16,185,129,.28)' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 42px'}}>
				<T size={48} w={800} ls={-1}>{label}</T>
				<div style={{display: 'flex', alignItems: 'center', gap: 6, width: 262}}>
					<T size={66} color={C.greenHi}>$</T>
					{[0, 1, 2, 3].map((i) => <div key={i} style={{width: 36, height: 7, borderRadius: 4, marginTop: 46, background: i < dashes ? C.greenHi : '#33393D'}} />)}
					<div style={{width: 6, height: 66, borderRadius: 3, background: C.white, opacity: a > 0.5 && (t * 2.2) % 1 < 0.55 ? 1 : 0}} />
				</div>
			</div>
		</At>
	);
};
export const Cta: React.FC = () => {
	const {t, cue, s} = useT();
	const k = useCuts();
	const b1 = cue('L7', 'much', -0.05);
	const b2 = cue('L7', "what's", -0.05);
	const fol = cue('L8', 'Follow', -0.05);
	const tr = cue('L8', 'see', -0.05);
	const mark = cue('L8', '1,000', -0.05);
	const w = mix(D26 / GOAL, 1, pr(t, mark, 0.6, E.soft)); // the target, filled as "$1,000 mark" is said
	return (
		<Move pose={(x) => ({y: 1600 * (1 - spr(x, k.cta - 0.04, 170, 24)), s: 1 + 0.03 * pr(x, k.cta, 8, (v) => v) + kick(x, [b2, fol], 0.025)})}>
			<At y={356}><T size={102}>YOUR <span style={{color: C.greenHi}}>NUMBERS?</span></T></At>
			<At y={690}><div style={{width: 850, height: 500, borderRadius: 52, background: 'linear-gradient(160deg,#1B1F21,#131517)', border: `3px solid ${C.line}`, boxShadow: '0 50px 90px rgba(0,0,0,.6)'}} /></At>
			<Field label="2026 Dividends:" on={b1} y={580} />
			<Field label="2027 Goal:" on={b2} y={800} />
			<At y={1130} s={s(b1 + 0.7)} o={1 - pr(t, fol - 0.1, 0.15)}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}><T size={64}>COMMENT YOURS</T><svg width={90} height={110} style={{transform: `translateY(${Math.abs(Math.sin((t - b1) * 4.5)) * 22}px)`}}><path d="M45,8V94M12,62L45,96L78,62" fill="none" stroke={C.greenHi} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
			</At>
			<At y={1040} o={pr(t, tr, 0.2)} s={0.92 + 0.08 * s(tr)}>
				<div style={{width: 800}}>
					<div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 20}}><T size={48}>{usd(D26)}</T><T size={48} color={C.greenHi}>{`${usd(GOAL)}?`}</T></div>
					<div style={{height: 30, borderRadius: 15, background: '#24292C', position: 'relative'}}>
						<div style={{position: 'absolute', inset: 0, width: `${w * 100}%`, borderRadius: 15, background: 'repeating-linear-gradient(115deg,rgba(16,185,129,.55) 0 14px,rgba(16,185,129,.2) 14px 28px)'}} />
						<div style={{position: 'absolute', inset: 0, width: `${(D26 / GOAL) * 100}%`, borderRadius: 15, background: C.green, boxShadow: '0 0 26px rgba(16,185,129,.8)'}} />
					</div>
				</div>
			</At>
			<At y={1270} s={s(fol) * (1 + 0.025 * Math.sin((t - fol) * 6))}>
				<div style={{padding: '40px 46px', borderRadius: 80, background: `linear-gradient(180deg,${C.greenHi},${C.green})`, boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 ${60 + 24 * Math.sin((t - fol) * 6)}px rgba(16,185,129,.6)`}}><T size={54} color="#04140E" ls={-0.5}>FOLLOW FOR $1K JOURNEY</T></div>
			</At>
			<Sfx at={k.cta - 0.1} n="whoosh" /><Sfx at={b1} n="click" v={0.35} /><Sfx at={b2} n="click" v={0.35} /><Sfx at={fol} n="pop" v={0.35} /><Sfx at={mark + 0.3} n="chime" v={0.25} />
		</Move>
	);
};
