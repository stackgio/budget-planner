import React from 'react';
import {AbsoluteFill, Html5Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {Icon} from '@phosphor-icons/react';
import {SfxContext} from '../../story/components/Chrome';
import {useCues} from '../../story/lib/cues';
import {E, prog, sp, wobble, type SpringName} from '../../story/lib/motion';
import type {Narration} from '../../story/lib/narration';
import {cinematic, type Palette} from '../../story/theme';
import {At, T} from '../credit-over-debit/kit';

export {At, T};
export const P: Palette = {...cinematic, bg: '#090B0E', bg2: '#0F1317', paper: '#12171B', ink: '#FFFFFF', body: '#C9CED4', muted: '#8C949D', line: '#262C32', accent: '#22C55E', accentDeep: '#15803D', accentSoft: 'rgba(34,197,94,0.15)', danger: '#F0604E', dangerSoft: 'rgba(240,96,78,0.15)'};
/** Safe box: top 14 %, bottom 22 %, right 8 % (mirrored left). Captions sit at its lower edge. */
export const SAFE = {top: 270, bottom: 1496, left: 86, right: 993};

/**
 * Scenes are written in 30-per-second time units and evaluated on every real
 * frame, so motion is sampled at 60 fps (frame is fractional).
 */
const U = 30;
export const useT = () => {
	const {cue: c, fps} = useCues();
	const k = fps / U;
	const frame = useCurrentFrame() / k;
	return {
		frame,
		cue: (l: string, w?: string | number, off = 0, e: 'start' | 'end' = 'start') => c(l, w, off, e) / k,
		s: (at: number, n: SpringName = 'bouncy') => sp(frame, U, at, n),
	};
};

const LOCAL = ['register', 'alert', 'lock', 'impact', 'knock', 'poof'];
export const S: React.FC<{at: number; n: string; v?: number}> = ({at, n, v = 0.4}) => {
	const {enabled, master} = React.useContext(SfxContext);
	const {fps} = useCues();
	if (!enabled) return null;
	return (
		<Sequence from={Math.max(0, Math.round((at * fps) / U))} durationInFrames={fps * 1.5} layout="none" name={`sfx:${n}`}>
			<Html5Audio src={staticFile(LOCAL.includes(n) ? `motion/credit-over-debit/sfx/${n}.wav` : `sfx/${n}.wav`)} volume={v * master} />
		</Sequence>
	);
};

export const Bg: React.FC<{glowY?: number; strength?: number}> = ({glowY = 800, strength = 1}) => {
	const {sceneStartFrame, fps} = useCues();
	const f = ((useCurrentFrame() + sceneStartFrame) * U) / fps;
	return (
		<AbsoluteFill style={{background: P.bg}}>
			<AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.075) 2.2px, transparent 2.6px)', backgroundSize: '54px 54px', backgroundPosition: `0 ${-f * 0.5}px`}} />
			<AbsoluteFill style={{background: `radial-gradient(720px 720px at ${540 + wobble(f, 2, 0.6, 120)}px ${glowY + wobble(f, 5, 0.5, 80)}px, ${P.accent}, transparent 70%)`, opacity: 0.14 * strength}} />
		</AbsoluteFill>
	);
};

export const Pill: React.FC<{children: React.ReactNode; size?: number; icon?: Icon; color?: string; solid?: boolean}> = ({children, size = 40, icon: I, color = P.accent, solid}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: size * 0.35, padding: `${size * 0.4}px ${size * 0.7}px`, borderRadius: size, border: `4px solid ${color}`, background: solid ? color : '#0E1316', boxShadow: '0 12px 34px rgba(0,0,0,.5)'}}>
		{I && <I size={size * 1.15} weight="fill" color={solid ? '#06140B' : color} />}
		<T size={size} color={solid ? '#06140B' : P.ink} ls={0}>{children}</T>
	</div>
);

