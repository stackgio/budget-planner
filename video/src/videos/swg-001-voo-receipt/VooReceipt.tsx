import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import '../../fonts';
import words from '../../../public/swg/t001/words.json';

/* Stack With Gio · Trial #1 · "The receipt for $100 of VOO"
   Matte black / bright green / white. Faceless, no characters. All timing is keyed to
   ElevenLabs word timestamps (public/swg/t001/words.json, pauses added in post).
   Data: Vanguard VOO holding details as of 11/30/2026 (see swg-lab/trials/001-voo-100-receipt/SOURCES.md). */

const C = {bg: '#0B0C0E', green: '#2CD47A', white: '#F4F5F2', dim: '#8A8F98', red: '#E5484D', ink: '#16181C', paper: '#F3F1EA', faint: '#B9B6AC'};
const FONT = 'Inter, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
type W = {w: string; s: number; e: number};
const WORDS = words as W[];
const at = (i: number) => WORDS[i].s;
const FPS = 30;
export const T001_DURATION = Math.ceil((WORDS[WORDS.length - 1].e + 0.45) * FPS);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, d = 0.3) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return {f, t: f / fps};
};

/* ---------- receipt layout (receipt-space px) ---------- */
const RW = 780;
const ITEM_TOP = 400;
const STEP = 82;
const ITEMS: {name: string; amt: string; cue: number}[] = [
	{name: 'APPLE', amt: '$8.15', cue: 11},
	{name: 'NVIDIA', amt: '$5.82', cue: 19},
	{name: 'MICROSOFT', amt: '$5.71', cue: 23},
	{name: 'ALPHABET (GOOGLE)', amt: '$4.91', cue: 27},
	{name: 'AMAZON', amt: '$4.01', cue: 33},
	{name: 'BROADCOM', amt: '$2.43', cue: 39},
	{name: 'META', amt: '$2.20', cue: 40},
	{name: 'TESLA', amt: '$1.84', cue: 41},
	{name: 'ELI LILLY', amt: '$1.76', cue: 42},
];
const itemY = (i: number) => ITEM_TOP + i * STEP;
const SUB_Y = itemY(9) + 30; // subtotal box top
const MORE_Y = SUB_Y + 120;
const MICRO_Y = MORE_Y + 96;
const MICRO_N = 490;
const MICRO_STEP = 4;
const MICRO_H = MICRO_N * MICRO_STEP;
const TOTAL_Y = MICRO_Y + MICRO_H + 40;
const FEE_Y = TOTAL_Y + 120;
const FOOT_Y = FEE_Y + 130;
const R_H = FOOT_Y + 150;

/* printed length of paper over time */
const printKeys = (): [number, number][] => {
	const k: [number, number][] = [[0, 380]];
	ITEMS.forEach((it, i) => k.push([at(it.cue) - 0.05, itemY(i) + STEP]));
	k.push([at(44), SUB_Y + 100]);
	k.push([at(53), MORE_Y + 80]);
	k.push([at(55), MICRO_Y + 10]);
	k.push([at(61) - 0.1, MICRO_Y + MICRO_H]);
	k.push([at(61) + 0.15, TOTAL_Y + 96]);
	k.push([at(64), FEE_Y + 100]);
	k.push([at(71), R_H]);
	return k;
};
const KEYS = printKeys();
const printedAt = (t: number) => {
	// step through keys, easing between successive key values over 0.28 s (micro block: linear over its span)
	let y = KEYS[0][1];
	for (let i = 1; i < KEYS.length; i++) {
		const [kt, ky] = KEYS[i];
		const prevY = KEYS[i - 1][1];
		const isMicro = ky === MICRO_Y + MICRO_H;
		const start = isMicro ? KEYS[i - 1][0] : kt;
		const dur = isMicro ? kt - KEYS[i - 1][0] : 0.28;
		if (t >= start) y = prevY + (ky - prevY) * interpolate(t, [start, start + dur], [0, 1], {...clamp, easing: isMicro ? Easing.inOut(Easing.quad) : Easing.out(Easing.cubic)});
	}
	return y;
};

