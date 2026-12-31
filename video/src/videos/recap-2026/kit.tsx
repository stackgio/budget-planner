import React from 'react';
import type {Icon} from '@phosphor-icons/react';
import {Boat, Coins, LockSimple, PiggyBank, ShieldCheck, TrendUp, Umbrella, VideoCamera} from '@phosphor-icons/react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Narration} from '../../story/lib/narration';
import {TR, makeCue, type Cue, type TransitionIn} from './timeline';

export const C = {bg0: '#0B0D0E', bg1: '#14171A', card: '#171B1E', card2: '#1E2327', ink: '#F5F7F8', mute: '#9AA4B2', dim: '#4A525B', green: '#10B981', mint: '#34D399', deep: '#065F46', hair: 'rgba(255,255,255,0.08)', hair2: 'rgba(255,255,255,0.16)'};
export const FONT = 'Outfit, sans-serif';

/* ---------- time: every animation is a pure function of absolute seconds ---------- */
const Ctx = React.createContext<{t: number; c: Cue}>({t: 0, c: () => 0});
export const useT = () => React.useContext(Ctx);
export const Clock: React.FC<{narration: Narration; children: React.ReactNode}> = ({narration, children}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = React.useMemo(() => makeCue(narration), [narration]);
	return <Ctx.Provider value={{t: f / fps, c}}>{children}</Ctx.Provider>;
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const out = (x: number) => 1 - Math.pow(1 - clamp(x), 4);
export const io = (x: number) => { const v = clamp(x); return v < 0.5 ? 8 * v ** 4 : 1 - (-2 * v + 2) ** 4 / 2; };
export const pr = (t: number, at: number, d: number, e: (x: number) => number = out) => e((t - at) / d);
/** Damped spring 0->1. zeta .6 = 9.5% overshoot (the brief's 8-12%), settles in ~0.35 s. */
export const spr = (t: number, at: number, w = 19, z = 0.6) => {
	const x = t - at;
	if (x <= 0) return 0;
	const wd = w * Math.sqrt(1 - z * z);
	return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};
export const osc = (t: number, hz: number, amp: number, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph) * amp;
export const shake = (t: number, at: number, amp = 12) => { const x = t - at; if (x < 0 || x > 0.4) return [0, 0]; const d = (1 - x / 0.4) ** 2 * amp; return [Math.sin(x * 95) * d, Math.cos(x * 78) * d * 0.7]; };

/* ---------- directional motion blur ---------- */
export const Blur: React.FC<{x?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 0, y = 0, children, style}) => {
	const id = React.useId().replace(/:/g, '');
	const bx = Math.min(60, Math.abs(x)), by = Math.min(60, Math.abs(y));
	const on = bx > 0.8 || by > 0.8;
	return (
		<div style={{...style, filter: on ? `url(#${id})` : undefined}}>
			{on && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter></svg>}
			{children}
		</div>
	);
};

/** One shot: enters and leaves with a blurred camera move shared with its neighbour. */
export const Shot: React.FC<{cut: number; end: number; tin: TransitionIn; tout: TransitionIn; children: React.ReactNode}> = ({cut, end, tin, tout, children}) => {
	const {t} = useT();
	if (t < cut - TR / 2 || t >= end + (tout === 'none' ? 1 : TR / 2)) return null;
	const pIn = (x: number) => (tin === 'none' ? 1 : io((x - cut + TR / 2) / TR));
	const pOut = (x: number) => (tout === 'none' ? 0 : io((x - end + TR / 2) / TR));
	const DIR = {left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1]} as Record<string, number[]>;
	const pos = (x: number) => {
		const i = DIR[tin] ?? [0, 0], o = DIR[tout] ?? [0, 0];
		return [i[0] * (1 - pIn(x)) * 1120 - o[0] * pOut(x) * 1120, i[1] * (1 - pIn(x)) * 1960 - o[1] * pOut(x) * 1960];
	};
	const [x, y] = pos(t), [x2, y2] = pos(t + 1 / 60);
	const a = pIn(t), b = pOut(t);
	let s = 1 + 0.022 * clamp((t - cut) / Math.max(1, end - cut)); // slow push so nothing is ever static
	let o = 1;
	if (tin === 'zoom') { s *= mix(0.72, 1, a); o *= clamp(a * 2.2 - 0.7); }
	if (tout === 'zoom') { s *= mix(1, 1.65, b); o *= clamp(1 - b * 1.7); }
	if (tout === 'split') o *= t < end ? 1 : 0;
	const clip = tin === 'split' && a < 1 ? `inset(0 ${(1 - a) * 50}% 0 ${(1 - a) * 50}%)` : undefined;
	return (
		<AbsoluteFill style={{transform: `translate(${x}px,${y}px)`, clipPath: clip}}>
			<Blur x={(x2 - x) * 0.32} y={(y2 - y) * 0.32} style={{position: 'absolute', inset: 0}}>
				<AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: '540px 820px', opacity: o}}>{children}</AbsoluteFill>
			</Blur>
		</AbsoluteFill>
	);
};