export const Tile: React.FC<{icon: Icon; size?: number; color?: string; bg?: string}> = ({icon: I, size = 150, color = P.accent, bg = P.paper}) => (
	<div style={{width: size, height: size, borderRadius: size * 0.26, background: bg, border: `4px solid ${P.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 18px 40px rgba(0,0,0,.45)'}}>
		<I size={size * 0.62} weight="duotone" color={color} />
	</div>
);

export const Coin: React.FC<{size?: number}> = ({size = 62}) => (
	<div style={{width: size, height: size, borderRadius: size, background: P.accent, border: `${size * 0.08}px solid #A7F3C2`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 26px rgba(34,197,94,.45)'}}>
		<T size={size * 0.56} color="#06140B">$</T>
	</div>
);

/** Coins travelling a → b, staggered. */
export const CoinStream: React.FC<{at: number; n?: number; gap?: number; dur?: number; from: [number, number]; to: [number, number]; bend?: number; size?: number}> = ({at, n = 5, gap = 5, dur = 20, from, to, bend = 0, size}) => {
	const {frame} = useT();
	return (
		<>
			{Array.from({length: n}).map((_, i) => {
				const p = prog(frame, at + i * gap, dur, E.soft);
				if (p <= 0 || p >= 1) return null;
				return <At key={i} x={from[0] + (to[0] - from[0]) * p + Math.sin(p * Math.PI) * bend * (i % 2 ? -1 : 1)} y={from[1] + (to[1] - from[1]) * p} s={Math.min(1, p * 6, (1 - p) * 6)} z={6}><Coin size={size} /></At>;
			})}
		</>
	);
};

export type Box = {x: number; y: number; w: number; h: number};
/** Real screenshot seen through a card-shaped window. `crop` and rings are in the image's own pixels. */
export const Proof: React.FC<{src: string; nat: [number, number]; crop: Box; w: number; rings?: {box: Box; p: number; color?: string}[]; children?: React.ReactNode}> = ({src, nat, crop, w, rings = [], children}) => {
	const k = w / crop.w;
	const h = crop.h * k;
	return (
		<div style={{position: 'relative', width: w, height: h, borderRadius: 36, overflow: 'hidden', background: '#000', boxShadow: `0 0 0 3px ${P.line}, 0 30px 80px rgba(0,0,0,.7)`}}>
			<Img src={staticFile(`motion/roth-dividends/assets/${src}`)} style={{position: 'absolute', left: -crop.x * k, top: -crop.y * k, width: nat[0] * k, height: nat[1] * k, maxWidth: 'none'}} />
			<svg width={w} height={h} viewBox={`${crop.x} ${crop.y} ${crop.w} ${crop.h}`} style={{position: 'absolute', inset: 0}}>
				{rings.map((r, i) => r.p > 0.001 && (
					<rect key={i} x={r.box.x} y={r.box.y} width={r.box.w} height={r.box.h} rx={r.box.h / 2.4} fill={r.color ?? P.accent} fillOpacity={0.13 * r.p} stroke={r.color ?? P.accent} strokeWidth={6 / k} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, r.p)} strokeLinecap="round" />
				))}
			</svg>
			{children}
		</div>
	);
};
export const NOTIF = {src: 'proof_notif_redacted.png', nat: [1181, 840] as [number, number]};
export const VXUS = {src: 'proof_vxus.png', nat: [1206, 2012] as [number, number]};
export const VYM = {src: 'proof_vym.png', nat: [1206, 1876] as [number, number]};
export const lerpBox = (a: Box, b: Box, t: number): Box => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t});

type W = {text: string; start: number; end: number};
const pages = (n: Narration) => {
	const out: W[][] = [];
	for (const l of n.lines) {
		let cur: W[] = [];
		for (const w of l.words) {
			if (cur.length && (cur.length >= 3 || cur.map((c) => c.text).join(' ').length + w.text.length > 15 || /[.,?]$/.test(cur[cur.length - 1].text))) { out.push(cur); cur = []; }
			cur.push(w);
		}
		if (cur.length) out.push(cur);
	}
	return out;
};
/** White word captions; the word being spoken sits on an emerald chip. */
export const WordCaptions: React.FC<{narration: Narration; fps: number}> = ({narration, fps}) => {
	const t = useCurrentFrame() / fps + 0.03;
	const ps = React.useMemo(() => pages(narration), [narration]);
	const i = ps.findIndex((p, k) => t >= p[0].start && t < Math.min(ps[k + 1]?.[0].start ?? 1e9, p[p.length - 1].end + 0.45));
	if (i < 0) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 1384, height: 108, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4}}>
			{ps[i].map((w, k) => {
				const next = ps[i][k + 1];
				const on = t >= w.start && t < (next ? next.start : w.end + 0.15);
				const p = prog(t * 30, w.start * 30, 3);
				return (
					<div key={k} style={{padding: '10px 15px', borderRadius: 20, background: on ? P.accent : 'transparent', transform: `scale(${on ? 0.94 + 0.06 * p : 1})`}}>
						<T size={70} color={on ? '#06140B' : '#fff'} style={{textShadow: on ? 'none' : '0 4px 14px rgba(0,0,0,.9)'}}>{w.text.replace(/[.,]$/, '')}</T>
					</div>
				);
			})}
		</div>
	);
};
