import React from 'react';
import {Easing, staticFile} from 'remotion';
import {C, type Rect} from './layout';

export const EO = Easing.bezier(0.16, 1, 0.3, 1);
export const EIO = Easing.bezier(0.65, 0, 0.35, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** eased 0→1 progress between two times (seconds), clamped */
export const span = (t: number, a: number, b: number, e: (x: number) => number = EIO) => e(Math.max(0, Math.min(1, (t - a) / Math.max(1e-6, b - a))));
/** opacity window: in at a over fi, out ending at b over fo */
export const win = (t: number, a: number, b: number, fi = 0.2, fo = 0.2) => Math.min(span(t, a, a + fi), 1 - span(t, b - fo, b));
export const lr = (a: Rect, b: Rect, t: number): Rect => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t)});
export type P = [number, number];
export const lp = (a: P[], b: P[], t: number): P[] => a.map((q, i) => [lerp(q[0], b[i][0], t), lerp(q[1], b[i][1], t)]);
export const dOf = (p: P[], close = false) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('') + (close ? 'Z' : '');

export const T: React.FC<{x: number; y: number; s: number; w?: number; f?: string; a?: 'start' | 'middle' | 'end'; o?: number; ls?: number; children: React.ReactNode}> = ({x, y, s, w = 800, f = C.white, a = 'start', o = 1, ls, children}) =>
	o <= 0.002 ? null : (
		<text x={x} y={y} fontSize={s} fontWeight={w} fill={f} textAnchor={a} opacity={o} letterSpacing={ls ?? (s > 70 ? -s * 0.03 : -s * 0.012)} style={{fontFamily: 'Inter', fontFeatureSettings: '"tnum" 1'}}>
			{children}
		</text>
	);