export const Bg: React.FC = () => {
	const {t} = useT();
	return (
		<AbsoluteFill style={{background: `radial-gradient(1100px 1200px at ${540 + osc(t, 0.07, 90)}px ${800 + osc(t, 0.05, 80)}px, #1A1F22 0%, ${C.bg1} 38%, ${C.bg0} 100%)`}}>
			<AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.055) 1.6px, transparent 1.8px)', backgroundSize: '54px 54px', backgroundPosition: `${(t * 9) % 54}px ${(t * 14) % 54}px`, maskImage: 'radial-gradient(900px 1100px at 540px 820px, #000, transparent)'}} />
		</AbsoluteFill>
	);
};
export const Glow: React.FC<{x?: number; y: number; r?: number; o?: number; color?: string}> = ({x = 540, y, r = 520, o = 0.35, color = C.green}) => (
	<div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, background: `radial-gradient(circle, ${color}, transparent 68%)`, opacity: clamp(o)}} />
);

/* ---------- layout + type ---------- */
export const At: React.FC<{x?: number; y: number; s?: number; r?: number; o?: number; z?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, s = 1, r = 0, o = 1, z, children, style}) =>
	o <= 0.002 || s <= 0.002 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: clamp(o), zIndex: z, ...style}}>{children}</div>;
export const T: React.FC<{size: number; color?: string; w?: number; ls?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.ink, w = 800, ls, children, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: w, color, letterSpacing: ls ?? -size * 0.022, lineHeight: 1, whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums', ...style}}>{children}</div>
);
/** Headline line that springs up from below with vertical blur. */
export const Rise: React.FC<{at: number; y: number; x?: number; size: number; color?: string; w?: number; ls?: number; from?: number; children: React.ReactNode}> = ({at, y, x, size, color, w, ls, from = 130, children}) => {
	const {t} = useT();
	const p = spr(t, at), v = spr(t + 1 / 60, at) - p;
	return <At x={x} y={y + (1 - p) * from} o={(t - at) * 14}><Blur y={v * from * 0.5}><T size={size} color={color} w={w} ls={ls}>{children}</T></Blur></At>;
};
/** Slams down from large. */
export const Slam: React.FC<{at: number; y: number; x?: number; size: number; color?: string; w?: number; from?: number; children: React.ReactNode}> = ({at, y, x, size, color, w = 900, from = 1.7, children}) => {
	const {t} = useT();
	const p = spr(t, at, 24, 0.6);
	return <At x={x} y={y} s={mix(from, 1, p)} o={(t - at) * 16}><Blur x={clamp(1 - p) * 14} y={clamp(1 - p) * 14}><T size={size} color={color} w={w}>{children}</T></Blur></At>;
};
export const Card: React.FC<{w: number; h: number; r?: number; bg?: string; border?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({w, h, r = 44, bg = `linear-gradient(160deg, ${C.card2}, ${C.card} 60%)`, border = C.hair, children, style}) => (
	<div style={{position: 'relative', width: w, height: h, borderRadius: r, background: bg, boxShadow: `inset 0 0 0 1px ${border}, inset 0 1px 0 rgba(255,255,255,.07), 0 40px 90px rgba(0,0,0,.45)`, boxSizing: 'border-box', ...style}}>{children}</div>
);
export const Pill: React.FC<{children: React.ReactNode; solid?: boolean; size?: number; icon?: Icon; color?: string}> = ({children, solid, size = 36, icon: I, color = C.mint}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: size * 0.4, padding: `${size * 0.42}px ${size * 0.8}px`, borderRadius: 99, background: solid ? C.green : '#14191B', boxShadow: `inset 0 0 0 ${solid ? 0 : 1.5}px ${solid ? 'transparent' : 'rgba(52,211,153,.45)'}, 0 14px 40px rgba(0,0,0,.4)`, fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1, color: solid ? '#04130D' : C.ink, whiteSpace: 'nowrap', letterSpacing: size * 0.02}}>
		{I && <I size={size * 1.15} weight="bold" color={solid ? '#04130D' : color} />}{children}
	</div>
);
export const Ring: React.FC<{at: number; x?: number; y: number; r?: number; color?: string; d?: number; w?: number}> = ({at, x = 540, y, r = 620, color = C.mint, d = 0.6, w = 16}) => {
	const {t} = useT();
	const k = (t - at) / d;
	if (k < 0 || k > 1) return null;
	const R = mix(60, r, out(k));
	return <div style={{position: 'absolute', left: x - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: `${w * (1 - k)}px solid ${color}`, boxSizing: 'border-box', opacity: 1 - k}} />;
};
export const Spark: React.FC<{at: number; x?: number; y: number; n?: number; r0?: number; r?: number; color?: string}> = ({at, x = 540, y, n = 18, r0 = 160, r = 520, color = C.mint}) => {
	const {t} = useT();
	const k = (t - at) / 0.62;
	if (k < 0 || k > 1) return null;
	const p = out(k);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{Array.from({length: n}, (_, i) => {
				const a = (i / n) * 6.283 + (i % 3) * 0.12, R = mix(r0, r * (0.75 + 0.25 * ((i * 7) % 5) / 4), p), L = 70 * (1 - p);
				return <line key={i} x1={x + Math.cos(a) * R} y1={y + Math.sin(a) * R} x2={x + Math.cos(a) * (R + L)} y2={y + Math.sin(a) * (R + L)} stroke={i % 4 === 0 ? C.ink : color} strokeWidth={7} strokeLinecap="round" opacity={1 - k} />;
			})}
		</svg>
	);
};

