import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Icon} from '@phosphor-icons/react';
import {SfxContext} from '../../story/components/Chrome';
import {cueSec, type Narration} from '../../story/lib/narration';
import {E, kf, mix, sp, type SpringName} from '../../story/lib/motion';

/** Creator-specified palette: #0B0D0F charcoal, #10B981 emerald, crisp white. */
export const C = {bg: '#0B0D0F', ink: '#FFFFFF', body: '#C6CDD4', muted: '#8B949E', line: 'rgba(255,255,255,0.16)', track: 'rgba(255,255,255,0.10)', em: '#10B981', emHi: '#34E3A6', emDeep: '#067A55', onEm: '#03140D'};
export const FONT = 'Inter, sans-serif';
/** Mobile safe zone used for all focal content. */
export const SAFE = {left: 120, right: 960, w: 840, cx: 540};

/* ---------- time: everything is in absolute seconds ---------- */
const NarrationCtx = React.createContext<Narration | null>(null);
export const NarrationProvider = NarrationCtx.Provider;
export const useNarration = () => {
	const n = React.useContext(NarrationCtx);
	if (!n) throw new Error('NarrationProvider missing');
	return n;
};
export const useT = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = useNarration();
	return {
		t: frame / fps,
		/** seconds at which a word starts */
		cue: (line: string, word?: string, off = 0) => cueSec(n, line, word) + off,
		end: (line: string, word?: string, off = 0) => cueSec(n, line, word, 'end') + off,
		/** spring 0→1 from `at` seconds */
		s: (at: number, c: SpringName = 'bouncy') => sp(frame, fps, at * fps, c),
		/** eased 0→1 from `at` over `dur` seconds */
		p: (at: number, dur: number, e: (x: number) => number = E.out) => kf(frame / fps, [at, at + dur], [0, 1], e),
		/** quick scale bump on a spoken word */
		bump: (at: number, amp = 0.08) => {
			const x = frame / fps - at;
			return x < 0 || x > 0.5 ? 1 : 1 + amp * Math.sin((x / 0.5) * Math.PI) * Math.exp(-x * 3);
		},
	};
};

/* ---------- primitives ---------- */
export const At: React.FC<{x?: number; y: number; s?: number; r?: number; o?: number; z?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, s = 1, r = 0, o = 1, z, children, style}) =>
	o <= 0.002 || s <= 0.002 ? null : (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: Math.min(1, o), zIndex: z, fontFamily: FONT, ...style}}>{children}</div>
	);

export const Txt: React.FC<{size: number; color?: string; weight?: number; ls?: number; glow?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.ink, weight = 800, ls, glow = 0, children, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: weight, color, letterSpacing: ls ?? -size * 0.03, lineHeight: 1.06, whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums', textShadow: glow ? `0 0 ${size * 0.18}px rgba(16,185,129,${0.55 * glow}), 0 0 ${size * 0.5}px rgba(16,185,129,${0.35 * glow})` : undefined, ...style}}>{children}</div>
);

/** Frosted glass surface: sheen + thin border (no live backdrop blur, which would flicker between frames). */
export const glass = (glow = 0, r = 48): React.CSSProperties => ({
	borderRadius: r,
	background: 'linear-gradient(160deg, rgba(255,255,255,0.105) 0%, rgba(255,255,255,0.035) 38%, rgba(255,255,255,0.05) 100%), rgba(15,19,22,0.9)',
	border: `1.5px solid ${glow > 0 ? `rgba(${Math.round(mix(255, 16, glow))},${Math.round(mix(255, 185, glow))},${Math.round(mix(255, 129, glow))},${mix(0.16, 0.95, glow)})` : C.line}`,
	boxShadow: `0 40px 90px rgba(0,0,0,.55), inset 0 1.5px 0 rgba(255,255,255,.16)${glow > 0 ? `, 0 0 ${70 * glow}px rgba(16,185,129,${0.38 * glow}), inset 0 0 ${60 * glow}px rgba(16,185,129,${0.08 * glow})` : ''}`,
	boxSizing: 'border-box',
});

