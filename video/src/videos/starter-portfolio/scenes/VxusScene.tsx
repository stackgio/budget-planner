import React from 'react';
import {E, kf, mix} from '../../../story/lib/motion';
import {At, C, FundCard, HeroAmount, Pill, Ring, S, T, useT} from '../kit';
import {USA, WORLD} from '../land';

const GY = 992, D2R = Math.PI / 180, TILT = 24 * D2R;
type P3 = {x: number; y: number; z: number};
const project = (lon: number, lat: number, rot: number, R: number): P3 => {
	const l = (lon - rot) * D2R, f = lat * D2R;
	const x = Math.cos(f) * Math.sin(l), y0 = Math.sin(f), z0 = Math.cos(f) * Math.cos(l);
	return {x: 540 + R * x, y: GY - R * (y0 * Math.cos(TILT) - z0 * Math.sin(TILT)), z: y0 * Math.sin(TILT) + z0 * Math.cos(TILT)};
};
/** Visible part of a polyline on the sphere as an SVG path. */
const path = (pts: P3[]) => {
	let d = '', on = false;
	for (const p of pts) { if (p.z > 0) { d += `${on ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`; on = true; } else on = false; }
	return d;
};
const dots = (arr: number[], rot: number, R: number, lo: number, hi: number) => {
	let d = '';
	for (let i = 0; i < arr.length; i += 2) { const p = project(arr[i], arr[i + 1], rot, R); if (p.z > lo && p.z <= hi) d += `M${p.x.toFixed(1)},${p.y.toFixed(1)}h0`; }
	return d;
};
/** Illustrative market pins across developed and emerging markets (all outside the U.S.). */
const PINS: [number, number][] = [[139.7, 35.7], [121.5, 25], [127, 37.5], [72.9, 19], [114.2, 22.3], [103.8, 1.35], [151.2, -33.9], [46.7, 24.7], [28, -26.2], [18, 59.3], [8.5, 47.4], [-0.1, 51.5], [2.3, 48.9], [-46.6, -23.5], [-79.4, 43.7], [-99.1, 19.4]];
const LINKS: [number, number][] = [[14, 11], [15, 13], [11, 9], [15, 11]];
/** Great-circle arc lifted off the surface. */
const great = (a: [number, number], b: [number, number], rot: number, R: number, k: number) => {
	const v = ([lo, la]: [number, number]) => [Math.cos(la * D2R) * Math.cos(lo * D2R), Math.cos(la * D2R) * Math.sin(lo * D2R), Math.sin(la * D2R)];
	const A = v(a), B = v(b), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
	return path(Array.from({length: 33}, (_, i) => {
		const u = (i / 32) * k, p = Math.sin((1 - u) * w) / Math.sin(w), q = Math.sin(u * w) / Math.sin(w);
		const V = A.map((x, j) => x * p + B[j] * q);
		return project(Math.atan2(V[1], V[0]) / D2R, Math.asin(Math.max(-1, Math.min(1, V[2]))) / D2R, rot, R * (1 + 0.16 * Math.sin(Math.PI * u)));
	}));
};

