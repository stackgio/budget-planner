import React from 'react';
import {useCurrentFrame} from 'remotion';
import {
	BookmarkIcon, C, CheckIcon, ease, easeInOut, FONT, Kicker, lerp, mixColor, Pill, rand, sec, Spark, spr, W, WarnIcon,
} from './kit';

// All cue frames are absolute and come from the voiceover's word timestamps (words.json).
export const CUE = {
	s1: 0, stock: sec(1.82), doThis: sec(2.56),
	s2: sec(3.95), eggs: sec(5.5), scandal: sec(8.26), crash: sec(8.9), money: sec(9.8), hit: sec(10.54),
	s3: sec(11.2), flips: sec(12.28), bundling: sec(13.02), single: sec(15.02),
	s4: sec(16.2), click: sec(19.0), apple: sec(20.2), msft: sec(20.8), amzn: sec(21.7), five: sec(22.48), biz: sec(24.18),
	s5: sec(24.95), struggle: sec(26.2), hundreds: sec(27.02), carry: sec(28.12), time: sec(28.78),
	s6: sec(29.5), save: sec(29.78),
};

// =========================================================================
// Beat 1 — Hook
// =========================================================================
const StockCard: React.FC<{x: number; label: string; i: number; slash: number}> = ({x, label, i, slash}) => {
	const f = useCurrentFrame();
	const s = spr(f, 4 + i * 6, {damping: 12});
	const bob = Math.sin((f + i * 25) / 13) * 8 * (1 - slash);
	const rot = [-7, 0, 7][i] * s + slash * [-4, 3, 6][i];
	const shine = ((f * 9 + i * 120) % 700) - 200;
	const q = 1 + Math.sin(f / 6 + i) * 0.05;
	return (
		<div
			style={{
				position: 'absolute', left: x - 125, top: 560, width: 250, height: 330, borderRadius: 32, overflow: 'hidden',
				background: 'linear-gradient(160deg, #1E2A40 0%, #0D1424 100%)', border: `2px solid ${C.stroke}`,
				boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.15)',
				transform: `translateY(${(1 - s) * 260 + bob + slash * 30}px) rotate(${rot}deg) scale(${0.6 + 0.4 * s})`,
				opacity: Math.min(1, s * 1.5) * (1 - slash * 0.6), filter: `grayscale(${slash})`,
			}}
		>
			<div style={{position: 'absolute', top: 26, left: 0, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: C.muted}}>
				{label}
			</div>
			<div style={{position: 'absolute', top: 76, left: 45}}><Spark w={160} h={50} seed={i + 1} color={C.amber} /></div>
			<div style={{position: 'absolute', top: 130, left: 0, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 160, color: C.amber, transform: `scale(${q})`, textShadow: `0 0 40px ${C.amber}88`}}>
				?
			</div>
			<div style={{position: 'absolute', top: 0, left: shine, width: 80, height: 500, transform: 'rotate(25deg) translateY(-80px)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)'}} />
		</div>
	);
};

export const Scene1: React.FC = () => {
	const f = useCurrentFrame();
	const pillS = spr(f, 28, {damping: 15});
	const slash1 = lerp(f, CUE.stock - 6, CUE.stock + 2, 0, 1, ease);
	const slash2 = lerp(f, CUE.stock, CUE.stock + 8, 0, 1, ease);
	const slashed = lerp(f, CUE.stock - 4, CUE.stock + 10, 0, 1);
	const goodS = spr(f, CUE.doThis, {damping: 9, stiffness: 170});
	const check = lerp(f, CUE.doThis + 6, CUE.doThis + 18, 0, 1, ease);
	const zoom = lerp(f, CUE.doThis, CUE.doThis + 30, 1, 1.08, ease);
	return (
		<div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 62%'}}>
			<Kicker text="THE STOCK-PICKING TRAP" color={C.amber} delay={2} />
			{['STOCK A', 'STOCK B', 'STOCK C'].map((l, i) => (
				<StockCard key={l} x={[260, 540, 820][i]} label={l} i={i} slash={slashed} />
			))}
			<Pill y={995} color={C.red} scale={0.7 + 0.3 * pillS} opacity={pillS * (1 - slashed * 0.35)}>
				PICKING ONE STOCK
			</Pill>
			{/* Red X slashing through the pill */}
			<svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={1300}>
				<g stroke={C.red} strokeWidth={16} strokeLinecap="round" style={{filter: `drop-shadow(0 0 14px ${C.red})`}}>
					<line x1={190} y1={930} x2={890} y2={1060} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - slash1} />
					<line x1={890} y1={930} x2={190} y2={1060} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - slash2} />
				</g>
			</svg>
			<Pill y={1170} color={C.emerald} filled scale={0.3 + 0.7 * goodS} opacity={Math.min(1, goodS * 2)}>
				<CheckIcon size={64} draw={check} />
				THIS ONE MOVE
			</Pill>
		</div>
	);
};

