import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import type {Icon} from '@phosphor-icons/react';
import {SfxContext} from '../../story/components/Chrome';
import {useCues} from '../../story/lib/cues';
import {E, mix, shake, sp, type SpringName} from '../../story/lib/motion';
import type {Narration} from '../../story/lib/narration';
import {cinematic, type Palette} from '../../story/theme';
import {LOGOS} from './logos';

/**
 * All timing in this video is in SECONDS, so it is frame-rate independent:
 *   const {t, c, spr, pr} = useT();  c('L4','500') → scene-local second the word is spoken.
 */
export const G = '#00E676';
export const RED = '#FF4B4B';
export const AMBER = '#FFB020';
export const P: Palette = {...cinematic, bg: '#0B0D0F', bg2: '#101417', paper: '#14191C', ink: '#FFFFFF', body: '#C9CED4', muted: '#8E979F', line: '#273035', accent: G, accentDeep: '#00994F', accentSoft: 'rgba(0,230,118,.15)', danger: RED};
export const FONT = 'Inter, sans-serif';
export const g = (a: number) => `rgba(0,230,118,${a})`;

export const useT = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const t = frame / fps;
	return {
		t,
		c: (line: string, word?: string, off = 0, edge: 'start' | 'end' = 'start') => cue(line, word, off, edge) / fps,
		/** spring 0→1 from second `at` */
		spr: (at: number, cfg: SpringName = 'bouncy') => sp(frame, fps, at * fps, cfg),
		/** eased 0→1 from second `at` over `dur` seconds */
		pr: (at: number, dur: number, e: (x: number) => number = E.out) => e(Math.min(1, Math.max(0, (t - at) / dur))),
	};
};
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export const Bg: React.FC<{color?: string; y?: number; k?: number}> = ({color = G, y = 820, k = 1}) => {
	const {sceneStartFrame, fps} = useCues();
	const t = (useCurrentFrame() + sceneStartFrame) / fps;
	const o = (t * 16) % 90;
	const pulse = 0.12 + 0.05 * Math.sin(t * 3.1);
	return (
		<AbsoluteFill style={{background: P.bg}}>
			<div style={{position: 'absolute', inset: -90, transform: `translate(${o}px,${o}px)`, backgroundImage: 'linear-gradient(rgba(255,255,255,.04) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.04) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
			<AbsoluteFill style={{background: `radial-gradient(${760 + 60 * Math.sin(t * 3.1)}px ${760 + 60 * Math.sin(t * 3.1)}px at ${540 + 60 * Math.sin(t * 0.9)}px ${y}px, ${color}, transparent 70%)`, opacity: pulse * k}} />
			<AbsoluteFill style={{background: 'radial-gradient(120% 75% at 50% 46%, transparent 50%, rgba(0,0,0,.6) 100%)'}} />
		</AbsoluteFill>
	);
};

export const At: React.FC<{x?: number; y: number; s?: number; r?: number; o?: number; z?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, s = 1, r = 0, o = 1, z, children, style}) =>
	o <= 0.002 || s <= 0.002 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: Math.min(1, o), zIndex: z, fontFamily: FONT, ...style}}>{children}</div>;

export const T: React.FC<{size: number; color?: string; weight?: number; ls?: number; glow?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = '#fff', weight = 900, ls, glow = 0, children, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: weight, color, letterSpacing: ls ?? -size * 0.03, lineHeight: 1.05, whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums', textShadow: glow ? `0 0 ${size * 0.35 * glow}px ${g(0.55)}` : undefined, ...style}}>{children}</div>
);

/** Camera: push + impact shake. `hits` are [second, amplitude]. */
export const Cam: React.FC<{z?: number; x?: number; y?: number; hits?: [number, number][]; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, hits = [], children}) => {
	const {t} = useT();
	const k = hits.reduce((a, [at, amp]) => { const h = shake(t * 30, at * 30, amp, 12); return {x: a.x + h.x, y: a.y + h.y}; }, {x: 0, y: 0});
	return <AbsoluteFill style={{transform: `translate(${x + k.x}px,${y + k.y}px) scale(${z})`, transformOrigin: '540px 820px'}}>{children}</AbsoluteFill>;
};

export const glass = (color = G, on = 1): React.CSSProperties => ({
	background: 'linear-gradient(145deg, rgba(48,62,60,.96) 0%, rgba(22,28,31,.97) 38%, rgba(13,17,19,.98) 100%)',
	border: `4px solid ${color}`,
	boxShadow: `0 26px 60px rgba(0,0,0,.6), 0 0 ${46 * on}px ${color === G ? g(0.38 * on) : color + '66'}, inset 0 2px 0 rgba(255,255,255,.22)`,
});

