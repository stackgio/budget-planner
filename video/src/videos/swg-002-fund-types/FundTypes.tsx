import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import '../../fonts';
import words from '../../../public/swg/t002/words.json';

/* Stack With Gio · Trial #2 · "Index fund, ETF, mutual fund, target-date fund: which one is VOO?"
   Matte black / green / white. Faceless, no characters. Timing keyed to ElevenLabs word
   timestamps (public/swg/t002/words.json, pauses added in post).
   Facts: SEC Investor.gov + Vanguard fund pages, see swg-lab/trials/002-fund-types-sorted/SOURCES.md. */

const C = {bg: '#0B0C0E', green: '#2CD47A', white: '#F4F5F2', dim: '#8A8F98', line: 'rgba(244,245,242,.22)', card: '#14171B', blue: '#6FB7FF'};
const FONT = 'Inter, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
type W = {w: string; s: number; e: number};
const WORDS = words as W[];
const at = (i: number) => WORDS[i].s;
const FPS = 30;
export const T002_DURATION = Math.ceil((WORDS[WORDS.length - 1].e + 0.5) * FPS);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, d = 0.3) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
const pop = (t: number, a: number, d = 0.45) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.7))});
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
type R = {x: number; y: number; w: number; h: number};
const lr = (a: R, b: R, p: number): R => ({x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p)});

/* ---------- layout ---------- */
// phase A: four bins (2x2)
const BIN: Record<string, R> = {
	index: {x: 60, y: 650, w: 430, h: 285},
	etf: {x: 510, y: 650, w: 430, h: 285},
	mutual: {x: 60, y: 955, w: 430, h: 285},
	target: {x: 510, y: 955, w: 430, h: 285},
};
// phase B: the grid (columns = wrapper, rows = recipe)
const COLX = [305, 630];
const COLW = 310;
const ROWY = [668, 984];
const ROWH = 300;
const HEAD: Record<string, R> = {
	etf: {x: COLX[0], y: 512, w: COLW, h: 140},
	mutual: {x: COLX[1], y: 512, w: COLW, h: 140},
	index: {x: 60, y: ROWY[0], w: 230, h: ROWH},
	target: {x: 60, y: ROWY[1], w: 230, h: ROWH},
};
const cell = (r: number, c: number): R => ({x: COLX[c], y: ROWY[r], w: COLW, h: ROWH});

/* ---------- timeline cues (word indexes) ---------- */
const CUE = {
	morph: at(17) - 0.1,
	wrapper: at(20),
	allDay: at(26),
	recipe: at(33),
	list: at(38),
	sp: at(41),
	vooFly: at(45),
	vooLand: at(52),
	sameRecipe: at(54),
	vfiaxLand: at(62),
	onceDay: at(63),
	target: at(69),
	tdLand: at(71),
	inside: at(73),
	shift: at(78),
	end: at(86),
	q1: at(94),
	q2: at(98),
};

/* ---------- pieces ---------- */
const Label: Record<string, [string, string]> = {
	index: ['INDEX FUND', 'INDEX\nFUND'],
	etf: ['ETF', 'ETF'],
	mutual: ['MUTUAL FUND', 'MUTUAL\nFUND'],
	target: ['TARGET-DATE FUND', 'TARGET-\nDATE'],
};
const NAME_CUE: Record<string, number> = {index: 0, etf: 2, mutual: 3, target: 5};