// =========================================================================
// Beat 2 — Single-stock risk
// =========================================================================
export const Basket: React.FC<{crack: number; tint: number; eggDrop: number[]; wobble: number; showEggs?: boolean}> = ({crack, tint, eggDrop, wobble, showEggs = true}) => {
	const eggs = [
		{cx: 215, g: 'eggGold'},
		{cx: 300, g: 'eggGreen'},
		{cx: 385, g: 'eggGold'},
	];
	return (
		<svg width={600} height={520} viewBox="0 0 600 520" style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id="eggGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FDE68A" /><stop offset="1" stopColor="#D97706" /></linearGradient>
				<linearGradient id="eggGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A7F3D0" /><stop offset="1" stopColor="#059669" /></linearGradient>
				<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B45309" /><stop offset="1" stopColor="#6B2D0B" /></linearGradient>
				<clipPath id="body"><path d="M80 250 L520 250 L468 470 Q300 505 132 470 Z" /></clipPath>
			</defs>
			<path d="M120 245 C120 40, 480 40, 480 245" fill="none" stroke="#92400E" strokeWidth={24} strokeLinecap="round" />
			<path d="M120 245 C120 40, 480 40, 480 245" fill="none" stroke="#D97706" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
			{showEggs && eggs.map((e, i) => (
				<g key={i} transform={`translate(0 ${(1 - eggDrop[i]) * -520}) rotate(${wobble * (i - 1) * 9} ${e.cx} 300)`} opacity={eggDrop[i] > 0.01 ? 1 : 0}>
					<ellipse cx={e.cx} cy={215} rx={54} ry={70} fill={`url(#${e.g})`} />
					<ellipse cx={e.cx} cy={215} rx={54} ry={70} fill={C.red} opacity={tint * 0.75} />
					<ellipse cx={e.cx - 18} cy={186} rx={12} ry={20} fill="#fff" opacity={0.45} />
					<polyline points={`${e.cx - 26},228 ${e.cx - 10},212 ${e.cx + 4},222 ${e.cx + 24},196`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
					<path d={`M${e.cx - 30} 190 L${e.cx - 8} 214 L${e.cx - 20} 232 L${e.cx + 6} 258`} fill="none" stroke="#450A0A" strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />
				</g>
			))}
			<path d="M80 250 L520 250 L468 470 Q300 505 132 470 Z" fill="url(#wood)" />
			<g clipPath="url(#body)" stroke="rgba(0,0,0,0.28)" strokeWidth={6}>
				{[295, 340, 385, 430, 475].map((y) => <line key={y} x1={60} y1={y} x2={540} y2={y} />)}
				{Array.from({length: 12}, (_, i) => <line key={i} x1={90 + i * 40} y1={250} x2={110 + i * 36} y2={510} stroke="rgba(255,220,150,0.18)" />)}
			</g>
			<path d="M80 250 L520 250 L468 470 Q300 505 132 470 Z" fill={C.red} opacity={tint * 0.35} />
			<rect x={66} y={232} width={468} height={36} rx={18} fill="#CA8A04" />
			<rect x={66} y={232} width={468} height={12} rx={6} fill="#FDE68A" opacity={0.4} />
			<path d="M300 236 L282 300 L322 350 L288 410 L316 492" fill="none" stroke={C.red} strokeWidth={9} strokeLinejoin="round"
				pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} style={{filter: `drop-shadow(0 0 10px ${C.red})`}} />
		</svg>
	);
};