export const Pill: React.FC<{children: React.ReactNode; solid?: boolean; size?: number; icon?: Icon; glow?: number; style?: React.CSSProperties}> = ({children, solid, size = 38, icon: I, glow = 0, style}) => (
	<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.38, padding: `${size * 0.48}px ${size * 0.8}px`, borderRadius: 999, border: `1.5px solid ${solid ? C.emHi : 'rgba(16,185,129,.7)'}`, background: solid ? C.em : '#101A17', color: solid ? C.onEm : C.ink, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.015, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: `0 16px 40px rgba(0,0,0,.5)${glow ? `, 0 0 ${46 * glow}px rgba(16,185,129,${0.5 * glow})` : ''}`, ...style}}>
		{I && <I size={size * 1.15} weight="fill" color={solid ? C.onEm : C.em} />}
		{children}
	</div>
);

/** Ticker that pops letter by letter as it is spelled out; a faint ghost holds its place before. */
export const Ticker: React.FC<{text: string; from: number; to: number; size?: number}> = ({text, from, to, size = 172}) => {
	const {s, t} = useT();
	const step = (to - from) / text.length;
	return (
		<div style={{display: 'flex', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.035, color: '#fff'}}>
			{text.split('').map((ch, i) => {
				const at = from + i * step - 0.05;
				const p = s(at, 'bouncy');
				const on = t >= at;
				return <span key={i} style={{display: 'inline-block', color: on ? '#fff' : 'rgba(255,255,255,0.13)', transform: on ? `translateY(${(1 - p) * 26}px) scale(${0.72 + 0.28 * p})` : undefined, textShadow: on ? `0 0 ${34 * Math.max(0, 1 - (t - at) * 2)}px rgba(16,185,129,.9)` : undefined}}>{ch}</span>;
			})}
		</div>
	);
};

export const Bar: React.FC<{p: number; w: number; h?: number; max: number}> = ({p, w, h = 24, max}) => (
	<div style={{width: w, height: h, borderRadius: h, background: C.track, position: 'relative'}}>
		<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${max * p}%`, minWidth: p > 0.01 ? h : 0, borderRadius: h, background: `linear-gradient(90deg, ${C.emDeep}, ${C.em} 60%, ${C.emHi})`, boxShadow: '0 0 26px rgba(16,185,129,.6)'}} />
	</div>
);

/** Growth line with a glowing tip; decorative, so it carries no axis or values. */
export const GrowthLine: React.FC<{pts: [number, number][]; p: number; w: number; h: number; o?: number; stroke?: number; id: string; tip?: boolean}> = ({pts, p, w, h, o = 1, stroke = 7, id, tip}) => {
	if (p <= 0) return null;
	const X = (x: number) => x * w;
	const Y = (y: number) => h - y * h;
	const k = p * (pts.length - 1);
	const i = Math.min(pts.length - 2, Math.floor(k));
	const f = k - i;
	const tipPt: [number, number] = [mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)];
	const shown = [...pts.slice(0, i + 1), tipPt];
	const d = shown.map(([x, y], j) => `${j ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('');
	return (
		<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
			<defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.em} stopOpacity={0.4} /><stop offset="1" stopColor={C.em} stopOpacity={0} /></linearGradient></defs>
			<path d={`${d}L${X(tipPt[0])},${h}L${X(pts[0][0])},${h}Z`} fill={`url(#${id})`} />
			<path d={d} fill="none" stroke={C.em} strokeOpacity={0.3} strokeWidth={stroke * 3} strokeLinejoin="round" strokeLinecap="round" />
			<path d={d} fill="none" stroke={C.emHi} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" />
			{tip && <><circle cx={X(tipPt[0])} cy={Y(tipPt[1])} r={26} fill={C.em} opacity={0.3} /><circle cx={X(tipPt[0])} cy={Y(tipPt[1])} r={12} fill="#fff" /></>}
		</svg>
	);
};

/** Directional motion blur for swipes/whips; v is px per second. */
export const MotionBlur: React.FC<{vx?: number; vy?: number; id: string; children: React.ReactNode}> = ({vx = 0, vy = 0, id, children}) => {
	const bx = Math.min(34, Math.abs(vx) / 260);
	const by = Math.min(34, Math.abs(vy) / 260);
	const on = bx > 0.8 || by > 0.8;
	return (
		<>
			{on && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} colorInterpolationFilters="sRGB" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter></svg>}
			<AbsoluteFill style={on ? {filter: `url(#${id})`} : undefined}>{children}</AbsoluteFill>
		</>
	);
};