const Box: React.FC<{k: string; t: number}> = ({k, t}) => {
	const m = ramp(t, CUE.morph, 0.6);
	const r = lr(BIN[k], HEAD[k], m);
	const named = ramp(t, at(NAME_CUE[k]) - 0.05, 0.2);
	const appear = k === 'index' ? 1 : 0.5 + 0.5 * named; // frame 0 shows all four, dimmed until named
	// green state
	const twoGlow = (k === 'index' || k === 'etf') ? ramp(t, at(14), 0.25) * (1 - ramp(t, CUE.morph, 0.3)) : 0;
	const hlWindows: Record<string, [number, number][]> = {
		etf: [[CUE.wrapper - 0.05, CUE.recipe - 0.1], [CUE.q1 - 0.05, 99]],
		mutual: [[CUE.onceDay - 0.05, CUE.target - 0.1], [CUE.q1 - 0.05, 99]],
		index: [[CUE.recipe - 0.05, CUE.vooFly], [CUE.q2 - 0.05, 99]],
		target: [[CUE.target - 0.05, CUE.end - 0.1], [CUE.q2 - 0.05, 99]],
	};
	const hl = Math.max(twoGlow, ...hlWindows[k].map(([a, b]) => Math.min(ramp(t, a, 0.2), 1 - ramp(t, b, 0.2))));
	const fs = lerp(54, k === 'etf' || k === 'mutual' ? 40 : 38, m);
	const text = m < 0.5 ? Label[k][0] : Label[k][1];
	const sub: Record<string, {txt: string; a: number}> = {
		etf: {txt: 'trades all day', a: CUE.allDay},
		mutual: {txt: 'priced once a day', a: CUE.onceDay},
		index: {txt: 'copies a list', a: CUE.list},
		target: {txt: 'funds inside a fund', a: CUE.inside},
	};
	const so = ramp(t, sub[k].a - 0.05, 0.3);
	return (
		<div
			style={{
				position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: lerp(34, 22, m),
				border: `4px solid ${hl > 0.5 ? C.green : C.line}`, background: `rgba(44,212,122,${0.14 * hl})`,
				boxShadow: hl > 0.5 ? '0 0 60px rgba(44,212,122,.25)' : 'none', opacity: appear,
				display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
			}}
		>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.02, letterSpacing: -1, color: hl > 0.5 ? C.green : C.white, whiteSpace: 'pre-line'}}>{text}</div>
			{m > 0.9 && so > 0 && (
				<div style={{marginTop: 8, fontFamily: FONT, fontWeight: 600, fontSize: 26, color: hl > 0.5 ? C.white : C.dim, opacity: so}}>{sub[k].txt}</div>
			)}
		</div>
	);
};

const Chip: React.FC<{label: string; x: number; y: number; s?: number; o?: number; green?: boolean; fs?: number}> = ({label, x, y, s = 1, o = 1, green = true, fs = 54}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: o}}>
		<div style={{padding: '12px 30px', borderRadius: 999, background: green ? C.green : C.white, color: C.bg, fontFamily: MONO, fontWeight: 800, fontSize: fs, letterSpacing: 2, boxShadow: '0 16px 40px rgba(0,0,0,.6)', whiteSpace: 'nowrap'}}>{label}</div>
	</div>
);

const center = (r: R) => ({x: r.x + r.w / 2, y: r.y + r.h / 2});

