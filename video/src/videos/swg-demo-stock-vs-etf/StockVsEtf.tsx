import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import '../../fonts';
import words from '../../../public/swg/demo/words.json';

/* Stack With Gio · Trial #0 (demo) · "One stock vs one ETF"
   Matte black / bright green / white. Faceless, no Marcus. All timing keyed to
   ElevenLabs word timestamps (public/swg/demo/words.json). */

const C = {bg: '#0B0C0E', panel: '#15171B', line: '#2A2D33', green: '#2CD47A', white: '#F4F5F2', dim: '#8A8F98', red: '#FF5A5F'};
const FONT = 'Inter, sans-serif';
type W = {w: string; s: number; e: number};
const WORDS = words as W[];
const at = (i: number) => WORDS[i].s; // seconds of word index i

export const DEMO_DURATION = Math.ceil((WORDS[WORDS.length - 1].e + 0.55) * 30);

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return {f, fps, t: f / fps};
};
const ramp = (t: number, a: number, d = 0.35) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
const pop = (f: number, fps: number, sec: number) => spring({frame: f - Math.round(sec * fps), fps, config: {damping: 14, stiffness: 160, mass: 0.7}});

/* ---------- scene windows (seconds) ---------- */
const S = {
	hook: [0, at(11)],
	stock: [at(11), at(36)],
	basket: [at(36), at(56)],
	voo: [at(56), at(70)],
	stumble: [at(70), at(82)],
	market: [at(82), at(92)],
	end: [at(92), 99],
};
const vis = (t: number, [a, b]: number[], fade = 0.25) =>
	Math.min(ramp(t, a - 0.05, fade), 1 - ramp(t, b - fade * 0.6, fade));

/* ---------- reusable pieces ---------- */
const Label: React.FC<{children: React.ReactNode; size?: number; color?: string; weight?: number; style?: React.CSSProperties}> = ({children, size = 64, color = C.white, weight = 800, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: weight, color, letterSpacing: -1.5, lineHeight: 1.05, textAlign: 'center', ...style}}>{children}</div>
);

const StockCard: React.FC<{scale?: number; drop?: number}> = ({scale = 1, drop = 0}) => {
	// single company "share" card with a mini price line; drop 0..1 bends the line red
	const pts = [0, 0.15, 0.1, 0.3, 0.25, 0.45, 0.4, 0.55].map((y, i) => {
		const d = i > 4 ? drop * (i - 4) * 0.35 : 0;
		return `${i * 40},${120 - (y - d) * 160}`;
	});
	return (
		<div style={{width: 380 * scale, height: 470 * scale, borderRadius: 34 * scale, background: C.panel, border: `${3 * scale}px solid ${C.line}`, boxShadow: '0 30px 80px rgba(0,0,0,.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 * scale}}>
			<div style={{width: 150 * scale, height: 150 * scale, borderRadius: 30 * scale, background: '#1E2127', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10 * scale, padding: 26 * scale, boxSizing: 'border-box'}}>
				{[60, 95, 75].map((h, i) => (
					<div key={i} style={{width: 26 * scale, height: h * scale, background: C.white, borderRadius: 4 * scale, opacity: 0.9}} />
				))}
			</div>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 42 * scale, color: C.white}}>1 company</div>
			<svg width={300 * scale} height={130 * scale} viewBox="-10 -20 300 170">
				<polyline points={pts.join(' ')} fill="none" stroke={drop > 0.05 ? C.red : C.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</div>
	);
};

const Grid: React.FC<{reveal: number; cols?: number; cell?: number; gap?: number; redIndex?: number; redAmt?: number; dropAll?: number}> = ({reveal, cols = 20, cell = 24, gap = 6, redIndex = -1, redAmt = 0, dropAll = 0}) => {
	const n = 500;
	const shown = Math.round(reveal * n);
	return (
		<div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap, transform: undefined}}>
			{Array.from({length: n}, (_, i) => {
				const on = i < shown;
				const isRed = i === redIndex;
				const col = isRed && redAmt > 0 ? C.red : dropAll > 0.02 ? interpolateColor(dropAll) : C.green;
				return (
					<div key={i} style={{width: cell, height: cell, borderRadius: 6, background: on ? col : '#1B1E23', opacity: on ? 1 : 0.6, transform: isRed ? `translateY(${redAmt * 70}px) rotate(${redAmt * 25}deg) scale(${1 + redAmt * 1.6})` : undefined, position: 'relative', zIndex: isRed ? 2 : 1, boxShadow: isRed && redAmt > 0 ? '0 0 24px rgba(255,90,95,.8)' : undefined}} />
				);
			})}
		</div>
	);
};
const interpolateColor = (k: number) => (k > 0.5 ? '#E0565B' : '#7FB06A');

