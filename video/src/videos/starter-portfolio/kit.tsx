import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Icon} from '@phosphor-icons/react';
import {SfxContext} from '../../story/components/Chrome';
import {useCues} from '../../story/lib/cues';
import {E, kf, mix, sp, type SpringName} from '../../story/lib/motion';
import type {Narration} from '../../story/lib/narration';
import {FUNDS} from './facts';

/** Everything in this video is timed in SECONDS so it is frame-rate independent (60 fps master). */
export const C = {bg: '#0B0D0F', ink: '#FFFFFF', body: '#C5CBD1', muted: '#89919A', line: 'rgba(255,255,255,0.14)', g: '#10B981', gHi: '#34E0A4', gDeep: '#067A55', dark: '#04130D'};
export const FONT = 'Inter, sans-serif';
/** Safe zone: right 15% and bottom 20% stay clear; content is centred on 540. */
export const SAFE = {l: 162, r: 918, w: 756};

export const useT = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const t = frame / fps;
	return {
		t,
		/** scene-local seconds of a spoken word */
		c: (l: string, w?: string, off = 0, edge: 'start' | 'end' = 'start') => cue(l, w, off, edge) / fps,
		s: (at: number, cfg: SpringName = 'snappy') => sp(frame, fps, at * fps, cfg),
		p: (at: number, dur: number, e: (x: number) => number = E.out) => kf(t, [at, at + dur], [0, 1], e),
		/** 1 → 1+amp → 1 scale pop */
		pop: (at: number, amp = 0.14, dur = 0.42) => pop(t, at, amp, dur),
	};
};
export const pop = (t: number, at: number, amp = 0.14, dur = 0.42) => {
	const x = (t - at) / dur;
	return x <= 0 || x >= 1 ? 1 : 1 + amp * Math.sin(Math.PI * Math.pow(x, 0.55)) * (1 - x * 0.4);
};
export const lerp = mix;

/** Charcoal base + slow radial grid (rings breathe outward, spokes drift). `beat` 0..1 lifts the glow. */
export const Bg: React.FC<{t: number; beat?: number}> = ({t, beat = 0}) => {
	const cx = 540, cy = 800, step = 120;
	const ph = (t * 0.12) % 1;
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<AbsoluteFill style={{background: `radial-gradient(820px 820px at ${540 + Math.sin(t * 0.5) * 90}px ${780 + Math.cos(t * 0.37) * 110}px, ${C.g}, transparent 70%)`, opacity: 0.1 + 0.09 * beat}} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{Array.from({length: 11}).map((_, i) => {
					const r = (i + ph) * step;
					return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={1.5} opacity={0.11 * Math.min(1, r / 200) * Math.max(0, 1 - r / 1300)} />;
				})}
				{Array.from({length: 28}).map((_, i) => {
					const a = (i / 28) * Math.PI * 2 + t * 0.012;
					return <line key={i} x1={cx + Math.cos(a) * 180} y1={cy + Math.sin(a) * 180} x2={cx + Math.cos(a) * 1250} y2={cy + Math.sin(a) * 1250} stroke="#fff" strokeWidth={1.5} opacity={0.05} />;
				})}
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(115% 72% at 50% 42%, transparent 45%, rgba(0,0,0,0.62) 100%)'}} />
		</AbsoluteFill>
	);
};

export const At: React.FC<{x?: number; y: number; s?: number; r?: number; o?: number; z?: number; blur?: number; children: React.ReactNode}> = ({x = 540, y, s = 1, r = 0, o = 1, z, blur = 0, children}) =>
	o <= 0.002 || s <= 0.002 ? null : (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: Math.min(1, o), zIndex: z, filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>{children}</div>
	);

export const T: React.FC<{size: number; color?: string; weight?: number; ls?: number; glow?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.ink, weight = 800, ls, glow = 0, children, style}) => (
	<div style={{fontFamily: FONT, fontSize: size, fontWeight: weight, color, letterSpacing: ls ?? -size * 0.03, lineHeight: 1.06, whiteSpace: 'nowrap', textAlign: 'center', fontVariantNumeric: 'tabular-nums', textShadow: glow ? `0 0 ${size * 0.16}px rgba(16,185,129,${0.75 * glow}), 0 0 ${size * 0.5}px rgba(16,185,129,${0.5 * glow})` : undefined, ...style}}>{children}</div>
);