export const G: React.FC<{o?: number; x?: number; y?: number; k?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({o = 1, x = 0, y = 0, k = 1, cx = 0, cy = 0, children}) =>
	o <= 0.002 ? null : <g opacity={o} transform={`translate(${x + cx} ${y + cy}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>;
export const Box: React.FC<{r: Rect; f?: string; rx?: number; st?: string; sw?: number; o?: number; dash?: string}> = ({r, f = 'none', rx = 14, st, sw = 3, o = 1, dash}) => (
	<rect x={r.x} y={r.y} width={Math.max(0, r.w)} height={Math.max(0, r.h)} rx={rx} fill={f} stroke={st} strokeWidth={st ? sw : 0} opacity={o} strokeDasharray={dash} />
);

/** gradients + paper texture, defined once */
export const Defs: React.FC = () => (
	<defs>
		<linearGradient id="satin" gradientUnits="userSpaceOnUse" x1="86" y1="0" x2="900" y2="0">
			{[0, 0.12, 0.24, 0.38, 0.5, 0.63, 0.76, 0.88, 1].map((o, i) => <stop key={o} offset={o} stopColor={i % 2 ? '#7DFFB2' : '#22B45F'} />)}
		</linearGradient>
		<linearGradient id="envFront" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stopColor="#2A312D" /><stop offset="1" stopColor="#161B18" /></linearGradient>
		<linearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262D29" /><stop offset="1" stopColor="#121614" /></linearGradient>
		<linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7C8A82" /><stop offset="0.5" stopColor="#4B5650" /><stop offset="1" stopColor="#69766F" /></linearGradient>
		<linearGradient id="cardShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stopColor="#063" stopOpacity="0" /><stop offset="1" stopColor="#042512" stopOpacity="0.5" /></linearGradient>
		<filter id="soft" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="10" /></filter>
	</defs>
);

/* ── envelope ─────────────────────────────────────────────────────────── */
export const ENV = {x: 173, y: 770, w: 640, h: 320, dip: 112};
const grain = staticFile('motion/christmas-100-split/assets/paper-grain.png');
const flapD = `M173 772 L455 604 Q493 582 531 604 L813 772 Z`;
const frontD = `M173 784 Q173 768 188 776 L470 ${ENV.y + ENV.dip - 8} Q493 ${ENV.y + ENV.dip + 6} 516 ${ENV.y + ENV.dip - 8} L798 776 Q813 768 813 784 V1072 Q813 1090 795 1090 H191 Q173 1090 173 1072 Z`;
export const EnvelopeBack: React.FC = () => (
	<g>
		<clipPath id="cFlap"><path d={flapD} /></clipPath>
		<path d={flapD} fill="url(#envFlap)" stroke="url(#edge)" strokeWidth={2.5} strokeLinejoin="round" />
		<path d="M215 764 L462 618 Q493 601 524 618 L771 764" fill="none" stroke={C.green} strokeOpacity={0.55} strokeWidth={2} />
		<g clipPath="url(#cFlap)" opacity={0.5}><image href={grain} x={150} y={560} width={700} height={490} /></g>
		<rect x={175} y={770} width={636} height={200} fill="#050706" />
	</g>
);
export const EnvelopeFront: React.FC = () => (
	<g>
		<clipPath id="cFront"><path d={frontD} /></clipPath>
		<path d={frontD} fill="#000" opacity={0.55} filter="url(#soft)" transform="translate(0 -7)" />
		<path d={frontD} fill="url(#envFront)" />
		<g clipPath="url(#cFront)">
			<image href={grain} x={150} y={740} width={700} height={490} opacity={0.62} />
			{/* folded seams: shadow line + light edge */}
			{[['M173 1090 L462 905', 1], ['M813 1090 L524 905', 1]].map(([d]) => (
				<g key={d as string} fill="none"><path d={d as string} stroke="#000" strokeOpacity={0.6} strokeWidth={7} transform="translate(0 4)" /><path d={d as string} stroke="#66736C" strokeWidth={2} /></g>
			))}
		</g>
		<path d={frontD} fill="none" stroke="url(#edge)" strokeWidth={2.5} strokeLinejoin="round" />
	</g>
);

/** the $100 gift insert */
export const Insert: React.FC<{r: Rect; text?: number; shade?: number; rx?: number; ty?: number; ts?: number}> = ({r, text = 1, shade = 0, rx = 20, ty = 0.68, ts = 0.5}) => (
	<g>
		<Box r={r} f={C.green} rx={rx} />
		<Box r={{x: r.x + 14, y: r.y + 14, w: r.w - 28, h: r.h - 28}} st="#0B5B2C" sw={2} rx={Math.max(2, rx - 8)} o={0.55 * text} />
		{shade > 0 && <Box r={r} f="url(#cardShade)" rx={rx} o={shade} />}
		<T x={r.x + r.w / 2} y={r.y + r.h * ty} s={r.h * ts} w={900} f={C.bg} a="middle" o={text}>$100</T>
	</g>
);

/* ── ribbon ───────────────────────────────────────────────────────────── */
export const wave = (x0: number, x1: number, y: number, amp = 0, ph = 0, n = 48): P[] =>
	Array.from({length: n + 1}, (_, i) => { const u = i / n; return [lerp(x0, x1, u), y + amp * Math.sin(u * Math.PI * 3 + ph) * Math.sin(u * Math.PI)]; });
/** satin (1) or flat (0) band along a polyline */
export const Band: React.FC<{pts: P[]; w: number; satin?: number; color?: string; cap?: 'butt' | 'round'; o?: number}> = ({pts, w, satin = 1, color = C.green, cap = 'butt', o = 1}) => {
	const d = dOf(pts);
	const c = {d, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: cap};
	return (
		<g opacity={o}>
			{satin > 0 && <path {...c} stroke="#0A4A25" strokeWidth={w + 4} opacity={satin} />}
			<path {...c} stroke={color} strokeWidth={w} />
			{satin > 0 && <path {...c} stroke="url(#satin)" strokeWidth={w} opacity={satin} />}
			{satin > 0 && <path {...c} stroke="#D5FFE6" strokeWidth={Math.max(1.5, w * 0.09)} opacity={0.6 * satin} transform={`translate(0 ${-w * 0.27})`} />}
		</g>
	);
};
const KNOT: P = [493, 985];
const loop = (dir: number, k: number): P[] => Array.from({length: 33}, (_, i) => { const a = (i / 32) * Math.PI; const s = Math.sin(a); return [KNOT[0] + dir * 150 * k * s, KNOT[1] - k * (52 * s + 46 * Math.sin(2 * a))]; });
/** tied ribbon: k=1 tied, 0 pulled free into a loose line under the envelope */
export const TiedRibbon: React.FC<{k: number; t: number}> = ({k, t}) => {
	const free = 1 - k;
	const band = lp(wave(173, 813, 985), wave(86, 900, 1108, 9, t * 1.5), EIO(Math.max(0, Math.min(1, free * 1.15 - 0.15))));
	const b = Math.max(0, Math.min(1, k * 1.8 - 0.8)); // bow slips out first
	return (
		<g>
			<Band pts={band} w={lerp(20, 34, k)} />
			{b > 0.01 && (
				<g>
					{[-1, 1].map((d) => <Band key={`t${d}`} w={26 * b + 1} pts={Array.from({length: 13}, (_, i) => { const u = i / 12; return [KNOT[0] + d * b * (112 * u), KNOT[1] + b * (84 * u ** 1.4 + 9 * Math.sin(u * 5))] as P; })} />)}
					{[-1, 1].map((d) => <Band key={`l${d}`} w={28 * b + 1} pts={loop(d, b)} />)}
					<rect x={KNOT[0] - 27 * b} y={KNOT[1] - 25 * b} width={54 * b} height={50 * b} rx={11} fill="#35D877" stroke="#0A4A25" strokeWidth={3} />
					<path d={`M${KNOT[0] - 12 * b} ${KNOT[1] - 20 * b}V${KNOT[1] + 20 * b}`} stroke="#A8FFCB" strokeWidth={4 * b} opacity={0.7} />
				</g>
			)}
		</g>
	);
};