/* camera: scale + translateY of the receipt on screen */
const FOCUS = 1150; // screen y where the paper's printed edge sits
const TOP_LIMIT = 350;
const K = 1.1; // base zoom while reading lines // receipt top never lower than this
const camera = (t: number) => {
	const zoomIn = interpolate(t, [at(54), at(58)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const zoomBack = interpolate(t, [at(62) - 0.1, at(64)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const followY = (s: number, y: number) => Math.min(TOP_LIMIT, FOCUS - y * s);
	const p = printedAt(t);
	const sMin = 960 / R_H;
	const normal = {s: K, ty: followY(K, p)};
	const wide = {s: sMin, ty: 330};
	const back = {s: K, ty: followY(K, Math.max(p, FEE_Y + 100))};
	const risk = interpolate(t, [at(75), at(79)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	let s = normal.s + (wide.s - normal.s) * zoomIn;
	let ty = normal.ty + (wide.ty - normal.ty) * zoomIn;
	if (zoomBack > 0) {
		s = wide.s + (back.s - wide.s) * zoomBack;
		ty = wide.ty + (back.ty - wide.ty) * zoomBack;
	}
	if (risk > 0) {
		s = s + (wide.s - s) * risk;
		ty = ty + (wide.ty - ty) * risk;
	}
	return {s, ty};
};

/* ---------- receipt ---------- */
const Dashed: React.FC<{y: number}> = ({y}) => (
	<div style={{position: 'absolute', left: 50, right: 50, top: y, borderTop: `4px dashed ${C.faint}`}} />
);

const Row: React.FC<{y: number; name: string; amt: string; active: boolean; shown: number; red: number; big?: boolean}> = ({y, name, amt, active, shown, red, big}) => {
	const amtColor = red > 0.5 ? C.red : C.ink;
	return (
		<div style={{position: 'absolute', left: 34, right: 34, top: y, height: STEP - 12, borderRadius: 10, background: active ? 'rgba(44,212,122,.9)' : 'transparent', opacity: shown, transform: `translateY(${(1 - shown) * 14}px)`, display: 'flex', alignItems: 'center', padding: '0 16px', fontFamily: MONO, fontWeight: 700, fontSize: big ? 46 : 40, color: C.ink}}>
			<span style={{whiteSpace: 'nowrap'}}>{name}</span>
			<span style={{flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', color: active ? C.ink : C.faint, margin: '0 10px', letterSpacing: 2}}>{'.'.repeat(60)}</span>
			<span style={{color: active ? C.ink : amtColor}}>{amt}</span>
		</div>
	);
};

const microRects = Array.from({length: MICRO_N}, (_, i) => {
	const r = Math.sin(i * 12.9898) * 43758.5453;
	const f = r - Math.floor(r);
	return {w: 220 + f * 260, a: 60 + (1 - f) * 40};
});

const Receipt: React.FC<{t: number}> = ({t}) => {
	const p = printedAt(t);
	const red = ramp(t, at(78), 0.5);
	const shown = (y: number) => interpolate(p, [y + 20, y + 60], [0, 1], clamp);
	const activeIdx = ITEMS.findIndex((it, i) => t >= at(it.cue) - 0.05 && t < (i < 8 ? at(ITEMS[i + 1].cue) - 0.05 : at(44) - 0.05));
	const subActive = t >= at(44) - 0.05 && t < at(53) - 0.05;
	const moreActive = t >= at(53) - 0.05 && t < at(61);
	const feeActive = t >= at(64) - 0.05 && t < at(74);
	const microShown = interpolate(p, [MICRO_Y, MICRO_Y + MICRO_H], [0, MICRO_N], clamp);
	return (
		<div style={{position: 'relative', width: RW, height: p, background: C.paper, overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,.7)', borderRadius: '4px 4px 0 0'}}>
			{/* header */}
			<div style={{position: 'absolute', top: 36, width: '100%', textAlign: 'center', fontFamily: MONO, color: C.ink}}>
				<div style={{fontSize: 30, fontWeight: 700, letterSpacing: 6, color: '#6B6960'}}>*** RECEIPT ***</div>
				<div style={{fontSize: 88, fontWeight: 800, marginTop: 10, letterSpacing: 4}}>VOO</div>
				<div style={{fontSize: 30, fontWeight: 600, color: '#55534C'}}>Vanguard S&amp;P 500 ETF</div>
			</div>
			<Dashed y={250} />
			<div style={{position: 'absolute', top: 278, left: 50, right: 50, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 800, fontSize: 48, color: C.ink}}>
				<span>YOU PUT IN</span>
				<span>$100.00</span>
			</div>
			<Dashed y={372} />
			{ITEMS.map((it, i) => (
				<Row key={it.name} y={itemY(i) + 6} name={it.name} amt={it.amt} active={i === activeIdx} shown={shown(itemY(i))} red={red} />
			))}
			<Dashed y={SUB_Y - 10} />
			<div style={{position: 'absolute', left: 34, right: 34, top: SUB_Y + 8, height: 84, borderRadius: 12, border: `4px solid ${C.ink}`, background: subActive ? C.green : 'transparent', opacity: shown(SUB_Y), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', fontFamily: MONO, fontWeight: 800, fontSize: 42, color: C.ink}}>
				<span>TOP 9 COMPANIES</span>
				<span style={{color: red > 0.5 && !subActive ? C.red : C.ink}}>$36.83</span>
			</div>
			<Row y={MORE_Y} name="+ ~490 MORE COMPANIES" amt="$63.17" active={moreActive} shown={shown(MORE_Y)} red={red} />
			{/* the long tail: one tiny line per company */}
			<svg style={{position: 'absolute', left: 60, top: MICRO_Y}} width={RW - 120} height={MICRO_H}>
				{microRects.slice(0, Math.floor(microShown)).map((m, i) => (
					<rect key={i} x={0} y={i * MICRO_STEP} width={m.w} height={2.2} fill={red > 0.5 ? 'rgba(229,72,77,.55)' : `rgba(22,24,28,${m.a / 260})`} />
				))}
				{microRects.slice(0, Math.floor(microShown)).map((m, i) => (
					<rect key={`a${i}`} x={RW - 120 - (40 + (m.a - 60))} y={i * MICRO_STEP} width={40 + (m.a - 60)} height={2.2} fill={red > 0.5 ? 'rgba(229,72,77,.45)' : 'rgba(22,24,28,.18)'} />
				))}
			</svg>
			<Dashed y={TOTAL_Y - 16} />
			<div style={{position: 'absolute', top: TOTAL_Y + 6, left: 50, right: 50, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 800, fontSize: 56, color: C.ink, opacity: shown(TOTAL_Y)}}>
				<span>TOTAL</span>
				<span style={{color: red > 0.5 ? C.red : C.ink}}>$100.00</span>
			</div>
			<div style={{position: 'absolute', left: 34, right: 34, top: FEE_Y, height: 96, borderRadius: 12, background: feeActive ? C.green : 'transparent', opacity: shown(FEE_Y), display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 16px', fontFamily: MONO, fontWeight: 700, color: C.ink}}>
				<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 38}}>
					<span>YEARLY COST TO HOLD</span>
					<span>$0.03</span>
				</div>
				<div style={{fontSize: 26, fontWeight: 600, color: feeActive ? C.ink : '#6B6960'}}>expense ratio 0.03%</div>
			</div>
			<div style={{position: 'absolute', top: FOOT_Y, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 600, color: '#6B6960', opacity: shown(FOOT_Y), lineHeight: 1.5}}>
				<div>ILLUSTRATION · WEIGHTS AS OF 11/30/2026</div>
				<div>SOURCE: VANGUARD · NOT ADVICE</div>
			</div>
		</div>
	);
};

/* ---------- titles (top band) ---------- */
const TITLES: {from: number; to: number; node: React.ReactNode}[] = [];
const Title: React.FC<{t: number}> = ({t}) => {
	const beats: {a: number; b: number; el: React.ReactNode}[] = [
		{a: 0, b: at(11), el: <><span style={{color: C.green}}>$100</span> of VOO</>},
		{a: at(11), b: at(44), el: <>Where your <span style={{color: C.green}}>$100</span> sits</>},
		{a: at(44), b: at(52), el: <><span style={{color: C.green}}>$37</span> in just 9 companies</>},
		{a: at(52), b: at(62), el: <>The other <span style={{color: C.green}}>$63</span>: ~490 more</>},
		{a: at(62), b: at(74), el: <>Yearly cost: <span style={{color: C.green}}>3¢</span></>},
		{a: at(74), b: 99, el: <span style={{color: C.red}}>Market drops → every line drops</span>},
	];
	return (
		<>
			{beats.map((bt, i) => {
				const o = i === 0 ? 1 - ramp(t, bt.b - 0.2, 0.15) : Math.min(ramp(t, bt.a - 0.04, 0.2), 1 - ramp(t, bt.b - 0.2, 0.15));
				if (o <= 0.001) return null;
				return (
					<div key={i} style={{position: 'absolute', top: 228, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: i === 5 ? 56 : 64, letterSpacing: -1.5, color: C.white, opacity: o, transform: `translateY(${(1 - o) * 8}px)`}}>
						{bt.el}
					</div>
				);
			})}
		</>
	);
};
void TITLES;

/* ---------- captions (display overrides so numbers read as numbers) ---------- */
const OVERRIDE: Record<number, string> = {
	2: '$100', 3: '', 4: '', 6: 'VOO.',
	11: '$8.15', 12: '', 13: '', 14: '', 15: '',
	19: '$5.82', 20: '', 23: '$5.71', 24: '', 27: '$4.91', 28: '',
	33: '$4.01', 34: '', 35: '', 46: '$37', 47: '', 54: '$63?',
	58: '490', 59: '', 60: '', 72: '3¢.', 73: '',
};
const HL = /^(\$|3¢|490|VOO|nine)/i;
const RED = /^drops/i;
type Tok = {w: string; s: number; e: number};
const TOKS: Tok[] = WORDS.map((w, i) => ({w: i in OVERRIDE ? OVERRIDE[i] : w.w, s: w.s, e: w.e}));
const chunks: Tok[][] = (() => {
	const out: Tok[][] = [];
	let cur: Tok[] = [];
	TOKS.forEach((tk, i) => {
		if (tk.w) cur.push(tk);
		const raw = WORDS[i].w;
		const len = cur.map((x) => x.w).join(' ').length;
		const end = /[.,?!:]$|\.\.\.$/.test(raw) || cur.length >= 4 || len >= 17 || i === WORDS.length - 1;
		if (end && cur.length) {
			out.push(cur);
			cur = [];
		}
	});
	// never leave a lone short word as its own chunk
	for (let i = out.length - 1; i > 0; i--) {
		if (out[i].length === 1 && out[i][0].w.length <= 4) {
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
		<div style={{position: 'absolute', left: 90, right: 150, top: 1405, display: 'flex', justifyContent: 'center'}}>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.12, textAlign: 'center', color: C.white, opacity: appear, transform: `translateY(${(1 - appear) * 10}px)`, textShadow: '0 4px 18px rgba(0,0,0,.9)'}}>
				{c.map((w, i) => {
					const clean = w.w.replace(/\.\.\.$/, '');
					const hl = HL.test(clean);
					const spoken = t >= w.s - 0.03;
					return (
						<span key={i} style={{color: RED.test(clean) ? C.red : hl ? C.green : C.white, opacity: spoken ? 1 : 0.55}}>
							{clean}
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

export const VooReceipt: React.FC = () => {
	const {t} = useT();
	const {s, ty} = camera(t);
	const drop = ramp(t, at(80), 0.8);
	return (
		<AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 40%, #15181C 0%, ${C.bg} 62%)`}}>
			{/* receipt */}
			<div style={{position: 'absolute', left: (1080 - RW * s) / 2, top: ty + drop * 36, width: RW, transform: `scale(${s}) rotate(${-drop * 1.2}deg)`, transformOrigin: 'top left'}}>
				<Receipt t={t} />
			</div>
			{/* printer slot at the very top of the receipt (only while the header is near the top) */}
			<div style={{position: 'absolute', left: 120, right: 120, top: TOP_LIMIT - 22, height: 26, borderRadius: 13, background: '#1C1F24', border: '2px solid #2A2D33', opacity: interpolate(ty, [TOP_LIMIT - 80, TOP_LIMIT], [0, 1], clamp) * (1 - ramp(t, at(54), 0.4)) + ramp(t, at(54), 0.4) * 0}} />
			{/* top mask so the paper slides under the title band */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 352, background: `linear-gradient(${C.bg} 0%, ${C.bg} 90%, rgba(11,12,14,0) 100%)`}} />
			{/* bottom mask under captions */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1320, bottom: 0, background: `linear-gradient(rgba(11,12,14,0) 0%, ${C.bg} 18%, ${C.bg} 100%)`}} />
			<Brand />
			<Title t={t} />
			<div style={{position: 'absolute', top: 1342, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 24, fontWeight: 500, color: C.dim, opacity: ramp(t, at(10), 0.4)}}>
				Illustration · fund weights as of 11/30/2026 · Source: Vanguard
			</div>
			<Captions t={t} />
			<Audio src={staticFile('swg/t001/voice.wav')} />
		</AbsoluteFill>
	);
};
