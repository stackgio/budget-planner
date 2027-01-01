import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxContext} from '../../story/components/Chrome';
import {cueSec, type Narration} from '../../story/lib/narration';
import {E, wobble} from '../../story/lib/motion';

/** This video runs on seconds (60 fps), keyed to spoken words through `cue`. */
export const C = {bg: '#0D0D0F', card: '#15171A', line: '#2A2E33', white: '#FFFFFF', green: '#10B981', greenHi: '#34D399', gray: '#9CA3AF', slate: '#475569'};
export const FONT = 'Inter, sans-serif';

const Ctx = React.createContext<Narration | null>(null);
export const TimeProvider = Ctx.Provider;
export const useT = () => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const n = React.useContext(Ctx)!;
	const cue = (line: string, word?: string, off = 0) => cueSec(n, line, word) + off;
	return {t, cue, s: (at: number) => spr(t, at)};
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** The brief's spring: stiffness 260, damping 22. */
export const spr = (t: number, at: number, stiffness = 260, damping = 22) => (t <= at ? 0 : spring({frame: (t - at) * 60, fps: 60, config: {stiffness, damping, mass: 1}}));
export const pr = (t: number, at: number, dur: number, e: (x: number) => number = E.out) => e(clamp01((t - at) / dur));
/** Small camera kick that lands on a beat and settles. */
export const kick = (t: number, beats: number[], amp = 0.03) => beats.reduce((a, b) => a + (t < b ? 0 : amp * Math.min(1, (t - b) / 0.07) * Math.exp(-(t - b) * 4)), 0);

type Pose = {x?: number; y?: number; s?: number; r?: number; o?: number};
/** Moves children through `pose(t)` and adds directional motion blur from the real velocity. */
export const Move: React.FC<{pose: (t: number) => Pose; children: React.ReactNode; origin?: string; z?: number}> = ({pose, children, origin = '540px 850px', z}) => {
	const {t} = useT();
	const id = React.useId().replace(/:/g, '');
	const d = {x: 0, y: 0, s: 1, r: 0, o: 1};
	const a = {...d, ...pose(t)};
	const b = {...d, ...pose(t - 1 / 60)};
	if (a.o <= 0.002 || a.s <= 0.002) return null;
	const cap = (v: number) => (v < 1.5 ? 0 : Math.min(34, v * 0.28));
	const bs = Math.abs(a.s - b.s) * 75;
	const bx = cap(Math.abs(a.x - b.x)) + Math.min(14, bs < 0.8 ? 0 : bs);
	const by = cap(Math.abs(a.y - b.y)) + Math.min(14, bs < 0.8 ? 0 : bs);
	const on = bx + by > 0.9;
	return (
		<>
			{on && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter></svg>}
			<AbsoluteFill style={{transform: `translate(${a.x}px,${a.y}px) scale(${a.s}) rotate(${a.r}deg)`, transformOrigin: origin, opacity: a.o, filter: on ? `url(#${id})` : undefined, zIndex: z}}>{children}</AbsoluteFill>
		</>
	);
};

/** Centre children on a point. */
export const At: React.FC<{x?: number; y: number; s?: number; o?: number; r?: number; children: React.ReactNode}> = ({x = 540, y, s = 1, o = 1, r = 0, children}) =>
	o <= 0.002 || s <= 0.002 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: Math.min(1, o)}}>{children}</div>;

export const T: React.FC<{size: number; color?: string; w?: number; ls?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.white, w = 900, ls, children, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: w, color, letterSpacing: ls ?? -size * 0.03, lineHeight: 1, whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums', ...style}}>{children}</div>
);

/** Word that slams in from large with blur. */
export const Slam: React.FC<{at: number; y: number; x?: number; size: number; color?: string; from?: number; glow?: boolean; children: React.ReactNode}> = ({at, y, x = 540, size, color, from = 1.7, glow, children}) => {
	const {t} = useT();
	const p = spr(t, at);
	if (t <= at) return null;
	const b = Math.max(0, 1 - (t - at) / 0.13) * 14;
	return (
		<At x={x} y={y} s={from + (1 - from) * p} o={(t - at) / 0.07}>
			<T size={size} color={color} style={{filter: b > 0.5 ? `blur(${b}px)` : undefined, textShadow: glow ? '0 0 70px rgba(16,185,129,.55)' : '0 10px 40px rgba(0,0,0,.6)'}}>{children}</T>
		</At>
	);
};

