import React from 'react';
import {CONFIG} from './config';
import {CAP, H, INK, LINE, MONO, MUTE, SANS, Svg, W, clamp, ease, hit, inOut, lerp, lin, snap, useT} from './kit';
import {LINE_WORDS, ARROW, CUT, cue, word, type Word} from './timeline';
import type {LineId} from './script';

/** Hook clock geometry: the send arrow has to land exactly on this. */
export const DIAL = {x: 540, y: 860, r: 466};
const CUTS = Object.values(CUT);

// ── countdown ──────────────────────────────────────────────────
const startSec = (s: string) => s.split(':').reduce((a, v) => a * 60 + Number(v), 0);
/** Seconds on the clock. Winds back to its start value during the hand-off, so frame N-1 meets frame 0. */
export const remaining = (t: number, L: number, start: string) => {
	const S = startSec(start);
	const t0 = ARROW.closed - 0.75;
	return t < t0 ? S - t : S - lerp(t0, 0, inOut(lin(t, t0, L - t0)));
};
export const Countdown: React.FC = () => {
	const {t, L, c} = useT();
	const v = remaining(t, L, c.countdownStart) + 1e-6;
	const p = (n: number) => String(Math.floor(n)).padStart(2, '0');
	const hud = t < L / 2 ? snap(t, CUT.noise, 18, 0.85) : 1 - snap(t, ARROW.closed - 0.55, 16, 0.9);
	// swap places by dipping out, so it never crosses the headline
	const inHud = hud > 0.5;
	const dip = clamp(Math.abs(hud - 0.5) * 2.6 - 0.3);
	const size = inHud ? 50 : 88;
	const y = inHud ? 352 : DIAL.y + 338;
	const calm = ease(t, CUT.identity, 0.4) * (1 - ease(t, CUT.comment, 0.3));
	return (
		<div style={{position: 'absolute', left: 0, width: W, top: y, transform: 'translateY(-50%)', textAlign: 'center', opacity: dip * (1 - calm * 0.55)}}>
			<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 25, letterSpacing: '.26em', marginRight: '-.26em', color: MUTE, position: 'absolute', left: 0, right: 0, top: inHud ? -48 : -56}}>{inHud ? 'HOURS LEFT' : <>UNTIL <span style={{color: c.accentColor}}>2027</span></>}</div>
			<div style={{fontFamily: MONO, fontFeatureSettings: '"zero" 0', fontWeight: 700, fontSize: size, lineHeight: 1, color: INK, letterSpacing: '-.02em', whiteSpace: 'pre'}}>
				{p(v / 3600)}:{p((v / 60) % 60)}:{p(v % 60)}<span style={{color: c.accentColor}}>.{p((v * 100) % 100)}</span>
			</div>
		</div>
	);
};

// ── backdrop: architectural corridor that advances a whole number of cells per loop ──
export const Backdrop: React.FC = () => {
	const {t, L, c} = useT();
	const N = 9;
	const phase = (5 * t) / L + CUTS.reduce((a, k) => a + ease(t, k - 0.05, 0.7), 0); // 5 + 9 lurches = integer
	const cy = 860;
	const rects = Array.from({length: N}, (_, i) => {
		const z = (((i - phase) % N) + N) % N;
		return {z, s: 1 / (0.72 + z * 0.62), o: clamp(z / 0.8) * clamp((N - z) / 3)};
	});
	const stark = ease(t, CUT.reality, 0.1) * (1 - ease(t, CUT.stack, 0.25));
	const calm = ease(t, CUT.identity, 0.3) * (1 - ease(t, CUT.comment, 0.3));
	const beat = 0.75 + 0.25 * Math.cos((2 * Math.PI * 25 * t) / L); // 25 whole pulses per loop
	const far = 1 / (0.72 + N * 0.62);
	return (
		<div style={{position: 'absolute', inset: 0, background: c.background}}>
			<Svg style={{opacity: (1 - stark * 0.85) * (1 - calm * 0.7)}}>
				{Array.from({length: 7}, (_, i) => (i / 6) * 2 - 1).flatMap((a, i) => [
					<line key={`h${i}`} x1={540 + a * 600 * far} y1={cy - 1100 * far} x2={540 + a * 600 * 2} y2={cy - 2200} stroke="#3A4052" strokeWidth={1.5} opacity={0.5} />,
					<line key={`f${i}`} x1={540 + a * 600 * far} y1={cy + 1100 * far} x2={540 + a * 600 * 2} y2={cy + 2200} stroke="#3A4052" strokeWidth={1.5} opacity={0.5} />,
				])}
				{[-0.6, -0.2, 0.2, 0.6].flatMap((a, i) => [-1, 1].map((sd) => <line key={`w${i}${sd}`} x1={540 + sd * 600 * far} y1={cy + a * 1100 * far} x2={540 + sd * 1200} y2={cy + a * 2200} stroke="#3A4052" strokeWidth={1.5} opacity={0.35} />))}
				{rects.map((r, i) => <rect key={i} x={540 - 600 * r.s} y={cy - 1100 * r.s} width={1200 * r.s} height={2200 * r.s} fill="none" stroke="#3A4052" strokeWidth={2} opacity={r.o * (0.55 + 0.35 * beat)} />)}
			</Svg>
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(60% 34% at 50% 45%, ${c.background}E6 30%, ${c.background}00 100%)`}} />
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(90% 62% at 50% 46%, transparent 45%, rgba(0,0,0,${0.55 + calm * 0.3}) 100%)`}} />
		</div>
	);
};

