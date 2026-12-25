import React from 'react';
import {ETFS} from './facts';
import {Band, Box, dOf, EIO, EnvelopeBack, EnvelopeFront, G, Insert, lerp, lp, lr, span, T, TiedRibbon, wave, win, type P} from './gfx';
import {BAR_MAX, C, CX, L, PITCH, R, recapBar, recapRow, SEG, slot, STRIP, W, type Rect} from './layout';
import type {Cues} from './cues';

const START = [0, 6, 8]; // first strip segment of each ETF

/** Hook copy, exactly as on the cover. */
const HookText: React.FC<{o: number}> = ({o}) => (
	<G o={o}>
		<T x={CX} y={318} s={104} w={900} a="middle">Got <tspan fill={C.green}>$100</tspan></T>
		<T x={CX} y={424} s={104} w={900} a="middle">for Christmas?</T>
		<T x={CX} y={520} s={64} w={800} a="middle">Here’s my 3-ETF split.</T>
	</G>
);

const insertAt = (lift: number): Rect => { const k = lerp(1, 1.05, lift); return {x: CX - 240 * k, y: lerp(646, 582, lift), w: 480 * k, h: 300 * k}; };
const fillTimes = (c: Cues) => [c.fundEnd + 0.12, c.monthsEnd + 0.3, c.dropsEnd - 0.22];

/** 01 gift → 02 strip. Also closes the loop: k is the "cover" state (1 = frame 0). */
export const Gift: React.FC<{t: number; c: Cues; D: number}> = ({t, c, D}) => {
	const u0 = c.heres + 0.45; // unfold
	if (t > u0 + 1.2 && t < c.last - 0.4) return null;
	const end = t > 10;
	const back = c.last; // loop closing starts after the last syllable
	if (end) {
		const up = span(t, back, D - 0.42), k = span(t, D - 0.62, D - 1 / 30);
		return (
			<G y={lerp(1250, 0, up)}>
				<EnvelopeBack /><Insert r={insertAt(0)} ty={0.36} ts={0.4} shade={1} /><EnvelopeFront /><TiedRibbon k={k} t={0} />
			</G>
		);
	}
	const k = 1 - span(t, 0, 0.75), lift = span(t, c.hundred, c.hundred + 0.45);
	const un = span(t, u0, u0 + 0.7), away = span(t, u0 + 0.05, u0 + 0.6);
	const strip: Rect = {x: L, y: STRIP.y, w: W, h: STRIP.h};
	const r = lr(insertAt(lift), strip, un);
	return (
		<g>
			<HookText o={1 - span(t, u0 - 0.1, u0 + 0.2)} />
			<G o={1 - away} y={away * 260}><EnvelopeBack /></G>
			{un < 1 && <Insert r={r} ty={lerp(0.36, 0.68, un)} ts={0.4} text={1 - span(un, 0.1, 0.5)} shade={1 - un} rx={lerp(20, 14, un)} />}
			<G o={1 - away} y={away * 260}><EnvelopeFront /></G>
			{un <= 0 && <TiedRibbon k={k} t={t} />}
			{un > 0 && un < 1 && <Band pts={lp(wave(86, 900, 1108, 9, t * 1.5), wave(L, R, STRIP.y + STRIP.h / 2), un)} w={lerp(20, STRIP.h, un * un)} satin={1 - un} o={un > 0.98 ? 0 : 1} />}
		</g>
	);
};
export const LoopHook: React.FC<{t: number; D: number}> = ({t, D}) => (t < D - 0.6 ? null : <HookText o={span(t, D - 0.42, D - 0.1)} />);

/** running recap slots under every ETF beat */
export const Slots: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const F = fillTimes(c), m = c.dropsEnd + 0.22;
	if (t > m) return null;
	return (
		<g>
			{ETFS.map((e, i) => {
				const a = span(t, 1.2 + i * 0.16, 1.5 + i * 0.16), f = span(t, F[i], F[i] + 0.3), r = slot(i);
				return (
					<G key={e.ticker} o={a} y={(1 - a) * 24}>
						<Box r={r} rx={18} f="#111614" st="#77847C" dash="14 10" o={1 - f} />
						<G o={f}>
							<Box r={r} rx={18} f={C.deep} st={C.green} />
							<T x={r.x + r.w / 2} y={r.y + 54} s={44} w={800} a="middle">{e.ticker}</T>
							<T x={r.x + r.w / 2} y={r.y + 108} s={52} w={900} a="middle" f={C.green}>${e.amount.value}</T>
						</G>
					</G>
				);
			})}
		</g>
	);
};

