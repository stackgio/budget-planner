import React from 'react';
import {balance, contributed, MONTHS, OWN_SHARE, SHOWN} from './facts';
import {Band, Box, dOf, EIO, G, Insert, lerp, lp, lr, span, T, win, type P} from './gfx';
import {C, CX, GIFT_BOX, L, R, recapBar, recapRow, SPLIT, W, X0, XW, type Rect} from './layout';
import type {Cues} from './cues';

/* ── 06 one share, sliced ────────────────────────────────────────────── */
export const Share: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const a = c.full - 0.1, z = c.now - 0.38;
	if (t < a || t > z + 0.55) return null;
	const bar: Rect = {x: L, y: recapRow(0) + 88, w: recapBar(0), h: 46}, big: Rect = {x: CX - 270, y: 440, w: 540, h: 540}, small: Rect = {x: CX - 210, y: 256, w: 420, h: 420};
	const g = span(t, a, a + 0.45), up = span(t, c.robinhood - 0.5, c.robinhood), r = lr(lr(bar, big, g), small, up);
	const one = span(t, c.little - 0.1, c.little + 0.25), cut = span(t, c.fractional - 0.35, c.fractional), sl = span(t, c.fractional + 0.02, c.fractional + 0.45);
	const fall = span(t, z, z + 0.4), grow = span(t, z + 0.02, z + 0.5);
	const px = (u: number, v: number): P => [r.x + u * r.w, r.y + v * r.h];
	const A = px(0.7, 0), B = px(1, 0.36);
	const body: P[] = [px(0, 0), A, B, px(1, 1), px(0, 1)];
	const dx = 62 * sl, dy = -34 * sl;
	const tri: P[] = [A, px(1, 0), B, B].map(([x, y]) => [x + dx, y + dy] as P);
	const gb = GIFT_BOX, card: P[] = [[gb.x, gb.y], [gb.x + gb.w, gb.y], [gb.x + gb.w, gb.y + gb.h], [gb.x, gb.y + gb.h]];
	return (
		<g>
			<G o={1 - fall} y={fall * 150}>
				{sl <= 0 ? <Box r={r} f={g < 0.5 ? C.green : C.white} rx={lerp(8, 10, g)} /> : <path d={dOf(body, true)} fill={C.white} />}
				<T x={r.x + r.w * 0.5} y={r.y + r.h * 0.62} s={r.w * 0.2} w={900} a="middle" f={C.bg} o={span(t, a + 0.3, a + 0.5)}>1 share</T>
				{cut > 0 && sl < 0.2 && <path d={dOf([A, [lerp(A[0], B[0], cut), lerp(A[1], B[1], cut)]])} stroke={C.bg} strokeWidth={5} />}
				<T x={L} y={lerp(900, 812, one)} s={lerp(80, 64, one)} w={800} f={one > 0.5 ? '#C3CBC6' : C.white} o={span(t, c.robinhood, c.robinhood + 0.2)}>Robinhood</T>
				<T x={R} y={lerp(900, 812, one)} s={lerp(80, 64, one)} w={800} a="end" f={one > 0.5 ? '#C3CBC6' : C.white} o={span(t, c.fidelity, c.fidelity + 0.2)}>Fidelity</T>
				<G o={one} y={(1 - one) * 30}>
					<T x={CX} y={1040} s={190} w={900} a="middle">From <tspan fill={C.green}>$1</tspan></T>
					<T x={CX} y={1136} s={54} w={600} a="middle" f="#C3CBC6">Eligible stocks and ETFs</T>
				</G>
			</G>
			{sl > 0 && grow < 1 && <path d={dOf(lp(tri, card, grow), true)} fill={C.green} stroke={C.green} strokeWidth={grow * 6} strokeLinejoin="round" />}
		</g>
	);
};