/* VOO chip: hovers with "?" (hook), splits into two (twist), then lands in the grid */
const VooChips: React.FC<{t: number}> = ({t}) => {
	const out: React.ReactNode[] = [];
	const split = ramp(t, at(14) - 0.05, 0.5);
	const gone = ramp(t, CUE.morph, 0.25);
	const bob = Math.sin(t * 4) * 6 * (1 - split);
	const top = {x: 500, y: 520 + bob};
	if (gone < 1) {
		const targets = [center(BIN.index), center(BIN.etf)].map((c) => ({x: c.x, y: c.y + 62}));
		targets.forEach((tg, i) => {
			const x = lerp(top.x, tg.x, split);
			const y = lerp(top.y, tg.y, split) - Math.sin(split * Math.PI) * 60;
			out.push(<Chip key={`v${i}`} label="VOO" x={x} y={y} s={lerp(1, 0.8, split)} o={(i === 1 ? Math.min(1, split * 4) : 1) * (1 - gone)} />);
		});
		const q = 1 - ramp(t, at(11), 0.2);
		if (q > 0) out.push(<div key="q" style={{position: 'absolute', left: 595, top: 455 + bob, fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.green, opacity: q}}>?</div>);
	}
	// landing in the grid
	const landChip = (label: string, from: {x: number; y: number}, tgt: R, a: number, b: number, key: string, fs = 48) => {
		const p = interpolate(t, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
		if (p <= 0) return;
		const c = center(tgt);
		const x = lerp(from.x, c.x, p);
		const y = lerp(from.y, tgt.y + (key === 'vlxvx' ? 58 : 95), p) - Math.sin(p * Math.PI) * 80;
		out.push(<Chip key={key} label={label} x={x} y={y} s={lerp(1.1, 0.95, p)} o={Math.min(1, p * 5)} fs={fs} />);
	};
	landChip('VOO', {x: 500, y: 1300}, cell(0, 0), CUE.vooFly, CUE.vooLand, 'voo');
	landChip('VFIAX', {x: 500, y: 1300}, cell(0, 1), CUE.sameRecipe + 0.2, CUE.vfiaxLand, 'vfiax', 44);
	landChip('VLXVX', {x: 500, y: 1300}, cell(1, 1), CUE.target, CUE.tdLand + 0.15, 'vlxvx', 44);
	return <>{out}</>;
};

/* the four grid cells (phase B) */
const Cells: React.FC<{t: number}> = ({t}) => {
	const show = ramp(t, CUE.morph + 0.3, 0.4);
	if (show <= 0) return null;
	const glow = (a: number, b: number) => Math.min(ramp(t, a, 0.2), 1 - ramp(t, b, 0.3));
	const cfg = [
		{r: 0, c: 0, g: glow(CUE.vooLand - 0.05, CUE.sameRecipe), sub: 'S&P 500 index · ETF', subA: CUE.vooLand + 0.2},
		{r: 0, c: 1, g: glow(CUE.vfiaxLand - 0.05, CUE.target), sub: 'S&P 500 index · mutual fund', subA: CUE.vfiaxLand + 0.2},
		{r: 1, c: 0, g: 0, sub: 'ETF versions exist too', subA: CUE.target + 0.3},
		{r: 1, c: 1, g: glow(CUE.tdLand, CUE.end), sub: '', subA: 99},
	];
	const endDim = 1 - 0.45 * ramp(t, CUE.end, 0.4);
	return (
		<>
			{cfg.map((k, i) => {
				const r = cell(k.r, k.c);
				return (
					<div key={i} style={{position: 'absolute', left: r.x + 6, top: r.y + 6, width: r.w - 12, height: r.h - 12, borderRadius: 20, background: C.card, border: `3px solid ${k.g > 0.5 ? C.green : 'rgba(244,245,242,.08)'}`, opacity: show * endDim}}>
						{k.sub && (
							<div style={{position: 'absolute', bottom: 18, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 25, color: k.r === 1 && k.c === 0 ? 'rgba(138,143,152,.8)' : C.dim, opacity: ramp(t, k.subA, 0.3)}}>{k.sub}</div>
						)}
					</div>
				);
			})}
			<TargetInside t={t} dim={endDim} />
		</>
	);
};

/* inside VLXVX: the funds it holds, then the shift toward bonds (Vanguard, as of 11/30/2026) */
const HOLD = [
	{n: 'US stocks', p: 54, stock: true},
	{n: 'Intl stocks', p: 36, stock: true},
	{n: 'US bonds', p: 6, stock: false},
	{n: 'Intl bonds', p: 3, stock: false},
];
const TargetInside: React.FC<{t: number; dim: number}> = ({t, dim}) => {
	const o = ramp(t, CUE.inside - 0.05, 0.3);
	if (o <= 0) return null;
	const r = cell(1, 1);
	const sh = interpolate(t, [CUE.shift, CUE.shift + 2.0], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const stockPct = lerp(90, 62, sh); // motion only: shows the direction of the glide path, no number is displayed
	return (
		<div style={{position: 'absolute', left: r.x + 22, top: r.y + 100, width: r.w - 44, opacity: o * dim}}>
			{HOLD.map((h, i) => (
				<div key={h.n} style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 24, color: h.stock ? C.white : C.blue, opacity: ramp(t, CUE.inside + i * 0.12, 0.2), marginBottom: 2}}>
					<span>{h.n}</span>
					<span>{h.p}%</span>
				</div>
			))}
			<div style={{marginTop: 8, height: 18, borderRadius: 9, overflow: 'hidden', display: 'flex', opacity: ramp(t, CUE.shift - 0.1, 0.25)}}>
				<div style={{width: `${stockPct}%`, background: C.green}} />
				<div style={{flex: 1, background: C.blue}} />
			</div>
			<div style={{marginTop: 4, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 600, fontSize: 21, color: C.dim, opacity: ramp(t, CUE.shift - 0.1, 0.25)}}>
				<span>→ more bonds over time</span>
			</div>
		</div>
	);
};