/** 02–05: the ten-segment strip with its movable remainder label */
export const Strip: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const s0 = c.heres + 1.12;
	const at = [c.sixty, c.twentyS, c.twentyQ];
	const name = [c.voo, c.schd, c.qqqm];
	const shows: [number, number][] = [[s0, c.about - 0.05], [c.fundEnd + 0.05, c.focuses - 0.05], [c.monthsEnd + 0.25, c.which - 0.05]];
	const cur = shows.findIndex(([a, b]) => t >= a && t < b);
	if (cur < 0) return null;
	const [a, b] = shows[cur];
	const o = cur === 0 ? 1 - span(t, b - 0.3, b) : win(t, a, b, 0.25, 0.3);
	const q = span(t, at[cur], at[cur] + 0.5), left = [40, 20, 0][cur], prev = [100, 40, 20][cur];
	const mv = span(t, name[cur] - 0.2, name[cur] + 0.12), tk = span(t, name[cur] + 0.05, name[cur] + 0.27); // the amount makes room, then the ticker lands
	const bal = cur === 0 ? win(t, c.starting, c.sixty, 0.25, 0.2) : 0;
	return (
		<G o={o}>
			{/* movable label */}
			{cur === 0 && <G o={1 - span(t, at[0], at[0] + 0.25)} ><g opacity={span(t, s0 - 0.1, s0 + 0.15)}><T x={CX} y={450} s={96} w={900} a="middle"><tspan fill={C.green}>$100</tspan> to invest</T></g></G>}
			{cur > 0 && <T x={R} y={456} s={60} w={800} a="end" f={C.gray} o={1 - span(t, at[cur], at[cur] + 0.2)}>${prev} left</T>}
			<T x={lerp(R - 120, R, q)} y={456} s={60} w={800} a="end" o={span(t, at[cur] + 0.2, at[cur] + 0.45)}>${left} left</T>
			{ETFS.map((e, g) => Array.from({length: e.segs}, (_, j) => {
				const i = START[g] + j, taken = g < cur, active = g === cur;
				const open = cur === 0 ? span(t, s0 + j * 0.0, s0 + 0.35) : 1; // cut into ten
				const sw = active ? span(t, at[g] + j * 0.05, at[g] + j * 0.05 + 0.35) : taken ? 1 : 0;
				const last = j === e.segs - 1;
				const gap = (open * (1 - sw)) * STRIP.gap + (1 - open) * 0;
				const w = last ? SEG + (1 - open) * STRIP.gap * (i === 9 ? 0 : 1) : PITCH - gap;
				const lift = active ? Math.sin(Math.PI * Math.min(1, sw)) * 16 : 0;
				const dim = taken ? 0.34 : active ? 1 : lerp(1, 0.34, q);
				return <rect key={i} x={L + i * PITCH} y={STRIP.y - lift} width={w + (last ? 0 : sw * 2)} height={STRIP.h} rx={lerp(8, 0, sw)} fill={taken ? '#2C9557' : C.green} opacity={taken ? 1 : dim} />;
			}))}
			{ETFS.slice(0, cur).map((e, g) => <T key={e.ticker} x={L + START[g] * PITCH + (e.segs * PITCH - STRIP.gap) / 2} y={STRIP.y + 77} s={46} w={900} a="middle" f={C.bg}>{e.ticker}</T>)}
			{cur === 0 && <T x={CX} y={680} s={46} w={600} a="middle" f={C.gray} o={win(t, s0 + 0.2, at[0] + 0.1, 0.25, 0.2)}>$10 each</T>}
			<G o={bal}>
				<T x={L} y={890} s={56} w={600} f={C.gray}>Starting balance</T>
				<T x={R} y={904} s={130} w={900} a="end">$0</T>
			</G>
			{/* hero allocation */}
			<T x={L} y={890} s={136} w={900} o={tk}>{ETFS[cur].ticker}</T>
			<T x={lerp(CX - 156, R - 312, mv)} y={896} s={170} w={900} f={C.green} o={span(t, at[cur] + 0.05, at[cur] + 0.25)}>${ETFS[cur].amount.value}</T>
		</G>
	);
};