export const Card: React.FC<{w: number; h: number; label: string; sub?: string; color?: string; on?: number; size?: number; shine?: number}> = ({w, h, label, sub, color = G, on = 1, size, shine = -1}) => (
	<div style={{...glass(color, on), width: w, height: h, borderRadius: Math.min(w, h) * 0.13, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, overflow: 'hidden', position: 'relative', boxSizing: 'border-box'}}>
		<T size={size ?? w * 0.3} color={label === '?' ? color : '#fff'} glow={on}>{label}</T>
		{sub && <T size={w * 0.1} color={color} ls={1}>{sub}</T>}
		{shine > 0 && shine < 1 && <div style={{position: 'absolute', top: -h * 0.3, height: h * 1.6, width: w * 0.22, left: -w * 0.4 + shine * w * 1.7, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent)', transform: 'rotate(18deg)'}} />}
	</div>
);

export const Pill: React.FC<{children: React.ReactNode; color?: string; solid?: boolean; size?: number; icon?: Icon}> = ({children, color = G, solid, size = 44, icon: I}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: size * 0.35, padding: `${size * 0.42}px ${size * 0.75}px`, borderRadius: size, border: `4px solid ${color}`, background: solid ? color : 'rgba(17,22,24,.96)', color: solid ? '#04140B' : '#fff', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.01, whiteSpace: 'nowrap', boxShadow: `0 12px 34px rgba(0,0,0,.5), 0 0 30px ${color === G ? g(0.25) : color + '40'}`}}>
		{I && <I size={size * 1.15} weight="fill" color={solid ? '#04140B' : color} />}
		{children}
	</div>
);

/** Expanding rings: one-shot from `at`, or looping when `every` is set. */
export const Rings: React.FC<{at: number; x?: number; y: number; r?: number; n?: number; every?: number; end?: number; color?: string; dollar?: boolean}> = ({at, x = 540, y, r = 460, n = 3, every, end = 1e9, color = G, dollar}) => {
	const {t} = useT();
	if (t < at || t > end + 1) return null;
	const life = every ? every * n : 0.75;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}).map((_, i) => {
				const q = t - at - i * (every ?? 0.11);
				if (q < 0) return null;
				const p = every ? (q % life) / life : q / life;
				if (p >= 1) return null;
				const R = r * (every ? p : E.out(p));
				const o = (1 - p) * (every ? Math.min(1, p * 6) : 1) * Math.max(0, Math.min(1, (end - t) * 3 + 1));
				return (
					<g key={i} opacity={o}>
						<circle cx={x} cy={y} r={R} fill="none" stroke={color} strokeWidth={26 * (1 - p) + 4} opacity={0.22} />
						<circle cx={x} cy={y} r={R} fill="none" stroke={color} strokeWidth={5} />
						{dollar && [0.6, 2.5, 4.4].map((a) => <text key={a} x={x + Math.cos(a + i) * R} y={y + Math.sin(a + i) * R + 18} fontFamily={FONT} fontWeight={900} fontSize={54} fill={color} textAnchor="middle">$</text>)}
					</g>
				);
			})}
		</svg>
	);
};

/** Radial line burst. */
export const Burst: React.FC<{at: number; x?: number; y: number; r?: number; n?: number; color?: string}> = ({at, x = 540, y, r = 400, n = 16, color = G}) => {
	const {t} = useT();
	const p = (t - at) / 0.6;
	if (p < 0 || p >= 1) return null;
	const q = E.out(p);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}).map((_, i) => {
				const a = (i / n) * Math.PI * 2 + 0.2;
				const r0 = r * (0.5 + 0.5 * q);
				const l = 80 * (1 - q);
				return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * (r0 + l)} y2={y + Math.sin(a) * (r0 + l)} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - p} />;
			})}
		</svg>
	);
};

export const Flash: React.FC<{at: number; color?: string; k?: number; dur?: number}> = ({at, color = '#fff', k = 0.6, dur = 0.25}) => {
	const {t} = useT();
	const p = (t - at) / dur;
	return p < 0 || p >= 1 ? null : <AbsoluteFill style={{background: color, opacity: k * (1 - p)}} />;
};