/* axis labels for the grid */
const Axes: React.FC<{t: number}> = ({t}) => {
	const w = ramp(t, CUE.wrapper - 0.05, 0.3);
	const r = ramp(t, CUE.recipe - 0.05, 0.3);
	const q1 = ramp(t, CUE.q1 - 0.05, 0.25);
	const q2 = ramp(t, CUE.q2 - 0.05, 0.25);
	return (
		<>
			<div style={{position: 'absolute', left: COLX[0], width: COLW * 2 + 15, top: 455, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 32, letterSpacing: 8, color: q1 > 0.5 ? C.green : C.dim, opacity: w}}>
				{q1 > 0.5 ? '① THE WRAPPER?' : 'THE WRAPPER'}
			</div>
			<div style={{position: 'absolute', left: 60, width: 230, top: 540, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.15, letterSpacing: 5, color: q2 > 0.5 ? C.green : C.dim, opacity: r}}>
				{q2 > 0.5 ? <>② THE<br />RECIPE?</> : <>THE<br />RECIPE ▼</>}
			</div>
		</>
	);
};

/* little "trades all day" price wiggle in the ETF column header area */
const Ticker: React.FC<{t: number}> = ({t}) => {
	const o = Math.min(ramp(t, CUE.allDay - 0.05, 0.3), 1 - ramp(t, CUE.recipe - 0.2, 0.3));
	if (o <= 0) return null;
	const pts = Array.from({length: 40}, (_, i) => {
		const x = i * 7.5;
		const y = 30 + Math.sin(i * 0.9 + t * 6) * 10 + Math.sin(i * 0.37 + t * 2.3) * 12;
		return `${x},${y}`;
	}).join(' ');
	const r = cell(0, 0);
	return (
		<svg style={{position: 'absolute', left: r.x + 10, top: r.y + 120, opacity: o}} width={300} height={60}>
			<polyline points={pts} fill="none" stroke={C.green} strokeWidth={4} strokeLinejoin="round" />
		</svg>
	);
};

/* recipe list card: S&P 500 → 500 companies, slides from the index row header */
const RecipeList: React.FC<{t: number}> = ({t}) => {
	const o = Math.min(ramp(t, CUE.list - 0.05, 0.3), 1 - ramp(t, CUE.vooFly - 0.1, 0.3));
	if (o <= 0) return null;
	const r = cell(0, 0);
	const sp = ramp(t, CUE.sp - 0.05, 0.3);
	return (
		<div style={{position: 'absolute', left: r.x + 20, top: r.y + 30, width: COLW * 2 - 30, height: ROWH - 60, borderRadius: 18, background: '#1A1E23', border: `3px solid ${C.line}`, opacity: o, transform: `translateX(${(1 - o) * -30}px)`, padding: '18px 26px', boxSizing: 'border-box'}}>
			<div style={{fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.green, opacity: sp}}>LIST: S&amp;P 500</div>
			{['Apple', 'Nvidia', 'Microsoft', '…~500 large US companies'].map((n, i) => (
				<div key={n} style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, color: i === 3 ? C.dim : C.white, marginTop: 6, opacity: ramp(t, CUE.sp + 0.08 * i, 0.2)}}>
					{i < 3 ? '✓ ' : ''}
					{n}
				</div>
			))}
		</div>
	);
};