/* ── 03 mosaic ───────────────────────────────────────────────────────── */
const COLS = 25, ROWS = 20, PX = 30, PY = 27, OX = CX - (COLS * PX) / 2, OY = 528, S = 19;
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const TONES = ['#2FAE66', '#45F58A', '#1F7646', '#5C6A62', '#DCE3DE', '#27905A'];
const Icon: React.FC<{k: number}> = ({k}) => {
	const s = {fill: 'none', stroke: C.bg, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
	if (k === 0) return <g {...s}><path d="M-20 34V-32H12V34M12 -8H28V34M-34 34H36" /><path d="M-8 -18V-17M2 -18V-17M-8 -2V-1M2 -2V-1M-8 14V15M2 14V15" strokeWidth={7} /></g>;
	if (k === 1) return <g {...s}><rect x={-22} y={-22} width={44} height={44} rx={5} /><rect x={-8} y={-8} width={16} height={16} />{[-12, 0, 12].map((v) => <path key={v} d={`M${v} -22V-35M${v} 22V35M-22 ${v}H-35M22 ${v}H35`} />)}</g>;
	return <g {...s}><path d="M-27 -14H27L32 34H-32Z" /><path d="M-13 -4V-20Q-13 -36 0 -36Q13 -36 13 -20V-4" /></g>;
};
export const Mosaic: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const a = c.about - 0.35, z = c.fundEnd;
	const g0 = c.inOne + 0.02, F = fillTimes(c)[0];
	if (t < a || t > F + 0.35) return null;
	const push = span(t, a, a + 0.55), gather = span(t, g0, g0 + 0.55), fly = span(t, z - 0.08, F + 0.2);
	const block: Rect = {x: L, y: STRIP.y, w: 6 * PITCH - STRIP.gap, h: STRIP.h}, frame: Rect = {x: L + 8, y: 494, w: W - 16, h: 600};
	const unit: Rect = {x: CX - 150, y: 710, w: 300, h: 170};
	const out = lr(lr(lr(block, frame, push), unit, gather), slot(0), fly);
	const txt = win(t, c.about, g0 + 0.25, 0.2, 0.25);
	const n = Math.round(lerp(1, 500, span(t, c.about + 0.05, c.americas - 0.1)));
	const solid = Math.max(1 - span(t, a + 0.05, a + 0.35), span(t, g0 + 0.35, g0 + 0.6));
	return (
		<g>
			<T x={CX} y={352} s={150} w={900} a="middle" f={C.green} o={txt}>{n >= 500 ? '≈500' : n}</T>
			<T x={CX} y={430} s={54} w={700} a="middle" o={txt}>large U.S. companies</T>
			<Box r={out} rx={20} f={C.bg} st={C.green} sw={4} />
			<Box r={out} rx={18} f={C.green} o={solid * (1 - fly)} />
			{t < g0 + 0.6 && t > c.about - 0.15 && Array.from({length: COLS * ROWS}, (_, i) => {
				const cx = OX + (i % COLS) * PX + PX / 2, cy = OY + Math.floor(i / COLS) * PY + PY / 2;
				const d = Math.hypot(cx - CX, (cy - 798) * 1.2) / 460;
				const p = span(t, c.about - 0.14 + d * 0.22, c.about + 0.22 + d * 0.42) * (1 - span(t, g0 + (1 - d) * 0.08, g0 + 0.45));
				const s = lerp(46, S, Math.min(1, p * 1.3)) ;
				return <rect key={i} x={lerp(CX, cx, p) - s / 2} y={lerp(798, cy, p) - s / 2} width={s} height={s} rx={4} fill={TONES[Math.floor(hash(i) * TONES.length)]} />;
			})}
			{/* three companies step forward: different kinds of business */}
			{[[5, 9], [12, 6], [19, 11]].map(([cx, cy], k) => {
				const p = win(t, c.americas + k * 0.16, g0 + 0.05, 0.3, 0.25);
				const x = OX + cx * PX + PX / 2, y = OY + cy * PY + PY / 2, s = lerp(S, 136, p);
				return p <= 0.01 ? null : <g key={k}><Box r={{x: x - s / 2 - 7, y: y - s / 2 - 7, w: s + 14, h: s + 14}} f={C.bg} rx={24} o={p} /><Box r={{x: x - s / 2, y: y - s / 2, w: s, h: s}} f={C.white} rx={lerp(4, 20, p)} /><g transform={`translate(${x} ${y}) scale(${p * 1.25})`}><Icon k={k} /></g></g>;
			})}
			{/* outline label */}
			<G o={span(t, a + 0.35, a + 0.6) * (1 - span(t, g0, g0 + 0.2))}><Box r={{x: L + 34, y: 462, w: 138, h: 60}} f={C.green} rx={12} /><T x={L + 103} y={508} s={48} w={900} a="middle" f={C.bg}>VOO</T></G>
			<T x={out.x + out.w / 2} y={out.y + out.h / 2 + 32} s={92} w={900} a="middle" f={C.bg} o={span(t, g0 + 0.4, g0 + 0.6) * (1 - span(fly, 0.1, 0.6))}>VOO</T>
		</g>
	);
};