/** Chapter header: 4 progress segments + "#n TICKER". Sits just under the top 15%. */
export const Head: React.FC<{n: number; ticker: string; at: number}> = ({n, ticker, at}) => {
	const {spr, pr} = useT();
	const p = spr(at, 'snappy');
	return (
		<>
			<div style={{position: 'absolute', left: 240, width: 600, top: 296, display: 'flex', gap: 12}}>
				{[1, 2, 3, 4].map((i) => (
					<div key={i} style={{flex: 1, height: 10, borderRadius: 5, background: P.line, overflow: 'hidden'}}>
						<div style={{height: '100%', width: `${(i < n ? 1 : i === n ? pr(0.2, 0.7) : 0) * 100}%`, background: G}} />
					</div>
				))}
			</div>
			<At y={372 - (1 - p) * -40} o={p} s={0.8 + 0.2 * p}>
				<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
					<div style={{background: G, borderRadius: 20, padding: '10px 18px'}}><T size={48} color="#04140B">#{n}</T></div>
					<T size={76} glow={0.6}>{ticker}</T>
				</div>
			</At>
		</>
	);
};

/** Company marks in a round glass badge. */
export const Logo: React.FC<{name: 'nvidia' | 'apple' | 'microsoft'; size: number}> = ({name, size}) =>
	name === 'microsoft' ? (
		<svg width={size} height={size} viewBox="0 0 24 24">
			{[['#F25022', 1.5, 1.5], ['#7FBA00', 12.5, 1.5], ['#00A4EF', 1.5, 12.5], ['#FFB900', 12.5, 12.5]].map(([f, x, y]) => <rect key={f} x={x} y={y} width={10} height={10} fill={String(f)} />)}
		</svg>
	) : (
		<svg width={size} height={size} viewBox="0 0 24 24"><path d={LOGOS[name]} fill={name === 'nvidia' ? '#76B900' : '#fff'} /></svg>
	);

export const Cursor: React.FC<{size?: number}> = ({size = 120}) => (
	<svg width={size} height={size} viewBox="0 0 24 24"><path d="M4,2L4,19.5L8.6,15.3L11.6,22L14.8,20.6L11.9,14.1L18,13.8Z" fill="#fff" stroke="#0B0D0F" strokeWidth={1.3} strokeLinejoin="round" /></svg>
);

const BASE = ['whoosh', 'whoosh-soft', 'pop', 'coin', 'cash', 'chime', 'tick', 'click', 'thud', 'stamp'];
const CREDIT = ['register', 'alert', 'impact', 'poof', 'knock'];
type Snd = 'whoosh' | 'whoosh-soft' | 'pop' | 'coin' | 'cash' | 'chime' | 'tick' | 'click' | 'thud' | 'stamp' | 'register' | 'alert' | 'impact' | 'poof' | 'knock' | 'slash' | 'glitch' | 'riser' | 'warn';
/** Sound effect at a scene-local second. */
export const S: React.FC<{at: number; n: Snd; v?: number}> = ({at, n, v = 0.4}) => {
	const {enabled, master} = React.useContext(SfxContext);
	const {fps} = useVideoConfig();
	if (!enabled) return null;
	const src = BASE.includes(n) ? `sfx/${n}.wav` : `motion/${CREDIT.includes(n) ? 'credit-over-debit' : 'four-etfs-2027'}/sfx/${n}.wav`;
	return <Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(1.4 * fps)} layout="none" name={`sfx:${n}`}><Html5Audio src={staticFile(src)} volume={v * master} /></Sequence>;
};