/** Matte charcoal + slowly expanding radial grid + vignette. */
export const Backdrop: React.FC<{blur?: number; glow?: number; glowY?: number}> = ({blur = 0, glow = 1, glowY = 800}) => {
	const {t} = useT();
	const gap = 118;
	const o = (t * 26) % gap;
	const rings = Array.from({length: 12}, (_, i) => i * gap + o);
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<AbsoluteFill style={{background: `radial-gradient(720px 820px at ${540 + 60 * Math.sin(t * 0.5)}px ${glowY + 50 * Math.cos(t * 0.37)}px, rgba(16,185,129,${0.17 * glow}), transparent 72%)`}} />
			<AbsoluteFill style={{filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>
				<svg width={1080} height={1920}>
					<g transform={`translate(540 ${glowY})`} stroke="#fff" fill="none">
						{rings.map((r, i) => <circle key={i} r={r} strokeWidth={1.5} opacity={0.2 * Math.min(1, r / 200) * Math.max(0, 1 - r / 1400)} />)}
						<g transform={`rotate(${t * 1.1})`}>
							{Array.from({length: 24}).map((_, i) => {
								const a = (i / 24) * Math.PI * 2;
								return <line key={i} x1={Math.cos(a) * 130} y1={Math.sin(a) * 130} x2={Math.cos(a) * 1250} y2={Math.sin(a) * 1250} strokeWidth={1.5} opacity={0.085} />;
							})}
						</g>
					</g>
				</svg>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(115% 72% at 50% 44%, transparent 48%, rgba(0,0,0,0.7) 100%)'}} />
		</AbsoluteFill>
	);
};

/* ---------- sound ---------- */
const EXTRA = ['register', 'lock', 'impact', 'knock'];
export const Sfx: React.FC<{at: number; n: 'whoosh' | 'whoosh-soft' | 'pop' | 'coin' | 'cash' | 'card' | 'paper' | 'thud' | 'stamp' | 'chime' | 'tick' | 'click' | 'register' | 'lock' | 'impact' | 'knock'; v?: number}> = ({at, n, v = 0.35}) => {
	const {enabled, master} = React.useContext(SfxContext);
	const {fps} = useVideoConfig();
	if (!enabled) return null;
	return (
		<Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(1.5 * fps)} layout="none" name={`sfx:${n}`}>
			<Html5Audio src={staticFile(EXTRA.includes(n) ? `motion/credit-over-debit/sfx/${n}.wav` : `sfx/${n}.wav`)} volume={v * master} />
		</Sequence>
	);
};

/* ---------- captions ---------- */
export const Captions: React.FC<{skip: string[]}> = ({skip}) => {
	const n = useNarration();
	const {t} = useT();
	const pages = React.useMemo(() => {
		const out: {text: string; start: number; end: number}[][] = [];
		for (const l of n.lines) {
			if (skip.includes(l.id)) continue;
			let cur: typeof l.words = [];
			for (const w of l.words) {
				if (cur.length && (cur.length >= 4 || cur.map((c) => c.text).join(' ').length + w.text.length > 18 || /[.,?]$/.test(cur[cur.length - 1].text))) { out.push(cur); cur = []; }
				cur.push(w);
			}
			if (cur.length) out.push(cur);
		}
		return out;
	}, [n, skip]);
	const i = pages.findIndex((p, k) => t >= p[0].start - 0.05 && t < Math.min((pages[k + 1]?.[0].start ?? 1e9) - 0.05, p[p.length - 1].end + 0.35));
	if (i < 0) return null;
	return (
		<div style={{position: 'absolute', left: SAFE.left, width: SAFE.w, top: 1408, height: 84, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: FONT, fontWeight: 800, fontSize: 58, letterSpacing: -1.4, whiteSpace: 'nowrap'}}>
			{pages[i].map((w, k) => {
				const next = pages[i][k + 1];
				const said = t >= w.start - 0.05;
				const now = said && t < (next ? next.start - 0.05 : w.end + 0.1);
				return <span key={k} style={{color: now ? C.emHi : '#fff', opacity: said ? 1 : 0.34, textShadow: '0 3px 14px rgba(0,0,0,.9)'}}>{w.text.replace(/[.,]$/, '')}</span>;
			})}
		</div>
	);
};