/* ── 07 once → every month, then 08a timeline ────────────────────────── */
const TY = 860, AXIS = 1130;
export const Habit: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const a = c.now + 0.12, z = c.dep - 0.4;
	if (t < a || t > c.annual) return null;
	const sw = span(t, c.into, c.into + 0.3), mv = span(t, z, c.dep + 0.02);
	// timeline: px per month shrinks smoothly from three visible deposits to all 240
	const q = span(t, c.everyM + 0.3, c.yearsEnd - 0.3), ppm = Math.exp(lerp(Math.log(228), Math.log(XW / MONTHS), q));
	const drop = span(t, c.assuming - 0.12, c.assuming + 0.45), y = lerp(TY, AXIS, drop), out = 1 - span(t, c.assuming - 0.12, c.assuming + 0.12);
	const X = (m: number) => X0 - 63 * (1 - q) + m * ppm; // first three deposits sit centred
	const chip = (m: number): Rect => { const k = Math.min(1, ppm / 200); return {x: X(m) - 102 * k, y: TY - 60 - 104 * k, w: 204 * k, h: 104 * k}; };
	const dep = [c.dep, c.dep + 0.4, c.everyM];
	const shown = t < c.everyM + 0.3 ? dep.filter((d) => t >= d).length : Math.min(MONTHS, Math.max(3, Math.floor((R - X0) / ppm + 0.001)));
	const rib = span(t, z, c.dep + 0.1), card = lr(GIFT_BOX, chip(1), mv);
	const chO = 1 - span(q, 0.3, 0.62);
	return (
		<g>
			{mv < 1 && <Insert r={card} text={1 - span(mv, 0.4, 0.75)} rx={lerp(20, 16, mv)} />}
			<G o={1 - span(t, z, z + 0.25)}>
				<T x={CX} y={930 - 20 * sw} s={104} w={900} a="middle" o={1 - span(sw, 0, 0.5)}>once</T>
				<T x={CX} y={950 - 20 * sw} s={104} w={900} a="middle" o={span(sw, 0.5, 1)}>every month</T>
			</G>
			{t > z && (
				<g>
					<G o={span(t, z + 0.2, z + 0.5) * out}><T x={CX} y={340} s={96} w={900} a="middle">How much would</T><T x={CX} y={446} s={96} w={900} a="middle">I put in?</T></G>
					{/* every deposit is a mark on the ribbon */}
					{q > 0 && Array.from({length: MONTHS}, (_, i) => i + 1).filter((m) => X(m) <= R + 1).map((m) => <rect key={m} x={X(m) - 1} y={y - lerp(60, m % 12 ? 30 : 60, q)} width={2} height={lerp(60, m % 12 ? 30 : 60, q)} fill={C.green} opacity={span(q, 0.1, 0.5) * (1 - drop)} />)}
					{t < c.annual && <Band pts={[[L, y], [lerp(L, lerp(R, X0 + XW, drop), rib), y]]} w={lerp(24, 10, drop)} satin={1 - drop} />}
					{[1, 2, 3].map((m, k) => {
						const p = m === 1 ? (mv >= 1 ? 1 : 0) : span(t, dep[k] - 0.05, dep[k] + 0.2), r = chip(m);
						return p <= 0 || chO <= 0 ? null : <G key={m} o={p * chO} y={(1 - p) * -40}><path d={`M${X(m)} ${TY - 62}V${TY - 10}`} stroke={C.green} strokeWidth={5} /><Box r={r} f={C.green} rx={16} /><T x={X(m)} y={r.y + r.h * 0.67} s={r.h * 0.54} w={900} a="middle" f={C.bg}>+$100</T></G>;
					})}
					{[0, 5, 10, 15, 20].map((yr) => <T key={yr} x={yr === 20 ? R : X(yr * 12)} y={y + 60} s={42} w={600} f="#C3CBC6" a={yr === 20 ? 'end' : 'middle'} o={span(q, 0.985, 1) * (1 - span(t, c.assuming + 0.2, c.assuming + 0.45))}>{yr === 20 ? '20 yrs' : yr}</T>)}
					{shown > 0 && <T x={CX} y={1030} s={60} w={700} a="middle" f="#C3CBC6" o={out}>Deposit <tspan fill={C.white} fontWeight={900}>{shown}</tspan> of 240</T>}
				</g>
			)}
		</g>
	);
};