/* ── 04 dividends ────────────────────────────────────────────────────── */
const BLD = [{x: 210, w: 170, h: 200}, {x: 493, w: 190, h: 262}, {x: 776, w: 170, h: 170}];
const GROUND = 520, PILL: Rect = {x: CX - 170, y: 648, w: 340, h: 116};
const cell = (m: number): Rect => ({x: 98 + ((m - 1) % 6) * 134, y: 902 + Math.floor((m - 1) / 6) * 98, w: 120, h: 84});
const Building: React.FC<{k: number; p: number}> = ({k, p}) => {
	const {x, w, h} = BLD[k], l = x - w / 2, top = GROUND - h;
	return (
		<g>
			<clipPath id={`b${k}`}><rect x={l - 30} y={GROUND - h * p - 34 * p} width={w + 60} height={h * p + 40} /></clipPath>
			<g clipPath={`url(#b${k})`} fill="#D9DFDB">
				{k === 0 && <g><path d={`M${l - 14} ${top + 58} L${x} ${top} L${l + w + 14} ${top + 58}Z`} /><rect x={l} y={GROUND - 26} width={w} height={26} />{[0, 1, 2, 3].map((i) => <rect key={i} x={l + 10 + i * 42} y={top + 70} width={24} height={h - 104} />)}</g>}
				{k === 1 && <g><rect x={l} y={top} width={w} height={h} rx={6} />{Array.from({length: 15}, (_, i) => <rect key={i} x={l + 28 + (i % 3) * 52} y={top + 26 + Math.floor(i / 3) * 44} width={30} height={24} fill={C.bg} />)}</g>}
				{k === 2 && <g><path d={`M${l} ${GROUND}V${top + 60}L${l + 57} ${top + 20}V${top + 60}L${l + 114} ${top + 20}V${top + 60}L${l + w} ${top + 20}V${GROUND}Z`} /><rect x={l + 24} y={GROUND - 70} width={34} height={70} fill={C.bg} /><rect x={l + 84} y={GROUND - 70} width={60} height={30} fill={C.bg} /></g>}
			</g>
			<rect x={l - 24} y={GROUND} width={(w + 48) * Math.min(1, p * 1.4)} height={5} fill={C.gray} />
		</g>
	);
};
const quad = (a: P, b: P, u: number, bend: number): P => [lerp(a[0], b[0], EIO(u)), lerp(a[1], b[1], u ** (1 + bend))];
export const Dividends: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const a = c.focuses - 0.25, z = c.monthsEnd + 0.12;
	if (t < a || t > z + 0.45) return null;
	const block: Rect = {x: L + 6 * PITCH, y: STRIP.y, w: 2 * PITCH - STRIP.gap, h: STRIP.h};
	const r = lr(block, PILL, span(t, a, a + 0.5)), fold = span(t, z, z + 0.4), o = 1 - span(t, z, z + 0.25);
	const cal = span(t, c.typically - 0.1, c.typically + 0.35);
	const lit = (k: number) => c.every3 + k * 0.2;
	return (
		<g>
			<G o={o}>
				{BLD.map((b, k) => { const p = span(t, c.established - 0.1 + k * 0.17, c.established + 0.4 + k * 0.17); return p > 0 ? <Building key={b.x} k={k} p={p} /> : null; })}
				{/* cash: companies → fund */}
				{BLD.flatMap((b, k) => [0, 1, 2].map((j) => {
					const s = c.pay + 0.02 + j * 0.24 + k * 0.07, u = span(t, s, s + 0.6, (x) => x);
					if (u <= 0 || u >= 1) return null;
					const [x, y] = quad([b.x, GROUND + 14], [lerp(CX, b.x, 0.28), PILL.y], u, 0.5);
					return <circle key={`${k}${j}`} cx={x} cy={y} r={15} fill={C.green} />;
				}))}
				<Box r={r} f={C.green} rx={20} />
				<T x={r.x + r.w / 2} y={r.y + r.h / 2 + 26} s={74} w={900} a="middle" f={C.bg} o={span(t, a + 0.3, a + 0.55)}>SCHD</T>
				<T x={CX} y={862} s={52} w={700} a="middle" o={cal}>Typically every 3 months</T>
			</G>
			{/* twelve months; folds into slot 2 */}
			<g transform={`translate(${lerp(0, slot(1).x + 129 - CX, fold)} ${lerp(0, slot(1).y + 64 - 993, fold)}) translate(${CX} 993) scale(${lerp(1, 0.3, fold)}) translate(${-CX} -993)`} opacity={cal * (1 - span(t, z + 0.22, z + 0.42))}>
				{Array.from({length: 12}, (_, i) => {
					const m = i + 1, q = m % 3 === 0 ? span(t, lit(m / 3 - 1), lit(m / 3 - 1) + 0.18) : 0, b = cell(m);
					return <g key={m}><Box r={b} rx={14} f="#141917" st={C.line} /><Box r={b} rx={14} f={C.green} o={q} /><T x={b.x + 60} y={b.y + 58} s={46} w={800} a="middle" f={q > 0.5 ? C.bg : C.gray}>{m}</T></g>;
				})}
			</g>
			{/* cash: fund → payout months */}
			{[3, 6, 9, 12].map((m, k) => {
				const u = span(t, lit(k) - 0.75, lit(k) + 0.02, (x) => x), b = cell(m);
				if (u <= 0 || u >= 1) return null;
				const [x, y] = quad([CX, PILL.y + PILL.h], [b.x + 60, b.y + 42], u, 0.3);
				return <circle key={m} cx={x} cy={y} r={15} fill={C.green} stroke={C.bg} strokeWidth={4} />;
			})}
		</g>
	);
};