// ── the reticle: one ring, keyed through all ten beats ─────────
type Key = {t: number; x: number; y: number; r: number; o?: number; w?: number; z?: number; now?: boolean; ticks?: number};
const cardY = [575, 893, 1211];
export const CARD_Y = cardY;
export const CHECK_X = 852;
export const STRIKE_Y = 880;
export const reticleKeys = (): Key[] => {
	const q = word('L13', 'them') - 0.04;
	return [
		{t: -9, ...DIAL, ticks: 1},
		{t: CUT.noise, x: 540, y: 1085, r: 120, w: 20, ticks: 1},
		{t: cue('L2', 'other'), x: 760, y: 960, r: 90, w: 24, ticks: 1},
		{t: cue('L3', 'let'), x: 330, y: 1210, r: 90, w: 24, ticks: 1},
		{t: cue('L4', 'opinions') - 0.24, x: 60, y: 1235, r: 13, w: 34, z: 0.95, ticks: 0},
		{t: cue('L4', 'opinions') - 0.05, x: 1200, y: 935, r: 13, w: 34, z: 1, ticks: 0},
		{t: CUT.reality, x: 540, y: 860, r: 1300, o: 0, now: true, ticks: 0},
		{t: cue('L6', 'yourself'), x: 540, y: 860, r: 466, w: 24, ticks: 1},
		{t: CUT.stack, x: CHECK_X, y: cardY[0], r: 50, w: 20, ticks: 0},
		{t: cue('L8', 'start'), x: CHECK_X, y: cardY[1], r: 50, w: 20, ticks: 0},
		{t: cue('L9', 'do'), x: CHECK_X, y: cardY[2], r: 50, w: 20, ticks: 0},
		{t: CUT.friction, x: 540, y: 690, r: 168, w: 26, ticks: 1},
		{t: q, x: 540, y: 900, r: 24, w: 24, ticks: 0},
		{t: CUT.integrity, x: 100, y: STRIKE_Y, r: 16, w: 30, z: 0.95, ticks: 0},
		{t: cue('L14', 'excuses') + 0.1, x: 985, y: STRIKE_Y, r: 16, w: 26, z: 1, ticks: 0},
		{t: cue('L14', 'start'), x: 540, y: 660, r: 220, w: 22, ticks: 1},
		{t: CUT.year, x: 540, y: 830, r: 278, w: 20, ticks: 0},
		{t: cue('L15', 'just'), x: 540, y: 830, r: 1500, w: 9, z: 1, o: 0.7, ticks: 0},
		{t: CUT.identity, x: 540, y: 860, r: 1300, o: 0, now: true, ticks: 0},
		{t: CUT.identity + 0.02, x: 540, y: 860, r: 440, o: 0.8, w: 9, z: 1, ticks: 0},
		{t: CUT.comment, x: 232, y: 905, r: 34, w: 20, ticks: 0},
		{t: CUT.share, x: 340, y: 900, r: 165, w: 20, ticks: 0},
		{t: cue('L19', 'win'), x: 445, y: 900, r: 165, w: 24, ticks: 0},
		{t: ARROW.go, x: 445, y: 900, r: 165, o: 0, w: 14, z: 1, ticks: 0},
		{t: ARROW.closed, ...DIAL, now: true, ticks: 1},
	];
};
const KEYS = reticleKeys();
export const reticleAt = (t: number) => {
	const v = {x: 0, y: 0, r: 0, o: 1, ticks: 0};
	KEYS.forEach((k, i) => {
		if (t < k.t) return;
		const p = i === 0 || k.now ? 1 : snap(t, k.t, k.w ?? 20, k.z ?? 0.72);
		v.x = lerp(v.x, k.x, p);
		v.y = lerp(v.y, k.y, p);
		v.r = lerp(v.r, k.r, p);
		v.o = lerp(v.o, k.o ?? 1, clamp(p));
		v.ticks = lerp(v.ticks, k.ticks ?? 0, clamp(p));
	});
	return v;
};
const arcD = (x: number, y: number, r: number, p: number) => {
	const a = 2 * Math.PI * clamp(p, 0, 0.9999) - Math.PI / 2;
	return `M${x},${y - r}A${r},${r} 0 ${p > 0.5 ? 1 : 0} 1 ${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
};
/** 0→1 fill of the year (365 days). */
export const yearP = (t: number) => 0.2 * ease(t, cue('L15', 'one', 1), 1.5, (p) => p) + 0.8 * ease(t, cue('L15', 'everything'), word('L15', 'got') - cue('L15', 'everything'), (p) => p ** 2.4);

export const Reticle: React.FC = () => {
	const {t, L, c} = useT();
	const v = reticleAt(t);
	if (v.o < 0.01 || v.r <= 0) return null;
	const rem = remaining(t, L, c.countdownStart);
	const tickBeat = hit((((-rem % 1) + 1) % 1), 0, 14); // one pulse per clock second
	const lock = snap(t, cue('L1', 'lock') - 0.02, 30, 0.6);
	const spin = t < CUT.noise ? -300 * inOut(lin(t, cue('L1', 'its') - 0.05, 0.62)) + lock * 60 : 0;
	const hand = -rem * 6; // sweeps with the countdown, rewinds with it too
	const year = t > CUT.year && t < cue('L15', 'just') + 0.3;
	const yp = yearP(t);
	const r = v.r * (1 + 0.006 * tickBeat * v.ticks);
	const col = c.accentColor;
	const lockT = t > CUT.stack && t < CUT.friction;
	const hx = v.x + r * Math.cos(((hand - 90) * Math.PI) / 180);
	const hy = v.y + r * Math.sin(((hand - 90) * Math.PI) / 180);
	const done = lockT && [[cue('L7', 'write'), word('L7', 'down')], [cue('L8', 'start'), word('L8', 'months')], [cue('L9', 'do'), word('L9', 'do', 1)]].some(([a, b], i, all) => t >= b && t < (all[i + 1]?.[0] ?? 1e9) && t >= a);
	const main = done ? c.accentColor2 : col;
	return (
		<Svg style={{opacity: v.o}}>
			<circle cx={v.x} cy={v.y} r={r} fill={r < 20 ? col : 'none'} stroke={main} strokeWidth={30} opacity={0.05} />
			<circle cx={v.x} cy={v.y} r={r} fill="none" stroke={main} strokeWidth={12} opacity={0.13} />
			<circle cx={v.x} cy={v.y} r={r} fill="none" stroke={year ? '#3A3F4D' : main} strokeWidth={3} />
			{year && (
				<>
					<circle cx={v.x} cy={v.y} r={r + 26} fill="none" stroke="#2C313D" strokeWidth={18} strokeDasharray={`${(2 * Math.PI * (r + 26)) / 365 / 2}`} />
					<path d={arcD(v.x, v.y, r, yp)} fill="none" stroke={yp >= 0.999 ? c.accentColor2 : col} strokeWidth={8} />
					<path d={arcD(v.x, v.y, r + 26, yp)} fill="none" stroke={yp >= 0.999 ? c.accentColor2 : col} strokeWidth={18} strokeDasharray={`${(2 * Math.PI * (r + 26)) / 365 / 2}`} />
				</>
			)}
			{v.ticks > 0.02 && (
				<g opacity={v.ticks} transform={`rotate(${spin} ${v.x} ${v.y})`}>
					{Array.from({length: 60}, (_, i) => {
						const big = i % 5 === 0;
						const len = r * (big ? 0.062 : 0.03);
						return <line key={i} x1={v.x} x2={v.x} y1={v.y - r + r * 0.03} y2={v.y - r + r * 0.03 + len} stroke={big ? INK : MUTE} strokeWidth={big ? 4 : 2} opacity={big ? 0.9 : 0.55} transform={`rotate(${i * 6} ${v.x} ${v.y})`} />;
					})}
				</g>
			)}
			{v.ticks > 0.02 && (
				<g opacity={v.ticks}>
					<circle cx={hx} cy={hy} r={r * 0.045} fill={col} opacity={0.22} />
					<circle cx={hx} cy={hy} r={r * 0.02 + 2} fill="#FFF3D6" />
				</g>
			)}
		</Svg>
	);
};

/** Send arrow: sweeps in along the floor, curls once round and becomes the opening clock ring. */
export const SendArrow: React.FC = () => {
	const {t, c} = useT();
	const {go, closed} = ARROW;
	if (t < go || t > closed + 0.35) return null;
	const {x, y, r} = DIAL;
	const run = 1000;
	const circ = 2 * Math.PI * r;
	const p = inOut(lin(t, go, closed - go)) * 0.6 + 0.4 * lin(t, go, closed - go);
	const head = p * (run + circ);
	const tail = ease(t, go + 0.45, closed - go - 0.45, inOut) * run;
	const at = (s: number): [number, number, number] => {
		if (s <= run) return [x - run + s, y + r, 0];
		const a = Math.PI / 2 - (s - run) / r; // counter-clockwise from the bottom
		return [x + r * Math.cos(a), y + r * Math.sin(a), (a * 180) / Math.PI - 90];
	};
	const pts: string[] = [];
	const n = 160;
	for (let i = 0; i <= n; i++) {
		const [px, py] = at(lerp(tail, head, i / n));
		pts.push(`${px.toFixed(2)},${py.toFixed(2)}`);
	}
	const [hx, hy, ha] = at(head);
	const w = lerp(16, 3, ease(t, closed - 0.55, 0.55, inOut));
	const hs = 1 - ease(t, closed - 0.12, 0.12, (q) => q);
	const o = t > closed ? 0 : 1;
	return (
		<Svg>
			<g opacity={o} fill="none" stroke={c.accentColor} strokeLinecap="round" strokeLinejoin="round">
				<polyline points={pts.join(' ')} strokeWidth={w + 26} opacity={0.06} />
				<polyline points={pts.join(' ')} strokeWidth={w + 9} opacity={0.13} />
				<polyline points={pts.join(' ')} strokeWidth={w} />
			</g>
			{hs > 0 && (
				<g transform={`translate(${hx} ${hy}) rotate(${ha}) scale(${hs})`}>
					<path d="M92,0L-58,-66L-26,0L-58,66Z" fill={c.accentColor} />
					<path d="M92,0L-26,0" stroke={c.background} strokeWidth={6} />
				</g>
			)}
		</Svg>
	);
};

// ── captions ───────────────────────────────────────────────────
const CAPTION_LINES: [LineId, number?][] = [['L1', 6], ['L2'], ['L8'], ['L15', 16], ['L17'], ['L18'], ['L19', 13]];
const CHUNKS: Word[][] = CAPTION_LINES.flatMap(([id, n]) => {
	const out: Word[][] = [];
	let cur: Word[] = [];
	for (const w of LINE_WORDS[id].slice(0, n)) {
		const chars = cur.reduce((a, x) => a + x.text.length + 1, 0) + w.text.length;
		if (cur.length && (chars > 27 || w.start - cur[cur.length - 1].end > 0.26)) {
			out.push(cur);
			cur = [];
		}
		cur.push(w);
	}
	return [...out, cur];
});
export const Captions: React.FC = () => {
	const {t, c} = useT();
	if (!c.captions) return null;
	const i = CHUNKS.findIndex((ch, k) => {
		const end = ch[ch.length - 1].end + 0.22;
		return t >= ch[0].start - 0.08 && t < Math.min(end, (CHUNKS[k + 1]?.[0].start ?? 1e9) - 0.08);
	});
	if (i < 0) return null;
	const ch = CHUNKS[i];
	const p = snap(t, ch[0].start - 0.09, 30, 0.7);
	return (
		<div style={{position: 'absolute', left: 0, width: W, top: 1446, textAlign: 'center', transform: `translateY(${(1 - p) * 22}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: '-.02em', lineHeight: 1.1, whiteSpace: 'pre'}}>
			{ch.map((w, k) => <span key={k} style={{color: t >= w.start - 0.03 && t < (ch[k + 1]?.start ?? 1e9) - 0.03 ? c.accentColor : t >= w.start ? INK : '#8A8F9C'}}>{w.text}{k < ch.length - 1 ? ' ' : ''}</span>)}
		</div>
	);
};
export {CAP, CONFIG, H};