/* ── 08b chart → 09 split → 10 recedes ───────────────────────────────── */
const TOP = 70000, IDX = Array.from({length: MONTHS + 1}, (_, i) => i);
export const Chart: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const a = c.assuming - 0.1, z = c.save - 0.25;
	if (t < a || t > z + 0.3) return null;
	const mini = span(t, c.own - 0.55, c.own + 0.05), dim = win(t, c.crazy - 0.15, c.own - 0.2, 0.3, 0.3);
	const y0 = lerp(AXIS, 1236, mini), H = lerp(500, 250, mini);
	const X = (m: number) => X0 + (m / MONTHS) * XW, Y = (v: number) => y0 - (v / TOP) * H;
	const m = span(t, c.annual - 0.05, c.total + 0.2, (x) => x * (0.6 + 0.4 * x)) * MONTHS, seen = [...IDX.filter((i) => i < m), m];
	const top: P[] = seen.map((i) => [X(i), Y(balance(i))]), low: P[] = seen.map((i) => [X(i), Y(contributed(i))]);
	const own = span(t, c.own - 0.3, c.own + 0.4), gro = span(t, c.other - 0.05, c.thirtyFive + 0.45);
	const cut = L + W * OWN_SHARE, mid = SPLIT.y + SPLIT.h / 2, n = seen.length - 1;
	const whiteBar: P[] = seen.map((_, i) => [lerp(L, cut, i / n), mid]);
	const gTop: P[] = seen.map((_, i) => [lerp(cut, R, i / n), SPLIT.y]), gLow: P[] = seen.map((_, i) => [lerp(cut, R, i / n), SPLIT.y + SPLIT.h]);
	const axes = span(t, a + 0.42, a + 0.7) * (1 - span(t, c.own - 0.6, c.own - 0.3)), rest = lerp(1, 0.2, dim), fadeMini = 1 - 0.65 * mini;
	const land = span(t, c.total - 0.05, c.total + 0.35), pw = c.power;
	const rec = span(t, c.remember - 0.2, c.remember + 0.35), step = span(t, pw - 0.1, pw + 0.25) * (1 - span(t, c.remember - 0.35, c.remember - 0.1));
	const b0 = 390, keep = 330, g1 = 80;
	const drop = span(t, pw + 0.4, pw + 0.8), more = span(t, pw + 0.85, pw + 1.2);
	return (
		<G o={1 - span(t, z, z + 0.25)}>
			<G k={lerp(1, 0.62, rec)} cx={CX} cy={220} o={lerp(1, 0.6, rec)}>
				{/* assumptions stay up for the whole example */}
				<G o={span(t, a + 0.15, a + 0.4) * lerp(1, 0.35, dim)}>
					<T x={CX} y={272} s={64} w={900} a="middle">Hypothetical example</T>
					<T x={CX} y={334} s={42} w={600} a="middle" f="#C3CBC6">$100/month · 20 years</T>
					<T x={CX} y={390} s={42} w={600} a="middle" f="#C3CBC6">8% annual return, compounded monthly</T>
				</G>
				<T x={CX} y={572 + (1 - land) * 24} s={164} w={900} a="middle" f={C.green} o={land * lerp(1, 0.4, dim)}>{SHOWN.total}</T>
				<G o={axes * rest}>
					{[20, 40, 60].map((v) => <g key={v}><path d={`M${L} ${Y(v * 1000)}H${R}`} stroke="#232A26" strokeWidth={3} /><T x={L} y={Y(v * 1000) - 12} s={40} w={600} f={C.gray}>{`$${v}k`}</T></g>)}
					<path d={`M${X0} ${y0}H${R}`} stroke="#5B6660" strokeWidth={4} />
					{[0, 5, 10, 15, 20].map((yr) => <g key={yr}><path d={`M${X(yr * 12)} ${y0}v14`} stroke="#5B6660" strokeWidth={4} /><T x={yr === 20 ? R : X(yr * 12)} y={y0 + 60} s={42} w={600} f="#C3CBC6" a={yr === 20 ? 'end' : 'middle'}>{yr === 20 ? '20 yrs' : yr}</T></g>)}
				</G>
				{/* growth: the area between the two lines → the rest of the bar */}
				{own > 0 && <rect x={cut} y={SPLIT.y + 2} width={(R - cut) * span(own, 0.5, 1)} height={SPLIT.h - 4} fill="none" stroke={C.line} strokeWidth={4} opacity={1 - gro} />}
				{t > c.annual - 0.05 && <path d={dOf([...lp(top, gTop, gro), ...lp(low, gLow, gro).reverse()], true)} fill={C.green} opacity={lerp(0.26 * rest, 1, gro)} />}
				{t > c.annual - 0.05 && <path d={dOf(top)} fill="none" stroke={C.green} strokeWidth={10} strokeLinejoin="round" opacity={rest * fadeMini * (1 - span(gro, 0, 0.3))} />}
				{/* green ribbon waits on the axis; the part already lived becomes the white line */}
				{t >= c.annual - 0.05 && m < MONTHS && <path d={`M${X(m)} ${y0}H${X0 + XW}`} stroke={C.green} strokeWidth={10} />}
				{t > c.annual - 0.05 && <path d={dOf(lp(low, whiteBar, own))} fill="none" stroke={C.white} strokeWidth={lerp(10 + 4 * dim, SPLIT.h, EIO(own))} strokeLinejoin="round" />}
				{t > c.annual && m < MONTHS && <><circle cx={X(m)} cy={Y(balance(m))} r={13} fill={C.green} /><circle cx={X(m)} cy={Y(contributed(m))} r={13} fill={C.white} /></>}
				<G o={axes * rest}>
					<T x={X(150) - 26} y={Y(balance(150)) - 26} s={44} w={800} a="end" f={C.green} o={span(m, 138, 150)}>Projected balance</T>
				</G>
				<T x={R} y={Y(0) - 32} s={44} w={800} a="end" o={span(m, 200, 214) * (1 - span(t, c.own - 0.6, c.own - 0.35))}>Money invested</T>
				{/* breakdown rows */}
				<G o={span(t, c.own + 0.28, c.own + 0.48)}><T x={L} y={850} s={52} w={700}>You put in</T><T x={R} y={854} s={82} w={900} a="end">{SHOWN.own}</T></G>
				<G o={span(t, c.thirtyFive + 0.2, c.thirtyFive + 0.42)}><T x={L} y={960} s={52} w={700} f={C.green}>Projected growth</T><T x={R} y={964} s={82} w={900} a="end" f={C.green}>{SHOWN.growth}</T></G>
			</G>
			{/* compounding: last month's growth is part of next month's start */}
			<G o={step}>
				<T x={CX} y={1082} s={60} w={900} a="middle">Growth can earn growth</T>
				<T x={L} y={1156} s={44} w={600} f="#C3CBC6">This month</T><T x={L} y={1238} s={44} w={600} f="#C3CBC6">Next month</T>
				<rect x={b0} y={1118} width={keep} height={50} fill={C.white} /><rect x={b0 + keep} y={1118} width={g1} height={50} fill={C.green} />
				<rect x={b0} y={1200} width={keep} height={50} fill={C.white} opacity={drop} />
				<rect x={b0 + keep} y={lerp(1118, 1200, drop)} width={g1} height={50} fill={C.green} />
				<rect x={b0 + keep + g1 + 6} y={1200} width={94 * more} height={50} fill="#C9FFDE" />
			</G>
		</G>
	);
};

export const Disclaimer: React.FC<{t: number; c: Cues}> = ({t, c}) => {
	const o = (a: number) => win(t, a, c.save - 0.1, 0.25, 0.22);
	return t < c.returns - 0.1 || t > c.save ? null : (
		<g>
			<G o={o(c.returns - 0.08)}><T x={CX} y={850} s={108} w={900} a="middle">Returns aren’t</T><T x={CX} y={962} s={108} w={900} a="middle">guaranteed.</T></G>
			<G o={o(c.research - 0.08)}><T x={CX} y={1110} s={88} w={900} a="middle" f={C.green}>Do your own</T><T x={CX} y={1204} s={88} w={900} a="middle" f={C.green}>research.</T></G>
		</g>
	);
};