/* ── 05 tech: two equal traces ───────────────────────────────────────── */
/** both branches leave the same point, S0 */
const O: P = [392, 730], S0: P = [490, 730];
const UP: P[] = [S0, [500, 730], [580, 650], [660, 650], [830, 480]], DN: P[] = [S0, [500, 730], [580, 810], [660, 810], [830, 980]];
const part = (p: P[], u: number): P[] => {
	const seg = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); let left = seg.reduce((x, y) => x + y, 0) * u; const out: P[] = [p[0]];
	for (let i = 0; i < seg.length && left > 0; i++) { const k = Math.min(1, left / seg[i]); out.push([lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]); left -= seg[i]; }
	return out;
};
const Trace: React.FC<{p: P[]; u: number; f: string; dir: number}> = ({p, u, f, dir}) => {
	if (u <= 0) return null;
	const q = part(p, u), e = q[q.length - 1], up = span(u, 0.8, 1);
	return <g><path d={dOf(q)} fill="none" stroke={f} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" /><path d={`M${e[0] - 52} ${e[1]}H${e[0]}V${e[1] + dir * 52}`} fill="none" stroke={f} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" opacity={up} /></g>;
};
export const Tech: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const a = c.which - 0.25, z = c.dropsEnd - 0.02;
	if (t < a || t > z + 0.3) return null;
	const o = 1 - span(t, z, z + 0.25), g = span(t, a, a + 0.55);
	const chip = lr({x: L + 8 * PITCH - 34, y: STRIP.y, w: 2 * PITCH - STRIP.gap, h: STRIP.h}, {x: 122, y: 610, w: 240, h: 240}, g), pins = span(t, a + 0.4, a + 0.8);
	return (
		<G o={o}>
			<T x={CX} y={318} s={80} w={900} a="middle" o={span(t, c.more, c.more + 0.25)}>More tech exposure</T>
			<g transform="translate(34 0)">
			{/* idle traces, both the same weight */}
			<path d={dOf(part([O, S0], pins))} stroke="#55615A" strokeWidth={6} />
			<path d={dOf(part(UP, pins))} fill="none" stroke="#55615A" strokeWidth={6} strokeLinejoin="round" /><path d={dOf(part(DN, pins))} fill="none" stroke="#55615A" strokeWidth={6} strokeLinejoin="round" />
			{[-78, -39, 0, 39, 78].map((v) => <path key={v} d={`M${242 + v} ${610 - 34 * pins}V610M${242 + v} 850V${850 + 34 * pins}M${122 - 34 * pins} ${730 + v}H122M362 ${730 + v}H${362 + 30 * pins}`} stroke={C.gray} strokeWidth={9} strokeLinecap="round" opacity={span(g, 0.9, 1)} />)}
			<Trace p={UP} u={span(t, c.faster - 0.15, c.faster + 0.5)} f={C.green} dir={1} />
			<Trace p={DN} u={span(t, c.bigger - 0.15, c.bigger + 0.38)} f={C.white} dir={-1} />
			<Box r={chip} f={lerp(0, 1, g) > 0.5 ? '#1B221E' : C.green} st={C.green} sw={6} rx={lerp(4, 22, g)} />
			<Box r={{x: chip.x + 26, y: chip.y + 26, w: chip.w - 52, h: chip.h - 52}} st="#46524B" sw={3} rx={10} o={span(g, 0.6, 1)} />
			<T x={chip.x + chip.w / 2} y={chip.y + chip.h / 2 + 18} s={52} w={900} a="middle" f={g > 0.5 ? C.white : C.bg}>QQQM</T>
			<path d={dOf([O, S0])} stroke={C.white} strokeWidth={16} strokeLinecap="round" opacity={span(t, c.faster - 0.3, c.faster - 0.1)} />
			{t > c.faster - 0.15 && <circle cx={S0[0]} cy={S0[1]} r={19} fill={C.white} stroke={C.bg} strokeWidth={6} />}
			</g>
			<T x={CX} y={428} s={54} w={800} a="middle" f={C.green} o={span(t, c.faster, c.faster + 0.25)}>More upside potential</T>
			<T x={CX} y={1072} s={54} w={800} a="middle" o={span(t, c.bigger, c.bigger + 0.25)}>Bigger drops possible</T>
		</G>
	);
};