/** Frosted glass panel: translucent fill, 1px light border, top sheen, optional emerald glow. */
export const Glass: React.FC<{w: number; h: number; r?: number; glow?: number; green?: boolean; frost?: boolean; sheen?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({w, h, r = 40, glow = 0, green, frost, sheen = -1, style, children}) => (
	<div style={{position: 'relative', width: w, height: h, borderRadius: r, overflow: 'hidden', background: `linear-gradient(155deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.045) 42%, rgba(255,255,255,0.025) 100%), ${green ? 'rgba(9,44,33,0.82)' : 'rgba(19,23,26,0.78)'}`, backdropFilter: frost ? 'blur(16px)' : undefined, border: `1px solid ${green || glow > 0.4 ? 'rgba(52,224,164,0.55)' : 'rgba(255,255,255,0.2)'}`, boxShadow: `0 30px 70px rgba(0,0,0,0.5), 0 0 ${90 * glow}px rgba(16,185,129,${0.42 * glow}), inset 0 1px 0 rgba(255,255,255,0.22)`, boxSizing: 'border-box', ...style}}>
		{children}
		{sheen > 0 && sheen < 1 && <div style={{position: 'absolute', top: -h, bottom: -h, width: w * 0.22, left: -w * 0.5 + sheen * w * 1.9, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)', transform: 'rotate(18deg)'}} />}
	</div>
);

export const Pill: React.FC<{children: React.ReactNode; size?: number; kind?: 'solid' | 'glass' | 'white'; icon?: Icon}> = ({children, size = 36, kind = 'glass', icon: I}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: size * 0.4, padding: `${size * 0.48}px ${size * 0.85}px`, borderRadius: 999, background: kind === 'solid' ? C.g : kind === 'white' ? '#fff' : 'linear-gradient(155deg, rgba(52,224,164,0.16), rgba(16,185,129,0.06)), #10191A', border: `1px solid ${kind === 'glass' ? 'rgba(52,224,164,0.55)' : 'transparent'}`, color: kind === 'glass' ? C.ink : C.dark, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.01, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: `0 14px 36px rgba(0,0,0,0.5), 0 0 ${size}px rgba(16,185,129,${kind === 'solid' ? 0.5 : 0.18})`}}>
		{I && <I size={size * 1.15} weight="fill" color={kind === 'glass' ? C.gHi : C.dark} />}
		{children}
	</div>
);

/** Expanding impact ring(s). */
export const Ring: React.FC<{at: number; x?: number; y: number; r?: number; dur?: number; w?: number}> = ({at, x = 540, y, r = 520, dur = 0.7, w = 10}) => {
	const {t} = useT();
	const k = (t - at) / dur;
	if (k <= 0 || k >= 1) return null;
	const e = E.out(k);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<circle cx={x} cy={y} r={r * e} fill="none" stroke={C.gHi} strokeWidth={w * (1 - k)} opacity={(1 - k) * 0.8} />
		</svg>
	);
};

export const S: React.FC<{at: number; n: string; v?: number}> = ({at, n, v = 0.35}) => {
	const {enabled, master} = React.useContext(SfxContext);
	const {fps} = useVideoConfig();
	const extra = ['register', 'lock', 'impact'].includes(n);
	if (!enabled) return null;
	return (
		<Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(1.6 * fps)} layout="none" name={`sfx:${n}`}>
			<Html5Audio src={staticFile(extra ? `motion/credit-over-debit/sfx/${n}.wav` : `sfx/${n}.wav`)} volume={v * master} />
		</Sequence>
	);
};