export const Bg: React.FC<{zoom?: number}> = ({zoom = 1}) => {
	const f = useCurrentFrame();
	const k = f / 2;
	const o = (k * 0.5) % 90;
	const pulse = 1 + 0.14 * Math.sin(k * 0.07);
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<div style={{position: 'absolute', inset: -180, transform: `scale(${zoom}) translate(${o}px,${o}px)`, backgroundImage: 'linear-gradient(rgba(255,255,255,.04) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.04) 2px,transparent 2px)', backgroundSize: '90px 90px'}} />
			<AbsoluteFill style={{opacity: pulse, background: `radial-gradient(720px 760px at ${540 + wobble(k, 2, 0.6, 90)}px ${850 + wobble(k, 5, 0.5, 70)}px, rgba(16,185,129,.2), rgba(16,185,129,.06) 50%, transparent 78%)`}} />
		</AbsoluteFill>
	);
};

/** Vignette and film grain, above everything except captions. */
export const Finish: React.FC = () => {
	const f = Math.floor(useCurrentFrame() / 3);
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(115% 72% at 50% 46%, transparent 56%, rgba(0,0,0,.6) 100%)'}} />
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('motion/dividends-206-to-1000/grain.png')})`, backgroundPosition: `${(f * 137) % 360}px ${(f * 211) % 360}px`, opacity: 0.55}} />
		</>
	);
};

const EXTRA = ['register', 'lock', 'impact'];
export const Sfx: React.FC<{at: number; n: string; v?: number}> = ({at, n, v = 0.35}) => {
	const {enabled, master} = React.useContext(SfxContext);
	const {fps} = useVideoConfig();
	if (!enabled) return null;
	return (
		<Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={fps * 2} layout="none" name={`sfx:${n}`}>
			<Html5Audio src={staticFile(EXTRA.includes(n) ? `motion/credit-over-debit/sfx/${n}.wav` : `sfx/${n}.wav`)} volume={v * master} />
		</Sequence>
	);
};

export const Burst: React.FC<{at: number; x?: number; y: number; r?: number; n?: number}> = ({at, x = 540, y, r = 330, n = 16}) => {
	const {t} = useT();
	const u = (t - at) / 0.6;
	if (u <= 0 || u >= 1) return null;
	const p = E.out(u);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}).map((_, i) => {
				const a = (i / n) * Math.PI * 2 + 0.2;
				const r0 = r * (0.4 + 0.6 * p);
				const r1 = r0 + 60 * (1 - p);
				return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={C.greenHi} strokeWidth={8} strokeLinecap="round" opacity={1 - p} />;
			})}
		</svg>
	);
};

/* ---- captions: one short page at a time, spoken word lit ---- */
type W = {text: string; start: number; end: number};
const money = (ws: W[]): W[] => {
	const out: W[] = [];
	for (let i = 0; i < ws.length; i++) {
		const nx = ws[i + 1];
		if (nx && /^dollars?/.test(nx.text)) {
			out.push({text: `$${ws[i].text}`, start: ws[i].start, end: nx.end});
			i++;
		} else out.push(ws[i]);
	}
	return out;
};
export const Captions: React.FC<{narration: Narration; hide: [number, number]}> = ({narration, hide}) => {
	const {t} = useT();
	const ps = React.useMemo(() => {
		const out: W[][] = [];
		for (const l of narration.lines) {
			let cur: W[] = [];
			for (const w of money(l.words)) {
				if (cur.length && (cur.length >= 3 || [...cur, w].map((c) => c.text).join(' ').length > 17 || /[.,?]$/.test(cur[cur.length - 1].text))) { out.push(cur); cur = []; }
				cur.push(w);
			}
			if (cur.length) out.push(cur);
		}
		return out;
	}, [narration]);
	if (t >= hide[0] && t < hide[1]) return null;
	const i = ps.findIndex((p, k) => t >= p[0].start - 0.04 && t < Math.min((ps[k + 1]?.[0].start ?? 1e9) - 0.04, p[p.length - 1].end + 0.4));
	if (i < 0) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 1432, height: 90, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 66, letterSpacing: -1.5, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>
			{ps[i].map((w, k) => {
				const said = t >= w.start - 0.04;
				const now = said && t < (ps[i][k + 1] ? ps[i][k + 1].start - 0.04 : w.end + 0.12);
				const p = spr(t, w.start - 0.04);
				return <span key={k} style={{display: 'inline-block', color: now ? C.greenHi : C.white, opacity: said ? 1 : 0.35, transform: `translateY(${(1 - p) * 10}px) scale(${0.93 + 0.07 * p})`, textShadow: '0 4px 0 rgba(0,0,0,.6), 0 0 24px #000'}}>{w.text.replace(/[.,]$/, '')}</span>;
			})}
		</div>
	);
};