/* ── recap (twice) ───────────────────────────────────────────────────── */
export const Recap: React.FC<{t: number; c: Cues; D: number}> = ({t, c, D}) => {
	const m0 = c.dropsEnd + 0.22, x0 = c.full - 0.1, e0 = c.save - 0.2;
	const first = t >= m0 && t < x0 + 0.3, second = t >= e0;
	if (!first && !second) return null;
	const m = first ? span(t, m0, m0 + 0.42) : 1, tx = first ? span(t, m0 + 0.2, m0 + 0.45) * (1 - span(t, x0, x0 + 0.22)) : span(t, e0, e0 + 0.3);
	const q = second ? span(t, c.which2 - 0.08, c.which2 + 0.18) : 0;
	const out = second ? span(t, c.last + 0.06, c.last + 0.34) : 0, bm = second ? span(t, c.save, c.save + 0.35) : 0;
	return (
		<G o={1 - out} k={lerp(1, 0.55, out)} cx={CX} cy={700}>
			<G o={tx}>
				<T x={CX} y={326} s={84} w={900} a="middle" o={1 - q}>My <tspan fill={C.green}>$100</tspan> split</T>
				<T x={CX} y={280} s={84} w={900} a="middle" o={q}>Which would</T>
				<T x={CX} y={366} s={84} w={900} a="middle" o={q}>you buy first?</T>
			</G>
			{bm > 0 && <path d="M812 236H884V350L848 318L812 350Z" fill={C.green} fillOpacity={bm * 0.18} stroke={C.green} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bm} />}
			{ETFS.map((e, i) => {
				const y = recapRow(i), bar: Rect = {x: L, y: y + 88, w: recapBar(i), h: 46};
				const r = lr(slot(i), bar, m), hide = first && i === 0 && t >= x0;
				return (
					<g key={e.ticker}>
						{!hide && <><Box r={r} rx={lerp(18, 8, m)} f={C.deep} o={first && !(t >= x0) ? 1 : 0} /><Box r={r} rx={lerp(18, 8, m)} f={C.green} o={(first ? m * (i ? 1 - span(t, x0, x0 + 0.22) : 1) : tx)} /></>}
						{first && <G o={1 - span(m, 0, 0.35)}><T x={r.x + r.w / 2} y={r.y + 54} s={44} w={800} a="middle">{e.ticker}</T><T x={r.x + r.w / 2} y={r.y + 108} s={52} w={900} a="middle" f={C.green}>${e.amount.value}</T></G>}
						<G o={tx}>
							<T x={L} y={y} s={84} w={900}>{e.ticker}</T>
							<T x={R} y={y} s={92} w={900} a="end" f={C.green}>${e.amount.value}</T>
							<T x={L} y={y + 60} s={48} w={600} f="#C3CBC6">{e.role}</T>
						</G>
					</g>
				);
			})}
		</G>
	);
};
export {BAR_MAX};
