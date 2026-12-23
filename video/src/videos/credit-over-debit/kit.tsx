import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Icon} from '@phosphor-icons/react';
import {SfxContext} from '../../story/components/Chrome';
import {useCues} from '../../story/lib/cues';
import {E, kf, mix, prog, sp, wobble, type SpringName} from '../../story/lib/motion';
import type {Narration} from '../../story/lib/narration';
import {cinematic, type Palette} from '../../story/theme';

/** Creator-specified look: matte charcoal, white type, emerald; coral only for warnings. */
export const P: Palette = {...cinematic, bg: '#0E1012', bg2: '#14171A', paper: '#1A1E22', ink: '#FFFFFF', body: '#C9CED4', muted: '#8E959E', line: '#2B3036', accent: '#17D582', accentDeep: '#0B8F57', accentSoft: 'rgba(23,213,130,0.15)', danger: '#F0604E', dangerSoft: 'rgba(240,96,78,0.15)'};
export const FONT = 'Inter, sans-serif';

/** Frame-continuous grid so the backdrop never jumps between scenes. */
export const Bg: React.FC<{glow?: string; glowY?: number; strength?: number}> = ({glow = P.accent, glowY = 850, strength = 1}) => {
	const {sceneStartFrame} = useCues();
	const f = useCurrentFrame() + sceneStartFrame;
	const o = (f * 0.45) % 90;
	return (
		<AbsoluteFill style={{background: P.bg}}>
			<div style={{position: 'absolute', inset: -90, transform: `translate(${o}px,${o}px)`, backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.045) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
			<AbsoluteFill style={{background: `radial-gradient(760px 760px at ${540 + wobble(f, 2, 0.6, 130)}px ${glowY + wobble(f, 5, 0.5, 90)}px, ${glow}, transparent 70%)`, opacity: 0.13 * strength}} />
			<AbsoluteFill style={{background: 'radial-gradient(120% 75% at 50% 46%, transparent 50%, rgba(0,0,0,0.65) 100%)'}} />
		</AbsoluteFill>
	);
};

/** Place children centred on a point. */
export const At: React.FC<{x?: number; y: number; s?: number; r?: number; o?: number; z?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, s = 1, r = 0, o = 1, z, children, style}) =>
	o <= 0.001 || s <= 0.001 ? null : (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: Math.min(1, o), zIndex: z, fontFamily: FONT, ...style}}>{children}</div>
	);

export const T: React.FC<{size: number; color?: string; weight?: number; ls?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = P.ink, weight = 900, ls, children, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: weight, color, letterSpacing: ls ?? -size * 0.025, lineHeight: 1.05, whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums', ...style}}>{children}</div>
);

type Kit = 'whoosh' | 'whoosh-soft' | 'pop' | 'coin' | 'cash' | 'card' | 'paper' | 'thud' | 'stamp' | 'chime' | 'tick' | 'click';
type Extra = 'register' | 'alert' | 'freeze' | 'lock' | 'impact' | 'knock' | 'drain' | 'poof';
const EXTRA: string[] = ['register', 'alert', 'freeze', 'lock', 'impact', 'knock', 'drain', 'poof'];
export const S: React.FC<{at: number; n: Kit | Extra; v?: number}> = ({at, n, v = 0.45}) => {
	const {enabled, master} = React.useContext(SfxContext);
	if (!enabled) return null;
	return (
		<Sequence from={Math.max(0, Math.round(at))} durationInFrames={50} layout="none" name={`sfx:${n}`}>
			<Html5Audio src={staticFile(EXTRA.includes(n) ? `motion/credit-over-debit/sfx/${n}.wav` : `sfx/${n}.wav`)} volume={v * master} />
		</Sequence>
	);
};

export const useT = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	return {frame, fps, cue, s: (at: number, c: SpringName = 'bouncy') => sp(frame, fps, at, c)};
};