/** Rolling counter with fixed-width digit cells (true tabular figures while spinning). */
export const Odometer: React.FC<{value: number; digits: number; size: number; color?: string; prefix?: string; suffix?: string; comma?: boolean; vel?: number}> = ({value, digits, size, color = C.ink, prefix, suffix, comma, vel = 0}) => {
	const cw = size * 0.655, h = size * 1.06;
	const cells: React.ReactNode[] = [];
	for (let k = digits - 1; k >= 0; k--) {
		const u = 10 ** k, raw = value / u, base = Math.floor(raw + 1e-9), frac = raw - base;
		const roll = k === 0 ? frac : clamp((frac - 0.9) * 10);
		const pos = (base % 10) + roll, lead = value < u && k > 0;
		cells.push(
			<div key={k} style={{width: k === 4 || (digits === 3 && k === 2) ? cw * 0.74 : cw, height: h, overflow: 'hidden', position: 'relative', opacity: lead ? 0.14 : 1}}>
				<Blur y={k < 3 ? vel * 9 : 0} style={{position: 'absolute', left: 0, right: 0, top: -pos * h}}>
					{Array.from({length: 11}, (_, i) => <div key={i} style={{height: h, lineHeight: `${h}px`, textAlign: 'center', display: 'flex', justifyContent: 'center'}}>{i % 10}</div>)}
				</Blur>
			</div>,
		);
		if (comma && k === 3) cells.push(<div key="c" style={{width: size * 0.22, height: h, lineHeight: `${h}px`, textAlign: 'center', opacity: lead ? 0.14 : 1}}>,</div>);
	}
	return <div style={{display: 'flex', alignItems: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: 0}}>{prefix && <div style={{marginRight: size * 0.03}}>{prefix}</div>}{cells}{suffix && <div style={{marginLeft: size * 0.04}}>{suffix}</div>}</div>;
};