export const Scene2: React.FC = () => {
	const f = useCurrentFrame();
	const enter = spr(f, CUE.s2 + 2, {damping: 15});
	const eggDrop = [0, 1, 2].map((i) => spr(f, CUE.eggs - 20 + i * 9, {damping: 11, stiffness: 160}));
	const hits = [CUE.scandal, CUE.crash];
	const shakeAmp = hits.reduce((a, h) => a + (f >= h ? 26 * Math.exp(-(f - h) / 6) : 0), 0);
	const shakeX = Math.sin(f * 2.7) * shakeAmp;
	const shakeY = Math.cos(f * 3.3) * shakeAmp * 0.6;
	const crack = lerp(f, CUE.scandal, CUE.scandal + 14, 0, 1, ease);
	const tint = lerp(f, CUE.scandal, CUE.crash + 6, 0, 1);
	const wobble = f > CUE.scandal ? Math.sin(f / 2) * Math.exp(-(f - CUE.scandal) / 25) : 0;
	const badge = spr(f, CUE.scandal + 2, {damping: 9, stiffness: 200});
	const blink = f > CUE.scandal && f < CUE.scandal + 14 ? (Math.floor(f / 3) % 2 ? 0.55 : 1) : 1;
	const meterIn = spr(f, CUE.eggs + 15, {damping: 16});
	const pct = lerp(f, CUE.money, CUE.hit + 8, 100, 35, easeInOut);
	const drop = (100 - pct) / 65;
	const barColor = mixColor(C.emerald, C.red, drop);
	const flash = hits.reduce((a, h) => a + lerp(f, h, h + 10, 0.28, 0) * (f >= h ? 1 : 0), 0);
	return (
		<div style={{position: 'absolute', inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)`}}>
			<Kicker text="ALL EGGS · ONE BASKET" color={C.amber} delay={CUE.s2 + 4} out={CUE.scandal - 6} />
			<Pill y={415} color={C.red} scale={0.4 + 0.6 * badge} opacity={Math.min(1, badge * 2) * blink}>
				<WarnIcon size={58} />
				SINGLE-POINT RISK
			</Pill>
			{/* Shockwaves */}
			<svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={1300}>
				{hits.flatMap((h, hi) => [0, 7, 14].map((d) => {
					const t = lerp(f, h + d, h + d + 26, 0, 1, ease);
					if (f < h + d || t >= 1) return null;
					return <circle key={`${hi}-${d}`} cx={540} cy={790} r={60 + t * 520} fill="none" stroke={C.red} strokeWidth={14 * (1 - t) + 2} opacity={1 - t} />;
				}))}
			</svg>
			<div style={{position: 'absolute', left: 240, top: 530, transform: `scale(${0.6 + 0.4 * enter})`, opacity: enter, transformOrigin: '50% 60%'}}>
				<Basket crack={crack} tint={tint} eggDrop={eggDrop} wobble={wobble} />
			</div>
			{/* Risk meter */}
			<div
				style={{
					position: 'absolute', left: 130, top: 1085, width: 820, padding: '26px 34px', borderRadius: 30, background: C.panel,
					border: `2px solid ${C.stroke}`, opacity: meterIn, transform: `translateY(${(1 - meterIn) * 40}px)`,
				}}
			>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: FONT}}>
					<div style={{fontWeight: 800, fontSize: 32, letterSpacing: 3, color: C.muted}}>YOUR MONEY</div>
					<div style={{fontWeight: 900, fontSize: 60, color: barColor, fontVariantNumeric: 'tabular-nums'}}>
						{drop > 0.02 ? `−${Math.round(100 - pct)}%` : '100%'}
					</div>
				</div>
				<div style={{marginTop: 16, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.08)', overflow: 'hidden'}}>
					<div style={{width: `${pct}%`, height: '100%', borderRadius: 17, background: barColor, boxShadow: `0 0 24px ${barColor}`}} />
				</div>
			</div>
			<div style={{position: 'absolute', inset: 0, background: C.red, opacity: flash, mixBlendMode: 'screen'}} />
		</div>
	);
};

// =========================================================================
// Beat 3 — Index fund flip
// =========================================================================
const GRID = 7;
const TILE = 58;
const GAP = 13;
const GRID_PX = GRID * TILE + (GRID - 1) * GAP; // 497
const BOX = {cx: 540, cy: 770, size: 600};
const TILE_HUES = ['#10B981', '#34D399', '#0EA5E9', '#14B8A6', '#F59E0B', '#6366F1', '#22C55E', '#06B6D4'];
const LETTERS = 'ABCDEFGHJKLMNPRSTVWXYZ';

export const Scene3: React.FC = () => {
	const f = useCurrentFrame();
	const enter = spr(f, CUE.s3, {damping: 16});
	const flip = lerp(f, CUE.flips - 4, CUE.flips + 20, 0, 180, easeInOut);
	const pop = 1 + Math.sin((flip / 180) * Math.PI) * 0.08;
	const badge = spr(f, CUE.single, {damping: 10, stiffness: 170});
	const gx = BOX.cx - GRID_PX / 2;
	const gy = BOX.cy - GRID_PX / 2;
	const glowPulse = f > CUE.single ? 0.5 + 0.5 * Math.sin((f - CUE.single) / 5) : 0;
	const order = Array.from({length: GRID * GRID}, (_, i) => i).sort((a, b) => rand(a + 40) - rand(b + 40));
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Kicker text="THE INDEX FUND FLIP" color={C.emerald} delay={CUE.s3 + 2} />
			<div style={{position: 'absolute', left: BOX.cx - BOX.size / 2, top: BOX.cy - BOX.size / 2, width: BOX.size, height: BOX.size, perspective: 1800, opacity: enter}}>
				<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip}deg) scale(${pop * (0.85 + 0.15 * enter)})`}}>
					{/* Front: the cracked single basket */}
					<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<div style={{transform: 'scale(0.85)'}}><Basket crack={1} tint={1} eggDrop={[1, 1, 1]} wobble={0} /></div>
					</div>
					{/* Back: the bundle container */}
					<div
						style={{
							position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 48,
							background: 'linear-gradient(160deg, rgba(16,185,129,0.16), rgba(14,22,40,0.9))', border: `4px solid ${C.emerald}`,
							boxShadow: `0 0 ${60 + glowPulse * 50}px ${C.emerald}${glowPulse > 0 ? '88' : '44'}, inset 0 0 60px rgba(16,185,129,0.15)`,
						}}
					/>
				</div>
			</div>
			{/* Company tiles fly in and lock into the grid */}
			{order.map((idx, k) => {
				const r = Math.floor(idx / GRID);
				const c = idx % GRID;
				const tx = gx + c * (TILE + GAP);
				const ty = gy + r * (TILE + GAP);
				const a = rand(idx + 7) * Math.PI * 2;
				const sx = BOX.cx + Math.cos(a) * 900 - TILE / 2;
				const sy = BOX.cy + Math.sin(a) * 1000 - TILE / 2;
				const p = spr(f, CUE.bundling - 4 + k * 0.85, {damping: 15, stiffness: 120});
				if (p <= 0.001) return null;
				const lock = f - (CUE.bundling - 4 + k * 0.85);
				const flash = lock > 12 && lock < 22 ? 1 - (lock - 12) / 10 : 0;
				const hue = TILE_HUES[Math.floor(rand(idx + 3) * TILE_HUES.length)];
				return (
					<div
						key={idx}
						style={{
							position: 'absolute', left: sx + (tx - sx) * p, top: sy + (ty - sy) * p, width: TILE, height: TILE, borderRadius: 14,
							background: `linear-gradient(140deg, ${hue}, ${hue}99)`, transform: `rotate(${(1 - p) * 220}deg) scale(${0.5 + 0.5 * p})`,
							boxShadow: `0 0 ${10 + flash * 30}px ${hue}${flash > 0 ? 'CC' : '55'}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
							fontFamily: FONT, fontWeight: 900, fontSize: 26, color: 'rgba(255,255,255,0.92)',
						}}
					>
						{LETTERS[Math.floor(rand(idx + 91) * LETTERS.length)]}
					</div>
				);
			})}
			<Pill y={1170} color={C.emerald} filled scale={0.3 + 0.7 * badge} opacity={Math.min(1, badge * 2)}>
				INDEX FUND
				<span style={{color: 'rgba(255,255,255,0.6)'}}>•</span>
				1 INVESTMENT
			</Pill>
		</div>
	);
};

// =========================================================================
// Beat 4 — S&P 500 breakdown
// =========================================================================
const COMPANIES = [
	{name: 'Apple', tick: 'AAPL', color: '#E5E7EB', x: 230, cue: 'apple' as const},
	{name: 'Microsoft', tick: 'MSFT', color: '#3B82F6', x: 540, cue: 'msft' as const},
	{name: 'Amazon', tick: 'AMZN', color: '#F59E0B', x: 850, cue: 'amzn' as const},
];
const HUB = {x: 540, y: 620};
const DOTS = {cols: 50, rows: 10, x0: 150, x1: 930, y0: 1090, y1: 1270};

export const Scene4: React.FC = () => {
	const f = useCurrentFrame();
	const btnIn = spr(f, CUE.s4 + 4, {damping: 12});
	const press = f >= CUE.click && f < CUE.click + 8 ? 0.9 : 1;
	const btnOut = lerp(f, CUE.click + 6, CUE.click + 18, 1, 0, ease);
	const curT = lerp(f, CUE.s4 + 10, CUE.click - 2, 0, 1, easeInOut);
	const cx = 930 + (600 - 930) * curT;
	const cy = 1220 + (790 - 1220) * curT + Math.sin(curT * Math.PI) * -60;
	const curO = lerp(f, CUE.s4 + 8, CUE.s4 + 14, 0, 1) * lerp(f, CUE.click + 10, CUE.click + 18, 1, 0);
	const ripple = lerp(f, CUE.click, CUE.click + 24, 0, 1, ease);
	const hub = spr(f, CUE.click + 8, {damping: 11, stiffness: 140});
	const count = Math.round(lerp(f, CUE.five, CUE.biz, 3, 500, easeInOut));
	const counterIn = spr(f, CUE.five - 4, {damping: 14});
	const dotCx = (DOTS.x0 + DOTS.x1) / 2;
	const dotCy = (DOTS.y0 + DOTS.y1) / 2;
	const dotT = lerp(f, CUE.five, CUE.biz, 0, 1, easeInOut);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Kicker text="ONE CLICK" color={C.amber} delay={CUE.s4 + 2} out={CUE.click + 4} />
			<Kicker text="S&P 500 INDEX FUND" color={C.emerald} delay={CUE.click + 10} />
			{/* 1-click button */}
			{btnOut > 0 && (
				<div style={{position: 'absolute', left: 0, top: 720, width: W, display: 'flex', justifyContent: 'center', opacity: btnIn * btnOut}}>
					<div
						style={{
							transform: `translateY(-50%) scale(${(0.6 + 0.4 * btnIn) * press * (0.6 + 0.4 * btnOut)})`, width: 640, padding: '34px 0', borderRadius: 40,
							background: `linear-gradient(135deg, ${C.emerald}, #047857)`, textAlign: 'center', fontFamily: FONT, color: C.white,
							boxShadow: `0 0 ${60 + Math.sin(f / 5) * 20}px ${C.emerald}77, inset 0 2px 0 rgba(255,255,255,0.3)`,
						}}
					>
						<div style={{fontWeight: 900, fontSize: 96, lineHeight: 1}}>1 CLICK</div>
						<div style={{fontWeight: 700, fontSize: 34, letterSpacing: 4, marginTop: 12, opacity: 0.85}}>BUY THE S&P 500</div>
					</div>
				</div>
			)}
			{ripple > 0 && ripple < 1 && (
				<div style={{position: 'absolute', left: 600 - 300 * ripple, top: 790 - 300 * ripple, width: 600 * ripple, height: 600 * ripple, borderRadius: '50%', border: `6px solid ${C.emerald}`, opacity: 1 - ripple}} />
			)}
			{/* Connectors */}
			<svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={1300}>
				{COMPANIES.map((co) => {
					const t = lerp(f, CUE[co.cue] - 6, CUE[co.cue] + 6, 0, 1, ease);
					return <line key={co.tick} x1={HUB.x} y1={HUB.y + 90} x2={co.x} y2={830} stroke={co.color} strokeWidth={4} strokeDasharray="10 10" opacity={0.6 * t} pathLength={1} />;
				})}
			</svg>
			{/* Hub */}
			{hub > 0.001 && (
				<div style={{position: 'absolute', left: HUB.x - 160, top: HUB.y - 160, width: 320, height: 320, transform: `scale(${hub})`}}>
					<svg width={320} height={320} style={{position: 'absolute', transform: `rotate(${f * 1.2}deg)`}}>
						<circle cx={160} cy={160} r={150} fill="none" stroke={C.emerald} strokeWidth={4} strokeDasharray="14 16" opacity={0.7} />
					</svg>
					<div
						style={{
							position: 'absolute', left: 40, top: 40, width: 240, height: 240, borderRadius: 120,
							background: `radial-gradient(circle at 35% 30%, #34D399, #047857)`, boxShadow: `0 0 80px ${C.emerald}88`,
							display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: C.white,
						}}
					>
						<div style={{fontWeight: 900, fontSize: 64, lineHeight: 1}}>S&P</div>
						<div style={{fontWeight: 900, fontSize: 76, lineHeight: 1}}>500</div>
					</div>
				</div>
			)}
			{/* Company tiles */}
			{COMPANIES.map((co) => {
				const s = spr(f, CUE[co.cue] - 3, {damping: 10, stiffness: 190});
				if (s <= 0.001) return null;
				return (
					<div
						key={co.tick}
						style={{
							position: 'absolute', left: co.x - 125, top: 830, width: 250, height: 140, borderRadius: 28, background: C.panel,
							border: `3px solid ${co.color}`, boxShadow: `0 0 30px ${co.color}44`, transform: `scale(${s})`,
							display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 22, fontFamily: FONT, color: C.white, boxSizing: 'border-box',
						}}
					>
						<div style={{width: 62, height: 62, borderRadius: 18, background: co.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 36, color: '#070B14'}}>
							{co.name[0]}
						</div>
						<div>
							<div style={{fontWeight: 800, fontSize: co.name.length > 6 ? 30 : 36, lineHeight: 1.1}}>{co.name}</div>
							<div style={{fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.muted}}>{co.tick}</div>
						</div>
					</div>
				);
			})}
			{/* Counter */}
			<div style={{position: 'absolute', top: 990, left: 0, width: W, textAlign: 'center', fontFamily: FONT, opacity: counterIn, transform: `scale(${0.8 + 0.2 * counterIn})`}}>
				<span style={{fontWeight: 900, fontSize: 76, color: C.amber, fontVariantNumeric: 'tabular-nums'}}>~{count}</span>
				<span style={{fontWeight: 800, fontSize: 46, color: C.white, letterSpacing: 2, marginLeft: 18}}>U.S. COMPANIES</span>
			</div>
			{/* 500-dot grid, revealed from the centre outwards */}
			<svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={1300}>
				{Array.from({length: DOTS.cols * DOTS.rows}, (_, i) => {
					const c = i % DOTS.cols;
					const r = Math.floor(i / DOTS.cols);
					const x = DOTS.x0 + (c / (DOTS.cols - 1)) * (DOTS.x1 - DOTS.x0);
					const y = DOTS.y0 + (r / (DOTS.rows - 1)) * (DOTS.y1 - DOTS.y0);
					const d = Math.hypot((x - dotCx) / 400, (y - dotCy) / 90) / 1.42;
					const on = Math.min(1, Math.max(0, (dotT - d * 0.9) * 8));
					if (on <= 0) return null;
					const hue = i % 7 === 0 ? C.emeraldLight : C.emerald;
					return <circle key={i} cx={x} cy={y} r={5.5 * on} fill={hue} opacity={0.55 + 0.45 * rand(i)} />;
				})}
			</svg>
		</div>
	);
};

// =========================================================================
// Beat 5 — Long-term balance
// =========================================================================
const N = 30;
const CH = {x0: 150, x1: 930, y0: 560, y1: 1170};
const RED_NODES = [8, 19];
const trendY = (i: number) => CH.y1 - 90 - Math.pow(i / (N - 1), 1.25) * 440;

export const Scene5: React.FC = () => {
	const f = useCurrentFrame();
	const panel = spr(f, CUE.s5, {damping: 16});
	const draw = lerp(f, CUE.hundreds - 4, CUE.time + 8, 0, 1, easeInOut);
	const area = lerp(f, CUE.carry, CUE.time + 10, 0, 1);
	const pts = Array.from({length: N}, (_, i) => [CH.x0 + 30 + (i / (N - 1)) * (CH.x1 - CH.x0 - 40), trendY(i)] as const);
	const path = pts.map(([x, y], i) => (i === 0 ? `M${x} ${y}` : `L${x} ${y}`)).join(' ');
	const end = pts[N - 1];
	const legendRed = spr(f, CUE.struggle, {damping: 12});
	const legendGreen = spr(f, CUE.hundreds, {damping: 12});
	const arrow = spr(f, CUE.time + 4, {damping: 10});
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Kicker text="LONG-TERM BALANCE" color={C.emerald} delay={CUE.s5 + 2} />
			<div style={{position: 'absolute', top: 470, left: 0, width: W, display: 'flex', justifyContent: 'center', gap: 26, fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 1}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderRadius: 999, background: `${C.red}22`, border: `2px solid ${C.red}`, color: C.white, opacity: legendRed, transform: `scale(${0.6 + 0.4 * legendRed})`}}>
					<div style={{width: 18, height: 18, borderRadius: 9, background: C.red}} /> A FEW STRUGGLE
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderRadius: 999, background: `${C.emerald}22`, border: `2px solid ${C.emerald}`, color: C.white, opacity: legendGreen, transform: `scale(${0.6 + 0.4 * legendGreen})`}}>
					<div style={{width: 18, height: 18, borderRadius: 9, background: C.emerald}} /> HUNDREDS CARRY IT
				</div>
			</div>
			<svg style={{position: 'absolute', left: 0, top: 0, opacity: panel}} width={W} height={1300}>
				<defs>
					<linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={C.emerald} stopOpacity={0.35} />
						<stop offset="1" stopColor={C.emerald} stopOpacity={0} />
					</linearGradient>
				</defs>
				<rect x={CH.x0 - 30} y={CH.y0} width={CH.x1 - CH.x0 + 60} height={CH.y1 - CH.y0 + 80} rx={32} fill={C.panel} stroke={C.stroke} strokeWidth={2} />
				{[0.25, 0.5, 0.75].map((t) => (
					<line key={t} x1={CH.x0} x2={CH.x1} y1={CH.y0 + 40 + t * (CH.y1 - CH.y0 - 40)} y2={CH.y0 + 40 + t * (CH.y1 - CH.y0 - 40)} stroke="rgba(255,255,255,0.06)" strokeWidth={2} />
				))}
				<line x1={CH.x0} y1={CH.y1} x2={CH.x1} y2={CH.y1} stroke="rgba(255,255,255,0.4)" strokeWidth={4} strokeLinecap="round" />
				<text x={CH.x1} y={CH.y1 + 52} textAnchor="end" fill={C.muted} style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 5}}>TIME →</text>
				<path d={`${path} L${end[0]} ${CH.y1} L${pts[0][0]} ${CH.y1} Z`} fill="url(#area)" opacity={area} />
				{pts.map(([x, y], i) => {
					const isRed = RED_NODES.includes(i);
					const s = spr(f, CUE.s5 + 6 + i * 1.6, {damping: 13});
					const jitter = (rand(i + 5) - 0.5) * 70;
					const dip = isRed ? spr(f, CUE.struggle + (i === 19 ? 4 : 0), {damping: 9}) * 95 : 0;
					const rise = isRed ? 0 : lerp(f, CUE.hundreds + i * 0.6, CUE.carry + 10 + i * 0.6, 0, -jitter, ease);
					const ny = y + jitter + dip + rise + (1 - s) * 140;
					const col = isRed ? mixColor(C.emerald, C.red, Math.min(1, dip / 40)) : C.emerald;
					const pulse = isRed && dip > 5 ? 1 + 0.25 * Math.sin(f / 3) : 1;
					return (
						<g key={i} opacity={s}>
							<line x1={x} x2={x} y1={CH.y1} y2={ny} stroke={col} strokeWidth={6} opacity={0.22} strokeLinecap="round" />
							{isRed && dip > 5 && <circle cx={x} cy={ny} r={26 * pulse} fill={C.red} opacity={0.25} />}
							<circle cx={x} cy={ny} r={isRed ? 14 : 11} fill={col} />
						</g>
					);
				})}
				<path d={path} fill="none" stroke={C.amber} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{filter: `drop-shadow(0 0 14px ${C.amber})`}} />
				<g transform={`translate(${end[0]} ${end[1]}) rotate(-35) scale(${arrow})`} opacity={draw > 0.97 ? 1 : 0}>
					<path d="M-6 -22 L30 0 L-6 22 Z" fill={C.amber} />
				</g>
			</svg>
		</div>
	);
};