/** Bank card. rotY past 90° shows the back. */
export const BankCard: React.FC<{kind: 'credit' | 'debit'; w?: number; rotY?: number; rotX?: number; shine?: number; dim?: number}> = ({kind, w = 560, rotY = 0, rotX = 0, shine = -1, dim = 0}) => {
	const h = w * 0.63;
	const u = w / 560;
	const c = kind === 'credit';
	const a = (((rotY % 360) + 360) % 360);
	const back = a > 90 && a < 270;
	const fg = c ? '#fff' : '#E3E6EA';
	return (
		<div style={{width: w, height: h, perspective: 1500 * u}}>
			<div style={{position: 'relative', width: w, height: h, borderRadius: 32 * u, overflow: 'hidden', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`, background: c ? 'linear-gradient(135deg,#2BEB9B 0%,#12B670 42%,#067A49 100%)' : 'linear-gradient(135deg,#6C737C 0%,#4C5259 55%,#3A3F45 100%)', boxShadow: `0 ${26 * u}px ${60 * u}px rgba(0,0,0,.5), 0 0 ${c ? 80 * u : 0}px rgba(23,213,130,.35), inset 0 2px 0 rgba(255,255,255,.3)`, filter: dim ? `grayscale(${dim}) brightness(${1 - dim * 0.4})` : undefined, fontFamily: FONT, color: fg}}>
				{back ? (
					<div style={{position: 'absolute', left: 0, right: 0, top: h * 0.14, height: h * 0.2, background: 'rgba(0,0,0,.65)'}} />
				) : (
					<>
						{c && (
							<svg width={w} height={h} style={{position: 'absolute', inset: 0, opacity: 0.2}}>
								{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={w * 0.95} cy={h * 0.05} r={(90 + i * 56) * u} fill="none" stroke="#fff" strokeWidth={2 * u} />)}
							</svg>
						)}
						<div style={{position: 'absolute', left: 40 * u, top: 32 * u, fontSize: 46 * u, fontWeight: 900, letterSpacing: 3 * u}}>{c ? 'CREDIT' : 'DEBIT'}</div>
						<svg style={{position: 'absolute', left: 40 * u, top: 118 * u}} width={82 * u} height={62 * u} viewBox="0 0 74 56">
							<rect width={74} height={56} rx={10} fill={c ? '#F2D27C' : '#A9AEB4'} />
							<path d="M0,19H24M0,37H24M50,19H74M50,37H74M24,0V56M50,0V56" stroke={c ? '#A07C25' : '#6B7178'} strokeWidth={2.5} />
						</svg>
						<svg style={{position: 'absolute', left: 142 * u, top: 124 * u}} width={46 * u} height={50 * u} viewBox="0 0 46 50">
							{[0, 1, 2].map((i) => <path key={i} d={`M${6 + i * 12},${16 - i * 5}Q${14 + i * 14},25 ${6 + i * 12},${34 + i * 5}`} fill="none" stroke={fg} strokeWidth={4} strokeLinecap="round" />)}
						</svg>
						<div style={{position: 'absolute', left: 40 * u, bottom: 74 * u, fontSize: 38 * u, fontWeight: 700, letterSpacing: 4 * u, whiteSpace: 'nowrap'}}>•••• •••• •••• 1234</div>
						<div style={{position: 'absolute', left: 40 * u, bottom: 28 * u, fontSize: 22 * u, fontWeight: 800, letterSpacing: 3 * u, opacity: 0.8}}>YOUR NAME</div>
					</>
				)}
				{shine >= 0 && shine <= 1 && <div style={{position: 'absolute', top: -h, bottom: -h, width: w * 0.3, left: -w * 0.5 + shine * w * 1.8, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent)', transform: 'rotate(18deg)'}} />}
			</div>
		</div>
	);
};

export const Pill: React.FC<{children: React.ReactNode; color?: string; solid?: boolean; size?: number; icon?: Icon}> = ({children, color = P.accent, solid, size = 40, icon: I}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: size * 0.35, padding: `${size * 0.42}px ${size * 0.75}px`, borderRadius: size * 0.6, border: `${Math.max(3, size * 0.09)}px solid ${color}`, background: solid ? color : '#15191C', color: solid ? '#08130D' : P.ink, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: `0 12px 34px rgba(0,0,0,.45)`}}>
		{I && <I size={size * 1.2} weight="fill" color={solid ? '#08130D' : color} />}
		{children}
	</div>
);

/** Rubber-stamp slam: p is a spring 0→1. */
export const Stamp: React.FC<{p: number; y: number; x?: number; size?: number; color?: string; rot?: number; children: React.ReactNode}> = ({p, y, x, size = 72, color = P.accent, rot = -7, children}) => (
	<At x={x} y={y} s={1 + (1 - Math.min(1, p)) * 1.4} r={rot} o={p * 2} z={20}>
		<div style={{border: `${size * 0.11}px solid ${color}`, borderRadius: size * 0.28, padding: `${size * 0.22}px ${size * 0.4}px`, background: 'rgba(10,14,12,.92)', boxShadow: '0 18px 50px rgba(0,0,0,.6)'}}>
			<T size={size} color={color} ls={1}>{children}</T>
		</div>
	</At>
);

export const ExampleTag: React.FC<{y: number; x?: number; o?: number}> = ({y, x = 540, o = 1}) => (
	<At x={x} y={y} o={o}><T size={25} color={P.muted} weight={800} ls={5}>EXAMPLE</T></At>
);

/** Icon in a rounded tile. */
export const Tile: React.FC<{icon: Icon; size?: number; color?: string; bg?: string}> = ({icon: I, size = 160, color = P.accent, bg = P.paper}) => (
	<div style={{width: size, height: size, borderRadius: size * 0.26, background: bg, border: `4px solid ${P.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 44px rgba(0,0,0,.45)'}}>
		<I size={size * 0.64} weight="duotone" color={color} />
	</div>
);

/** Radial particle burst. */
export const Burst: React.FC<{at: number; x?: number; y: number; n?: number; r?: number; color?: string; dur?: number}> = ({at, x = 540, y, n = 14, r = 330, color = P.accent, dur = 20}) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f > dur) return null;
	const p = E.out(f / dur);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}).map((_, i) => {
				const a = (i / n) * Math.PI * 2 + 0.2;
				const r0 = r * (0.45 + 0.55 * p);
				const len = 60 * (1 - p);
				return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * (r0 + len)} y2={y + Math.sin(a) * (r0 + len)} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - p} />;
			})}
		</svg>
	);
};