/* ---------- the six wins (shared by the board, HUD, rail) ---------- */
export const WINS: {icon: Icon; label: string}[] = [
	{icon: VideoCamera, label: 'CREATING'}, {icon: TrendUp, label: '$10K INVESTED'}, {icon: ShieldCheck, label: 'ROTH IRA'},
	{icon: Umbrella, label: 'SAFETY FUND'}, {icon: Coins, label: 'DIVIDENDS'}, {icon: Boat, label: '1ST CRUISE'},
];
export {LockSimple, PiggyBank};
export const WinTile: React.FC<{i: number; open: number; pulse?: number}> = ({i, open, pulse = 0}) => {
	const {icon: I, label} = WINS[i];
	return (
		<Card w={404} h={252} r={40} border={open > 0.5 ? 'rgba(52,211,153,.5)' : C.hair} bg={open > 0.5 ? 'linear-gradient(160deg,#0E3B2C,#10211B 70%)' : undefined} style={{transform: `scale(${1 + pulse * 0.05}) rotateY(${(1 - Math.abs(1 - 2 * clamp(open))) * 70}deg)`}}>
			<div style={{position: 'absolute', left: 32, top: 30}}>{open > 0.5 ? <I size={92} weight="duotone" color={C.mint} /> : <LockSimple size={84} weight="fill" color="#6E7983" />}</div>
			<T size={34} w={700} color={open > 0.5 ? C.mint : '#6E7983'} style={{position: 'absolute', right: 32, top: 34}}>{`0${i + 1}`}</T>
			{open > 0.5 ? <T size={43} w={800} ls={-0.5} style={{position: 'absolute', left: 32, bottom: 34}}>{label}</T> : <div style={{position: 'absolute', left: 32, bottom: 42, width: 210, height: 24, borderRadius: 12, background: C.hair2}} />}
		</Card>
	);
};

/** Six-segment tracker: an open loop that fills with each win. */
export const Hud: React.FC<{times: number[]; from: number; to: number}> = ({times, from, to}) => {
	const {t} = useT();
	const o = clamp((t - from) * 5) * clamp((to - t) * 6);
	if (o <= 0) return null;
	const n = times.filter((x) => t >= x).length;
	return (
		<div style={{position: 'absolute', left: 120, top: 288, width: 840, opacity: o, display: 'flex', alignItems: 'center', gap: 12}}>
			<T size={34} w={700} color={C.mint} ls={1} style={{width: 150, textAlign: 'left'}}>{`WIN ${Math.max(1, n)}/6`}</T>
			{times.map((x, i) => <div key={i} style={{flex: 1, height: 12, borderRadius: 6, background: C.hair2, overflow: 'hidden'}}><div style={{width: `${pr(t, x, 0.45) * 100}%`, height: '100%', background: C.green, borderRadius: 6}} /></div>)}
		</div>
	);
};

/* ---------- captions: 1-3 word phrases, active word highlighted ---------- */
export const Captions: React.FC<{narration: Narration}> = ({narration}) => {
	const {t} = useT();
	const pages = React.useMemo(() => {
		const o: {w: {text: string; start: number; end: number}[]}[] = [];
		for (const l of narration.lines) {
			let cur: typeof l.words = [];
			const flush = () => { if (cur.length) o.push({w: cur}); cur = []; };
			for (const w of l.words) {
				if (cur.length && (cur.length >= 4 || (cur.map((x) => x.text).join(' ') + w.text).length > 17 || /[.,?]$/.test(cur[cur.length - 1].text))) flush();
				cur.push(w);
			}
			flush();
		}
		return o;
	}, [narration]);
	const L = 0.05;
	const i = pages.findIndex((p, k) => t >= p.w[0].start - L && t < Math.min((pages[k + 1]?.w[0].start ?? 1e9) - L, p.w[p.w.length - 1].end + 0.4));
	if (i < 0) return null;
	const ws = pages[i].w, on = spr(t, ws[0].start - L, 30, 0.62);
	return (
		<At y={1428} s={0.9 + 0.1 * on}>
			<div style={{display: 'flex', gap: 17, padding: '16px 34px 20px', borderRadius: 30, background: 'rgba(9,11,12,.86)', boxShadow: `inset 0 0 0 1px ${C.hair2}, 0 12px 40px rgba(0,0,0,.35)`}}>
				{ws.map((w, k) => {
					const now = t >= w.start - L && t < (ws[k + 1]?.start ?? 1e9) - L, said = t >= w.start - L;
					return <div key={k} style={{fontFamily: FONT, fontWeight: 800, fontSize: 68, lineHeight: 1.05, letterSpacing: -1, whiteSpace: 'nowrap', color: now ? C.mint : C.ink, opacity: said ? 1 : 0.42, transform: `translateY(${now ? -3 * spr(t, w.start - L, 30) : 0}px)`}}>{w.text.replace(/[.,]$/, '')}</div>;
				})}
			</div>
		</At>
	);
};