/* ---------- transitions ---------- */
type None = Record<string, never>;
const make = (C: React.FC<TransitionPresentationComponentProps<None>>) => (): TransitionPresentation<None> => ({component: C, props: {}});
/** Same card, same framing on both sides. */
export const cut = make(({children, presentationDirection: d, presentationProgress: p}) => <AbsoluteFill style={{opacity: d === 'entering' ? p : 1}}>{children}</AbsoluteFill>);
/** Digital glitch + whip-swipe left. */
export const glitchWhip = make(({children, presentationDirection: d, presentationProgress: p}) => {
	const e = E.inOut(p);
	const v = Math.sin(Math.PI * p);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateX(${d === 'entering' ? (1 - e) * 1080 : -e * 1080}px) skewX(${-v * 9}deg)`, filter: v > 0.15 ? `blur(${v * 9}px)` : undefined}}>{children}</AbsoluteFill>
			{d === 'entering' && v > 0.05 && Array.from({length: 13}).map((_, i) => {
				const k = Math.floor(p * 9) * 17 + i;
				return <div key={i} style={{position: 'absolute', left: hash(k) * 900 - 200, top: hash(k + 5) * 1900, width: 200 + hash(k + 9) * 800, height: 8 + hash(k + 3) * 46, background: i % 3 === 0 ? '#fff' : i % 3 === 1 ? G : '#0B0D0F', opacity: v * 0.8}} />;
			})}
		</AbsoluteFill>
	);
});
/** Pull-back: the old scene recedes in 3D, the new one settles from oversize. */
export const pullBack = make(({children, presentationDirection: d, presentationProgress: p}) => {
	const e = E.inOut(p);
	return d === 'exiting' ? (
		<AbsoluteFill style={{perspective: 1600, background: p > 0 ? P.bg : undefined}}><AbsoluteFill style={{transform: `scale(${1 - 0.75 * e}) rotateX(${e * 38}deg)`, opacity: 1 - Math.max(0, e * 1.6 - 0.6), borderRadius: p > 0 ? 60 : 0, overflow: 'hidden'}}>{children}</AbsoluteFill></AbsoluteFill>
	) : (
		<AbsoluteFill style={{transform: `scale(${mix(2.3, 1, e)})`, opacity: Math.min(1, Math.max(0, p * 2.4 - 0.7))}}>{children}</AbsoluteFill>
	);
});
/** Quick downward snap. */
export const snapDown = make(({children, presentationDirection: d, presentationProgress: p}) => {
	const e = E.back(p);
	return <AbsoluteFill style={{transform: `translateY(${d === 'entering' ? (e - 1) * 1920 : e * 1920}px)`}}>{children}{d === 'entering' && <div style={{position: 'absolute', left: 0, right: 0, top: -400, height: 400, background: P.bg}} />}</AbsoluteFill>;
});

/* ---------- captions ---------- */
const HOT = ['VOO', 'VGT', 'VXUS', 'SCHD', '500', '300', '8,500', '100', '2027', 'AI', 'dividends', 'paid', 'win', 'wins', 'four', 'follow', 'save', 'comments', 'goal', 'money'];
const BAD = ['guessing', 'mistake', 'stop'];
type W = {text: string; start: number; end: number};
const pages = (n: Narration) => {
	const out: {words: W[]; start: number; end: number}[] = [];
	for (const l of n.lines) {
		let cur: W[] = [];
		const flush = () => { if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end}); cur = []; };
		for (const w of l.words) {
			const last = cur[cur.length - 1]?.text;
			if (last && (cur.length >= 3 || cur.map((x) => x.text).join(' ').length + w.text.length > 14 || (/[.,?]$/.test(last) && last !== 'U.S.'))) flush();
			cur.push(w);
		}
		flush();
	}
	return out;
};
export const Captions: React.FC<{narration: Narration}> = ({narration}) => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const ps = React.useMemo(() => pages(narration), [narration]);
	const i = ps.findIndex((p, k) => t >= p.start - 0.04 && t < Math.min((ps[k + 1]?.start ?? 1e9) - 0.04, p.end + 0.45));
	if (i < 0) return null;
	const pop = E.back(Math.min(1, (t - ps[i].start + 0.04) / 0.13));
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 1410, height: 116, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontFamily: FONT, fontWeight: 900, fontSize: 82, letterSpacing: -2, whiteSpace: 'nowrap', transform: `scale(${0.86 + 0.14 * pop})`}}>
			{ps[i].words.map((w, k) => {
				const next = ps[i].words[k + 1];
				const said = t >= w.start - 0.04;
				const now = said && t < (next ? next.start - 0.04 : w.end + 0.12);
				const p = said ? E.back(Math.min(1, (t - w.start + 0.04) / 0.12)) : 0;
				const key = w.text === 'U.S.' ? w.text : w.text.replace(/[.,?]$/, '');
				const color = !said ? '#fff' : BAD.includes(key.toLowerCase()) ? RED : now || HOT.includes(key) ? G : '#fff';
				return <span key={k} style={{display: 'inline-block', color, opacity: said ? 1 : 0.32, transform: `translateY(${(1 - p) * 10}px) scale(${0.92 + 0.08 * p + (now ? 0.03 : 0)})`, textShadow: '0 5px 0 rgba(0,0,0,.6), 0 0 26px rgba(0,0,0,.9)'}}>{key === 'ETFs' ? key : w.text === 'U.S.' ? w.text : w.text.replace(/[.,]$/, '').toUpperCase()}</span>;
			})}
		</div>
	);
};