/** $20 → VXUS: zoom out to the globe; Asia and Europe light up, the U.S. stays dim. */
export const VxusScene: React.FC = () => {
	const {t, c, s, p, pop} = useT();
	const amt = c('L10', '$20');
	const go = c('L11', 'going') - 0.15;
	const th = c('L12', 'thousands');
	const out = c('L12', 'outside');
	const one = c('L12', 'betting');
	const R = 292 * mix(2.3, 1, p(go, 0.85, E.inOut));
	const o = p(go, 0.35);
	// Asia → Europe → Atlantic view with the U.S. on the left
	const raw = (x: number) => kf(x, [go, c('L12') + 0.3, c('L12', 'companies'), c('L12', 'U.S.,') + 0.45, c('L12', undefined, 0.6, 'end')], [130, 88, 32, -44, -56], (k) => k);
	// box-smoothed so the spin never kinks between stops
	const rot = Array.from({length: 13}, (_, k) => raw(t + (k - 6) * 0.06)).reduce((a, b) => a + b, 0) / 13;
	const pinAt = (i: number) => c('L11', 'VXUS.', 0, 'end') - 0.15 + i * 0.1;
	const us = project(-98, 39, rot, R);
	const usOn = p(out + 0.2, 0.35) * (us.z > 0.1 ? 1 : 0);
	return (
		<>
			{o > 0 && (
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
					<defs>
						<radialGradient id="gl" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#1A2B28" /><stop offset="0.6" stopColor="#0E1517" /><stop offset="1" stopColor="#0A0D0F" /></radialGradient>
						<radialGradient id="gh"><stop offset="0.7" stopColor={C.g} stopOpacity={0.34} /><stop offset="1" stopColor={C.g} stopOpacity={0} /></radialGradient>
					</defs>
					<circle cx={540} cy={GY} r={R * 1.24} fill="url(#gh)" />
					<circle cx={540} cy={GY} r={R} fill="url(#gl)" stroke="rgba(52,224,164,.55)" strokeWidth={2.5} />
					{Array.from({length: 12}).map((_, i) => <path key={`m${i}`} d={path(Array.from({length: 46}, (_, k) => project(i * 30, -90 + k * 4, rot, R)))} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.13} />)}
					{[-60, -30, 0, 30, 60].map((l) => <path key={`p${l}`} d={path(Array.from({length: 92}, (_, k) => project(rot - 180 + k * 4, l, rot, R)))} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.13} />)}
					<path d={dots(WORLD, rot, R, 0.02, 0.4)} stroke={C.g} strokeWidth={R * 0.019} strokeLinecap="round" opacity={0.45} />
					<path d={dots(WORLD, rot, R, 0.4, 1)} stroke={C.g} strokeWidth={R * 0.024} strokeLinecap="round" opacity={0.95} />
					<path d={dots(USA, rot, R, 0.02, 1)} stroke="#59616A" strokeWidth={R * 0.022} strokeLinecap="round" opacity={0.75} />
					{LINKS.map(([a, b], i) => {
						const k = p(one - 0.15 + i * 0.09, 0.55, E.inOut);
						return k > 0 ? <path key={i} d={great(PINS[a], PINS[b], rot, R, k)} fill="none" stroke="#C9FBE8" strokeWidth={4} strokeLinecap="round" opacity={0.8} /> : null;
					})}
					{PINS.map(([lo, la], i) => {
						const q = project(lo, la, rot, R), k = s(pinAt(i), 'bouncy');
						if (q.z < 0.08 || k <= 0) return null;
						const pulse = (t * 0.9 + i * 0.37) % 1;
						return (
							<g key={i} opacity={Math.min(1, q.z * 5)}>
								<circle cx={q.x} cy={q.y} r={12 + 30 * pulse} fill="none" stroke={C.gHi} strokeWidth={3} opacity={(1 - pulse) * 0.7 * Math.min(1, k)} />
								<circle cx={q.x} cy={q.y} r={11 * k} fill="#fff" style={{filter: 'drop-shadow(0 0 10px #34E0A4)'}} />
								<circle cx={q.x} cy={q.y} r={6 * k} fill={C.g} />
							</g>
						);
					})}
				</svg>
			)}
			<FundCard i={3} amountAt={go + 0.1} tickFrom={c('L11', 'VXUS.')} tickTo={c('L11', 'VXUS.', 0, 'end')} meter="bar" />
			<HeroAmount at={amt} to={go + 0.14} amount={20} suffix="?" />
			{usOn > 0 && <At x={us.x} y={us.y} s={0.8 + 0.2 * usOn} o={usOn * 0.95}><div style={{padding: '8px 18px', borderRadius: 14, background: 'rgba(20,24,27,.88)', border: '1px solid rgba(255,255,255,.25)'}}><T size={34} color="#A3ABB3">U.S.</T></div></At>}
			<At y={1322} s={s(th, 'bouncy') * pop(c('L12', 'companies'), 0.06)} o={1 - p(out - 0.05, 0.15)}><Pill size={39}>Thousands of Global Companies</Pill></At>
			<At y={1322} s={s(out + 0.05, 'bouncy') * pop(c('L12', 'U.S.,'), 0.07)} ><Pill kind="solid" size={46}>Outside the U.S.</Pill></At>
			<Ring at={c('L11', 'VXUS.')} y={426} r={620} />
			<S at={0} n="whoosh-soft" v={0.45} /><S at={amt} n="pop" v={0.4} /><S at={go} n="whoosh" v={0.35} /><S at={c('L11', 'VXUS.')} n="thud" v={0.3} />
			<S at={th} n="chime" v={0.22} /><S at={out + 0.05} n="pop" v={0.35} />
		</>
	);
};