const Basket: React.FC<{children: React.ReactNode; tilt?: number}> = ({children, tilt = 0}) => (
	<div style={{position: 'relative', padding: '46px 46px 56px', borderRadius: '30px 30px 90px 90px', border: `6px solid ${C.green}`, background: 'rgba(44,212,122,0.05)', boxShadow: '0 0 0 1px rgba(44,212,122,.15), 0 40px 90px rgba(0,0,0,.6)', transform: `rotate(${tilt}deg)`}}>
		<div style={{position: 'absolute', top: -70, left: '50%', width: 300, height: 120, marginLeft: -150, border: `6px solid ${C.green}`, borderBottom: 'none', borderRadius: '150px 150px 0 0'}} />
		{children}
	</div>
);

/* ---------- captions ---------- */
const HL = /^(ETF|ETF\.|ETF\?|stock|stock\.|stock,|basket\.?|VOO,|S&P|500\.?|one|tiny|whole|drops|bet\.|lots)$/i;
const chunks: W[][] = (() => {
	const out: W[][] = [];
	let cur: W[] = [];
	WORDS.forEach((w, i) => {
		cur.push(w);
		const len = cur.map((x) => x.w).join(' ').length;
		const end = /[.,?!]$|\.\.\.$/.test(w.w) || cur.length >= 4 || len >= 18 || i === WORDS.length - 1;
		if (end) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const Captions: React.FC = () => {
	const {t} = useT();
	const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? chunks[i + 1][0].s - 0.05 : 99));
	if (!c) return null;
	const appear = c[0].s < 0.1 ? 1 : ramp(t, c[0].s - 0.05, 0.12);
	return (
		<div style={{position: 'absolute', left: 90, right: 150, top: 1405, display: 'flex', justifyContent: 'center'}}>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.12, textAlign: 'center', color: C.white, opacity: appear, transform: `translateY(${(1 - appear) * 10}px)`, textShadow: '0 4px 18px rgba(0,0,0,.9)'}}>
				{c.map((w, i) => {
					const clean = w.w.replace(/\.\.\.$/, '');
					const hl = HL.test(w.w);
					const spoken = t >= w.s - 0.03;
					return (
						<span key={i} style={{color: hl ? C.green : C.white, opacity: spoken ? 1 : 0.55}}>
							{clean}
							{i < c.length - 1 ? ' ' : ''}
						</span>
					);
				})}
			</div>
		</div>
	);
};

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
	const {t} = useT();
	const o = 1 - ramp(t, S.hook[1] - 0.15, 0.25);
	const q = ramp(t, at(8), 0.3);
	return (
		<AbsoluteFill style={{opacity: o}}>
			<div style={{position: 'absolute', top: 250, width: '100%'}}>
				<Label size={92}>1 STOCK <span style={{color: C.dim, fontWeight: 600}}>vs</span> <span style={{color: C.green}}>1 ETF</span></Label>
				<Label size={50} weight={600} color={C.dim} style={{marginTop: 22, opacity: 0.75 + 0.25 * q, color: q > 0.5 ? C.white : C.dim}}>What's the difference?</Label>
			</div>
			<div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 70}}>
				<div style={{transform: `scale(${t < at(4) ? 1.04 : 0.98})`, opacity: t > at(4) - 0.1 ? 0.55 : 1, transition: 'none'}}>
					<StockCard scale={0.9} />
				</div>
				<div style={{opacity: t > at(4) - 0.1 ? 1 : 0.55, transform: `scale(${t > at(4) ? 1.04 : 0.98})`}}>
					<Basket>
						<Grid reveal={1} cols={25} cell={10} gap={5} />
					</Basket>
				</div>
			</div>
		</AbsoluteFill>
	);
};