/* ---------- top titles ---------- */
const Title: React.FC<{t: number}> = ({t}) => {
	const beats: {a: number; b: number; el: React.ReactNode}[] = [
		{a: 0, b: at(11), el: <>Which one is <span style={{color: C.green}}>VOO</span>?</>},
		{a: at(11), b: CUE.morph, el: <><span style={{color: C.green}}>VOO</span> is two of them</>},
		{a: CUE.morph, b: CUE.vooFly, el: <>Wrapper × recipe</>},
		{a: CUE.vooFly, b: CUE.sameRecipe, el: <><span style={{color: C.green}}>VOO</span> = index fund + ETF</>},
		{a: CUE.sameRecipe, b: CUE.target - 0.15, el: <>Same recipe, new wrapper</>},
		{a: CUE.target - 0.15, b: CUE.end, el: <>Target-date = <span style={{color: C.green}}>funds in a fund</span></>},
		{a: CUE.end, b: 99, el: <>Ask <span style={{color: C.green}}>2 questions</span></>},
	];
	return (
		<>
			{beats.map((bt, i) => {
				const o = i === 0 ? 1 - ramp(t, bt.b - 0.2, 0.15) : Math.min(ramp(t, bt.a - 0.04, 0.2), 1 - ramp(t, bt.b - 0.2, 0.15));
				if (o <= 0.001) return null;
				return (
					<div key={i} style={{position: 'absolute', top: 236, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 62, letterSpacing: -1.5, color: C.white, opacity: o, transform: `translateY(${(1 - o) * 8}px)`}}>
						{bt.el}
					</div>
				);
			})}
		</>
	);
};

/* ---------- captions ---------- */
const OVERRIDE: Record<number, string> = {2: 'ETF.', 10: 'VOO?', 17: 'ETF', 41: 'S&P', 42: '500.', 43: '', 45: 'VOO', 52: 'ETF', 62: 'VFIAX.'};
const HL = /^(VOO|VFIAX|ETF|wrapper|recipe|two|bonds|index)/i;
type Tok = {w: string; s: number; e: number};
const TOKS: Tok[] = WORDS.map((w, i) => ({w: i in OVERRIDE ? OVERRIDE[i] : w.w, s: w.s, e: w.e}));
const chunks: Tok[][] = (() => {
	const out: Tok[][] = [];
	let cur: Tok[] = [];
	TOKS.forEach((tk, i) => {
		if (tk.w) cur.push(tk);
		const raw = WORDS[i].w;
		const len = cur.map((x) => x.w).join(' ').length;
		const end = /[.,?!:]$/.test(raw) || cur.length >= 4 || len >= 17 || i === WORDS.length - 1;
		if (end && cur.length) {
			out.push(cur);
			cur = [];
		}
	});
	for (let i = out.length - 1; i > 0; i--) {
		if (out[i].length === 1 && out[i][0].w.length <= 4 && !/[?]$/.test(out[i][0].w)) {
			out[i - 1] = [...out[i - 1], ...out[i]];
			out.splice(i, 1);
		}
	}
	return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
	const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? chunks[i + 1][0].s - 0.05 : 99));
	if (!c) return null;
	const appear = c[0].s < 0.1 ? 1 : ramp(t, c[0].s - 0.05, 0.12);
	return (
		<div style={{position: 'absolute', left: 90, right: 150, top: 1410, display: 'flex', justifyContent: 'center'}}>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.12, textAlign: 'center', color: C.white, opacity: appear, transform: `translateY(${(1 - appear) * 10}px)`, textShadow: '0 4px 18px rgba(0,0,0,.9)'}}>
				{c.map((w, i) => {
					const hl = HL.test(w.w);
					const spoken = t >= w.s - 0.03;
					return (
						<span key={i} style={{color: hl ? C.green : C.white, opacity: spoken ? 1 : 0.55}}>
							{w.w}
							{i < c.length - 1 ? ' ' : ''}
						</span>
					);
				})}
			</div>
		</div>
	);
};

const Brand: React.FC = () => (
	<div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: C.dim}}>
		STACK <span style={{color: C.green}}>WITH</span> GIO
	</div>
);

export const FundTypes: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	return (
		<AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 40%, #15181C 0%, ${C.bg} 62%)`}}>
			<Brand />
			<Title t={t} />
			<Cells t={t} />
			{(['index', 'etf', 'mutual', 'target'] as const).map((k) => (
				<Box key={k} k={k} t={t} />
			))}
			<Axes t={t} />
			<Ticker t={t} />
			<RecipeList t={t} />
			<VooChips t={t} />
			<div style={{position: 'absolute', top: 1335, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 24, fontWeight: 500, color: C.dim}}>
				Education, not advice · Sources: SEC Investor.gov, Vanguard (11/2026)
			</div>
			<Captions t={t} />
			<Audio src={staticFile('swg/t002/voice.wav')} />
		</AbsoluteFill>
	);
};
void pop;