/** Progress segments + chapter: big numeral card that hands off to a header when the content starts. */
export const Chapter: React.FC<{n: number; lines: [string, string]; icon: Icon; end: number; exit?: number}> = ({n, lines, icon: I, end, exit = 1e6}) => {
	const {frame, s} = useT();
	const on = s(4, 'bouncy');
	const l1 = s(7, 'snappy');
	const l2 = s(12, 'snappy');
	const out = prog(frame, end - 7, 11, E.inOut);
	const head = s(end - 1, 'snappy') * (1 - prog(frame, exit, 8));
	const C = 2 * Math.PI * 200;
	return (
		<>
			<div style={{position: 'absolute', top: 184, left: 200, width: 680, display: 'flex', gap: 14}}>
				{[1, 2, 3, 4, 5].map((i) => (
					<div key={i} style={{flex: 1, height: 12, borderRadius: 6, background: P.line, overflow: 'hidden'}}>
						<div style={{height: '100%', borderRadius: 6, width: `${i < n ? 100 : i === n ? prog(frame, 6, 18) * 100 : 0}%`, background: P.accent}} />
					</div>
				))}
			</div>
			{out < 1 && (
				<div style={{position: 'absolute', inset: 0, transformOrigin: '540px 270px', transform: `scale(${mix(1, 0.42, out)})`, opacity: 1 - out}}>
					<At y={590} s={on}>
						<div style={{position: 'relative', width: 420, height: 420}}>
							<svg width={420} height={420} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
								<circle cx={210} cy={210} r={200} fill="#13181A" stroke={P.line} strokeWidth={14} />
								<circle cx={210} cy={210} r={200} fill="none" stroke={P.accent} strokeWidth={14} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog(frame, 6, 26, E.inOut))} />
							</svg>
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={290}>{n}</T></div>
							<div style={{position: 'absolute', right: -34, bottom: -20, transform: `scale(${s(14)}) rotate(${wobble(frame, 3, 2, 5)}deg)`}}><Tile icon={I} size={150} bg="#0C2A1D" /></div>
						</div>
					</At>
					<At y={940} s={0.7 + 0.3 * l1} o={l1}><T size={136}>{lines[0]}</T></At>
					<At y={1085} s={0.7 + 0.3 * l2} o={l2}><T size={136} color={P.accent}>{lines[1]}</T></At>
				</div>
			)}
			<At y={272 - (1 - head) * 30} o={head}>
				<div style={{display: 'flex', alignItems: 'center', gap: 22}}>
					<div style={{width: 80, height: 80, borderRadius: 22, background: P.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={52} color="#06150D">{n}</T></div>
					<T size={54}>{lines.join(' ')}</T>
				</div>
			</At>
			<S at={0} n="whoosh" v={0.5} />
			<S at={5} n="pop" v={0.5} />
			<S at={end - 6} n="whoosh-soft" v={0.45} />
		</>
	);
};

/* ---------- captions ---------- */
type W = {text: string; start: number; end: number};
const RED = ['L3:$800', 'L3:gone', 'L17:frozen.', 'L20:25%', 'L20:interest', 'L20:losing', 'L20:game.'];
const pages = (n: Narration) => {
	const out: {words: (W & {red: boolean})[]; start: number; end: number}[] = [];
	for (const l of n.lines) {
		let cur: (W & {red: boolean})[] = [];
		const flush = () => { if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end}); cur = []; };
		for (const w of l.words) {
			if (cur.length && (cur.length >= 3 || cur.map((c) => c.text).join(' ').length + w.text.length > 14 || /[.,?]$/.test(cur[cur.length - 1].text))) flush();
			cur.push({...w, red: RED.includes(`${l.id}:${w.text}`)});
		}
		flush();
	}
	return out;
};

export const BigCaptions: React.FC<{narration: Narration}> = ({narration}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const ps = React.useMemo(() => pages(narration), [narration]);
	const i = ps.findIndex((p, k) => t >= p.start - 0.04 && t < Math.min((ps[k + 1]?.start ?? 1e9) - 0.04, p.end + 0.45));
	if (i < 0) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 1412, height: 110, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontFamily: FONT, fontWeight: 900, fontSize: 80, letterSpacing: -2, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
			{ps[i].words.map((w, k) => {
				const next = ps[i].words[k + 1];
				const said = t >= w.start - 0.04;
				const now = said && t < (next ? next.start - 0.04 : w.end + 0.12);
				const p = kf(frame, [Math.round((w.start - 0.04) * fps), Math.round((w.start - 0.04) * fps) + 4], [0, 1], E.back);
				return (
					<span key={k} style={{display: 'inline-block', color: w.red && said ? P.danger : now ? P.accent : '#fff', opacity: said ? 1 : 0.3, transform: `translateY(${(1 - p) * 10}px) scale(${0.92 + 0.08 * p})`, textShadow: '0 5px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.8)'}}>
						{w.text.replace(/[.,]$/, '')}
					</span>
				);
			})}
		</div>
	);
};