/** Ticker whose letters land one by one across the spoken word, then pulse. */
export const Ticker: React.FC<{text: string; from: number; to: number; size?: number}> = ({text, from, to, size = 156}) => {
	const {s, pop: pp, t} = useT();
	const step = ((to - from) * 0.8) / text.length;
	return (
		<div style={{display: 'flex', transform: `scale(${pp(to - 0.1, 0.07)})`, transformOrigin: '0% 60%'}}>
			{text.split('').map((ch, i) => {
				const a = from + i * step - 0.04;
				const k = s(a, 'bouncy');
				const hot = Math.max(0, 1 - Math.max(0, t - a) / 0.5);
				return <span key={i} style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.035, color: t < a ? 'transparent' : hot > 0.5 ? C.gHi : C.ink, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 60}px) scale(${0.6 + 0.4 * k})`, textShadow: `0 0 ${50 * hot}px rgba(16,185,129,${hot})`}}>{ch}</span>;
			})}
		</div>
	);
};

export const CARD = {w: SAFE.w, h: 372, y: 426};
/** The ETF card used by all four fund scenes. */
export const FundCard: React.FC<{i: number; amountAt: number; tickFrom: number; tickTo: number; meter: 'bar' | 'ring'; back?: React.ReactNode; rotY?: number}> = ({i, amountAt, tickFrom, tickTo, meter, back, rotY = 0}) => {
	const {s, p, pop: pp, t} = useT();
	const f = FUNDS[i];
	const fill = p(amountAt + 0.15, 0.9, E.inOut);
	const showBack = Math.abs(rotY) > 90;
	const named = p(tickTo - 0.15, 0.35);
	const glow = 0.35 + 0.65 * Math.max(0, 1 - Math.abs(t - tickTo) / 0.8);
	const R = 76, CI = 2 * Math.PI * R;
	return (
		<At y={CARD.y}>
			<div style={{perspective: 1800}}>
				<div style={{transform: `rotateY(${rotY}deg)`}}>
					<Glass w={CARD.w} h={CARD.h} r={48} glow={glow} frost sheen={(t - tickTo) / 0.9}>
						{showBack ? (
							<div style={{position: 'absolute', inset: 0, transform: 'scaleX(-1)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{back}</div>
						) : (
							<>
								<div style={{position: 'absolute', left: 46, top: 46}}><Ticker text={f.ticker} from={tickFrom} to={tickTo} size={f.ticker.length > 3 ? 134 : 168} /></div>
								<div style={{position: 'absolute', left: 46, top: 72, opacity: 1 - p(tickFrom - 0.12, 0.12), transformOrigin: '0 50%', transform: `scale(${1 - 0.15 * p(tickFrom - 0.12, 0.12)})`}}><T size={104} weight={900}>Pick <span style={{color: C.gHi}}>#{i + 1}</span></T></div>
								<div style={{position: 'absolute', left: 50, top: 218, opacity: named, transform: `translateX(${(1 - named) * -24}px)`}}><T size={31} color={C.body} weight={600} ls={-0.3}>{f.name}</T></div>
								<div style={{position: 'absolute', right: 42, top: meter === 'ring' ? 40 : 58, transform: `scale(${s(amountAt, 'bouncy') * pp(amountAt + 0.3, 0.12)})`, transformOrigin: '70% 50%'}}>
									{meter === 'ring' ? (
										<div style={{position: 'relative', width: 176, height: 176}}>
											<svg width={176} height={176} style={{transform: 'rotate(-90deg)', filter: 'drop-shadow(0 0 14px rgba(16,185,129,.7))'}}>
												<circle cx={88} cy={88} r={R} fill="rgba(16,185,129,.1)" stroke="rgba(255,255,255,.12)" strokeWidth={17} />
												<circle cx={88} cy={88} r={R} fill="none" stroke={C.g} strokeWidth={17} strokeLinecap="round" strokeDasharray={CI} strokeDashoffset={CI * (1 - (fill * f.pct) / 100)} />
											</svg>
											<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={60} weight={900}>${f.amount}</T></div>
										</div>
									) : (
										<div style={{background: C.g, borderRadius: 34, padding: '20px 32px', boxShadow: '0 0 54px rgba(16,185,129,.6)'}}><T size={88} color={C.dark} weight={900}>${f.amount}</T></div>
									)}
								</div>
								<div style={{position: 'absolute', left: 48, right: 48, bottom: 46, display: 'flex', alignItems: 'center', gap: 24}}>
									<div style={{flex: 1, height: 22, borderRadius: 11, background: 'rgba(255,255,255,.1)'}}>
										<div style={{width: `${fill * f.pct}%`, minWidth: fill > 0 ? 22 : 0, height: '100%', borderRadius: 11, background: `linear-gradient(90deg, ${C.gDeep}, ${C.gHi})`, boxShadow: '0 0 24px rgba(16,185,129,.8)'}} />
									</div>
									<T size={42} color={C.gHi} weight={900} style={{width: 100, textAlign: 'right', opacity: fill > 0 ? 1 : 0}}>{Math.round(fill * f.pct)}%</T>
								</div>
							</>
						)}
					</Glass>
				</div>
			</div>
		</At>
	);
};

/** Spoken amount fills the stage, then shoots up into the card's badge. Arrives at `to`. */
export const HeroAmount: React.FC<{at: number; to: number; amount: number; suffix?: string; y?: number}> = ({at, to, amount, suffix, y = 980}) => {
	const {t, s, p, pop: pp} = useT();
	const q = p(to - 0.34, 0.34, E.inOut);
	if (t < at - 0.05 || q >= 1) return null;
	return <At x={mix(540, 812, q)} y={mix(y, 348, q)} s={s(at - 0.03, 'bouncy') * pp(at + 0.25, 0.08) * mix(1, 0.3, q)} o={1 - Math.pow(q, 6)} z={30}><T size={270} weight={900} color={C.gHi} glow={1}>${amount}{suffix && <span style={{color: '#fff'}}>{suffix}</span>}</T></At>;
};

/** Four-card dashboard; `k(i)` is each card's 0..1 arrival. Shared by payoff and CTA so the cut is invisible. */
export const BENTO = {cw: 350, ch: 282, gap: 20, x: [355, 725], y: [607, 909]};
export const Bento: React.FC<{k?: (i: number) => number; amt?: (i: number) => number; ring?: number}> = ({k = () => 1, amt = () => 1, ring = 1}) => {
	const from: [number, number, number][] = [[-700, -500, -24], [700, -500, 24], [-700, 600, 20], [700, 600, -20]];
	const W = 760, H = 624, per = 2 * (W + H);
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(16,185,129,.8))'}}>
				<rect x={540 - W / 2} y={758 - H / 2} width={W} height={H} rx={60} fill="none" stroke={C.g} strokeWidth={5} strokeDasharray={per} strokeDashoffset={per * (1 - ring)} opacity={ring > 0 ? 1 : 0} />
			</svg>
			{FUNDS.map((f, i) => {
				const a = k(i);
				return (
					<At key={f.ticker} x={BENTO.x[i % 2] + from[i][0] * (1 - a)} y={BENTO.y[i >> 1] + from[i][1] * (1 - a)} r={from[i][2] * (1 - a)}>
						<Glass w={BENTO.cw} h={BENTO.ch} r={38} glow={0.25} green={i === 0}>
							<div style={{position: 'absolute', left: 30, top: 30}}><T size={62} weight={900}>{f.ticker}</T></div>
							<div style={{position: 'absolute', left: 28, top: 108, transform: `scale(${amt(i)})`, transformOrigin: '0 60%'}}><T size={96} weight={900} color={C.gHi} glow={0.5}>${f.amount}</T></div>
							<div style={{position: 'absolute', right: 30, top: 44}}><T size={36} weight={800} color={C.body}>{f.pct}%</T></div>
							<div style={{position: 'absolute', left: 30, right: 30, bottom: 30, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.1)'}}><div style={{width: `${f.pct}%`, height: 12, borderRadius: 6, background: C.g}} /></div>
						</Glass>
					</At>
				);
			})}
		</>
	);
};

/* ---------- captions: one line, word-by-word, inside the safe zone ---------- */
type W = {text: string; start: number; end: number};
const pages = (n: Narration) => {
	const out: W[][] = [];
	for (const l of n.lines) {
		let cur: W[] = [];
		const flush = () => { if (cur.length) out.push(cur); cur = []; };
		for (const w of l.words) {
			if (cur.length && (cur.length >= 3 || cur.map((c) => c.text).join(' ').length + w.text.length > 14 || /[.,?]$/.test(cur[cur.length - 1].text))) flush();
			cur.push(w);
		}
		flush();
	}
	return out;
};
export const Captions: React.FC<{narration: Narration}> = ({narration}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	const ps = React.useMemo(() => pages(narration), [narration]);
	const i = ps.findIndex((p, k) => t >= p[0].start - 0.04 && t < Math.min((ps[k + 1]?.[0].start ?? 1e9) - 0.04, p[p.length - 1].end + 0.4));
	if (i < 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1392, height: 96, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 66, letterSpacing: -1.6, whiteSpace: 'nowrap'}}>
			{ps[i].map((w, k) => {
				const next = ps[i][k + 1];
				const said = t >= w.start - 0.04;
				const now = said && t < (next ? next.start - 0.04 : w.end + 0.1);
				const p = kf(t, [w.start - 0.04, w.start + 0.08], [0, 1], E.back);
				return <span key={k} style={{display: 'inline-block', color: now ? C.gHi : '#fff', opacity: said ? 1 : 0.28, transform: `translateY(${(1 - p) * 8}px) scale(${0.94 + 0.06 * p})`, textShadow: '0 4px 22px rgba(0,0,0,.9)'}}>{w.text.replace(/[.,]$/, '')}</span>;
			})}
		</div>
	);
};