const OneStock: React.FC = () => {
	const {t, f, fps} = useT();
	const o = vis(t, S.stock);
	const p = pop(f, fps, at(11));
	const piece = ramp(t, at(19), 0.4);
	const bad = ramp(t, at(29), 0.7);
	const whole = ramp(t, at(32), 0.3);
	return (
		<AbsoluteFill style={{opacity: o, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 240, width: '100%'}}>
				<Label size={70}>Buy <span style={{color: C.green}}>1 stock</span></Label>
				<Label size={46} weight={600} color={C.dim} style={{marginTop: 14}}>= a tiny piece of 1 company</Label>
			</div>
			<div style={{position: 'absolute', top: 500, transform: `scale(${0.6 + 0.6 * p})`, transformOrigin: 'top center'}}>
				<div style={{position: 'relative'}}>
					<StockCard drop={bad} />
					{/* the "tiny piece" you own */}
					<div style={{position: 'absolute', right: -28, top: 40, width: 90, height: 90, borderRadius: 18, background: C.green, transform: `translate(${piece * 60}px, ${-piece * 40}px) rotate(${piece * 12}deg)`, opacity: piece, boxShadow: '0 16px 40px rgba(44,212,122,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 26, color: C.bg}}>YOU</div>
				</div>
			</div>
			<div style={{position: 'absolute', top: 1110, width: '100%', opacity: whole}}>
				<Label size={54} color={C.red}>Bad year → <span style={{color: C.white}}>your whole bet feels it</span></Label>
			</div>
		</AbsoluteFill>
	);
};

const TheBasket: React.FC = () => {
	const {t, f, fps} = useT();
	const o = vis(t, S.basket);
	const p = pop(f, fps, at(36));
	const fill = interpolate(t, [at(49), at(55)], [0.02, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
	return (
		<AbsoluteFill style={{opacity: o, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 240, width: '100%'}}>
				<Label size={70}>An <span style={{color: C.green}}>ETF</span> is a basket</Label>
				<Label size={46} weight={600} color={C.dim} style={{marginTop: 14, opacity: ramp(t, at(43))}}>1 purchase → many companies</Label>
			</div>
			<div style={{position: 'absolute', top: 560, transform: `scale(${0.7 + 0.3 * p})`}}>
				<Basket>
					<Grid reveal={fill} cols={20} cell={20} gap={5} />
				</Basket>
			</div>
		</AbsoluteFill>
	);
};

const Voo: React.FC = () => {
	const {t, f, fps} = useT();
	const o = vis(t, S.voo);
	const badge = pop(f, fps, at(56));
	const n = Math.round(interpolate(t, [at(61), at(62) + 0.4], [0, 500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}));
	const sub = ramp(t, at(64), 0.35);
	return (
		<AbsoluteFill style={{opacity: o, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 260, transform: `scale(${badge})`, padding: '22px 60px', borderRadius: 999, background: C.green, fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.bg, letterSpacing: 2}}>VOO</div>
			<div style={{position: 'absolute', top: 450, width: '100%', opacity: ramp(t, at(59))}}>
				<Label size={50} weight={600} color={C.dim}>tracks the S&amp;P 500</Label>
			</div>
			<div style={{position: 'absolute', top: 560, width: '100%', opacity: ramp(t, at(61) - 0.1, 0.2)}}>
				<Label size={330} color={C.green} style={{letterSpacing: -12, fontVariantNumeric: 'tabular-nums'}}>{n}</Label>
			</div>
			<div style={{position: 'absolute', top: 930, width: '100%', opacity: sub}}>
				<Label size={60}>of the largest</Label>
				<Label size={60}>U.S. companies</Label>
			</div>
			<div style={{position: 'absolute', top: 1180, width: '100%', opacity: sub * 0.9}}>
				<Label size={28} weight={500} color={C.dim}>Source: Vanguard, VOO fund page (Dec 2026)</Label>
			</div>
		</AbsoluteFill>
	);
};

const Stumble: React.FC = () => {
	const {t} = useT();
	const o = vis(t, S.stumble);
	const red = ramp(t, at(74), 0.6);
	return (
		<AbsoluteFill style={{opacity: o, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 240, width: '100%'}}>
				<Label size={66}>1 company stumbles?</Label>
				<Label size={46} weight={600} color={C.dim} style={{marginTop: 14, opacity: ramp(t, at(75))}}>It's <span style={{color: C.green}}>1 piece</span> of the basket</Label>
			</div>
			<div style={{position: 'absolute', top: 560}}>
				<Basket>
					<Grid reveal={1} cols={20} cell={20} gap={5} redIndex={147} redAmt={red} />
				</Basket>
			</div>
		</AbsoluteFill>
	);
};

const Market: React.FC = () => {
	const {t} = useT();
	const o = vis(t, S.market);
	const d = ramp(t, at(87), 0.9);
	return (
		<AbsoluteFill style={{opacity: o, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 240, width: '100%'}}>
				<Label size={66}>Whole market drops?</Label>
				<Label size={50} weight={800} color={C.red} style={{marginTop: 14, opacity: ramp(t, at(88))}}>The basket drops too</Label>
			</div>
			<div style={{position: 'absolute', top: 560}}>
				<div style={{transform: `translateY(${d * 60}px)`}}><Basket tilt={-d * 3}>
					<Grid reveal={1} cols={20} cell={20} gap={5} dropAll={d} />
				</Basket></div>
			</div>
			<div style={{position: 'absolute', top: 420, width: '100%', opacity: ramp(t, at(88))}}>
				<Label size={32} weight={500} color={C.dim}>Diversification lowers single-company risk, not market risk.</Label>
			</div>
		</AbsoluteFill>
	);
};

const End: React.FC = () => {
	const {t, f, fps} = useT();
	const o = ramp(t, S.end[0] - 0.05, 0.25);
	const l = pop(f, fps, at(92));
	const r = pop(f, fps, at(97));
	const n = Math.round(interpolate(t, [at(99), at(99) + 0.35], [1, 500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	return (
		<AbsoluteFill style={{opacity: o}}>
			<div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center', gap: 50}}>
				<div style={{transform: `scale(${l})`, width: 400, height: 560, borderRadius: 36, background: C.panel, border: `3px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
					<Label size={46} color={C.dim} weight={700}>1 stock</Label>
					<Label size={220}>1</Label>
					<Label size={46} weight={700}>bet</Label>
				</div>
				<div style={{transform: `scale(${r})`, width: 400, height: 560, borderRadius: 36, background: 'rgba(44,212,122,.08)', border: `4px solid ${C.green}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
					<Label size={46} color={C.green} weight={700}>VOO</Label>
					<Label size={170} color={C.green} style={{letterSpacing: -6}}>{t < at(99) - 0.05 ? '?' : n}</Label>
					<Label size={46} weight={700}>companies</Label>
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Brand: React.FC = () => (
	<div style={{position: 'absolute', top: 175, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.dim}}>
		STACK <span style={{color: C.green}}>WITH</span> GIO
	</div>
);

export const StockVsEtf: React.FC = () => (
	<AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 35%, #15181C 0%, ${C.bg} 60%)`}}>
		<Brand />
		<Hook />
		<OneStock />
		<TheBasket />
		<Voo />
		<Stumble />
		<Market />
		<End />
		<Captions />
		<Audio src={staticFile('swg/demo/voice.wav')} />
	</AbsoluteFill>
);