// =========================================================================
// Beat 6 — Save CTA
// =========================================================================
export const Scene6: React.FC = () => {
	const f = useCurrentFrame();
	const badge = spr(f, CUE.s6 + 2, {damping: 9, stiffness: 150});
	const word = 'SAVE THIS';
	const line = lerp(f, CUE.save + 14, CUE.save + 30, 0, 1, ease);
	const sub = spr(f, CUE.save + 22, {damping: 16});
	const breathe = 1 + Math.sin(f / 9) * 0.03;
	return (
		<div style={{position: 'absolute', inset: 0}}>
			{/* Pulsing rings + sparkles */}
			{[0, 1, 2].map((k) => {
				const t = (((f - CUE.s6) / 45 + k / 3) % 1 + 1) % 1;
				return <div key={k} style={{position: 'absolute', left: 540 - 130 - t * 120, top: 620 - 130 - t * 120, width: 260 + t * 240, height: 260 + t * 240, borderRadius: '50%', border: `3px solid ${C.amber}`, opacity: (1 - t) * 0.5 * badge}} />;
			})}
			{Array.from({length: 10}, (_, i) => {
				const a = (i / 10) * Math.PI * 2 + f / 60;
				const r = 230 + Math.sin(f / 10 + i) * 20;
				const tw = 0.5 + 0.5 * Math.sin(f / 5 + i * 2);
				return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * r - 6, top: 620 + Math.sin(a) * r - 6, width: 12, height: 12, borderRadius: 6, background: i % 2 ? C.amber : C.white, opacity: tw * badge}} />;
			})}
			<div
				style={{
					position: 'absolute', left: 540 - 110, top: 620 - 110, width: 220, height: 220, borderRadius: 56,
					background: `linear-gradient(140deg, #FBBF24, #D97706)`, boxShadow: `0 0 90px ${C.amber}88, inset 0 3px 0 rgba(255,255,255,0.4)`,
					display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${badge * breathe}) rotate(${(1 - badge) * -25}deg)`,
				}}
			>
				<BookmarkIcon size={120} />
			</div>
			<div style={{position: 'absolute', top: 800, left: 0, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 168, color: C.white, letterSpacing: 2, lineHeight: 1}}>
				{word.split('').map((ch, i) => {
					const s = spr(f, CUE.save + i * 1.6, {damping: 11, stiffness: 180});
					return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 80}px) scale(${0.5 + 0.5 * s})`}}>{ch}</span>;
				})}
			</div>
			<div style={{position: 'absolute', top: 990, left: 540 - 300 * line, width: 600 * line, height: 10, borderRadius: 5, background: C.amber, boxShadow: `0 0 24px ${C.amber}`}} />
			<div style={{position: 'absolute', top: 1040, left: 120, width: 840, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 48, lineHeight: 1.3, color: 'rgba(255,255,255,0.85)', opacity: sub, transform: `translateY(${(1 - sub) * 30}px)`}}>
				Before chasing your next<br /><span style={{color: C.red, fontWeight: 800}}>single stock</span>.
			</div>
		</div>
	);
};
