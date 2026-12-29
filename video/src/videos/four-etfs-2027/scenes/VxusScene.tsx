import {geoGraticule10, geoInterpolate, geoOrthographic, geoPath} from 'd3-geo';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {feature} from 'topojson-client';
import type {GeometryCollection, Topology} from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';
import {E, kf, mix} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, Bg, Burst, Cam, Flash, G, g, Head, Pill, Rings, S, T, useT} from '../kit';

const topo = world as unknown as Topology<{countries: GeometryCollection<{name: string}>}>;
const COUNTRIES = feature(topo, topo.objects.countries).features;
const GRAT = geoGraticule10();
const EU = ['France', 'Germany', 'United Kingdom', 'Spain', 'Portugal', 'Italy', 'Switzerland', 'Netherlands', 'Belgium', 'Sweden', 'Norway', 'Finland', 'Denmark', 'Austria', 'Ireland', 'Poland'];
const ASIA = ['Japan', 'South Korea', 'China', 'India', 'Taiwan', 'Indonesia', 'Thailand', 'Malaysia', 'Philippines'];
const EM = ['Brazil', 'Mexico', 'South Africa', 'Saudi Arabia', 'Turkey', 'Chile', 'Colombia', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Greece', 'Hungary', 'Czechia', 'Egypt', 'China', 'India', 'Taiwan', 'Indonesia', 'Thailand', 'Malaysia', 'Philippines'];
const OTHER = ['Canada', 'Australia', 'New Zealand', 'Israel'];
const NODES: [number, number][] = [[-0.1, 51.5], [8.7, 50.1], [2.3, 48.9], [139.7, 35.7], [127, 37.5], [121.5, 25], [114.2, 22.3], [72.9, 19], [-46.6, -23.5], [28, -26.2], [151.2, -33.9], [-79.4, 43.7], [-99.1, 19.4], [103.8, 1.3], [46.7, 24.7], [18, 59.3]];

export const VxusScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const name = c('L10', 'VXUS.', -0.05);
	const l11 = c('L11');
	const usAt = c('L11', 'U.S.');
	const dim = c('L11', "isn't");
	const money = c('L11', 'money.');
	const owns = c('L12');
	const n85 = c('L12', '8,500');
	const outside = c('L12', 'outside');
	const cov = c('L12', 'covering');
	const eu = c('L12', 'Europe,', -0.04);
	const as = c('L12', 'Asia,', -0.04);
	const em = c('L12', 'emerging', -0.04);

	const lon = kf(t, [0, name, usAt, dim, money + 0.4, outside, cov, eu + 0.1, as - 0.08, as + 0.38, em, em + 0.6], [160, 118, 97, 92, 20, -62, -20, -10, -14, -103, -104, -72], E.inOut) - Math.max(0, t - em - 0.6) * 8;
	const lat = kf(t, [0, usAt, money, cov, eu, as, as + 0.3, em + 0.5], [-10, -36, -18, -20, -46, -44, -26, -8], E.inOut);
	const statP = pr(owns - 0.1, 0.45, E.inOut) * (1 - pr(cov - 0.12, 0.4, E.inOut));
	const R = mix(365, 295, statP) * (1 + 0.012 * Math.sin(t * 2.4));
	const cy = mix(808, 712, statP);
	const proj = geoOrthographic().rotate([lon, lat, 0]).translate([540, cy]).scale(R).clipAngle(90).precision(0.4);
	const path = geoPath(proj);
	const lEu = pr(eu, 0.25), lAs = pr(as, 0.25), lEm = pr(em, 0.3), all = pr(dim, 0.6) * (1 - pr(cov - 0.05, 0.25));
	const usOn = pr(usAt - 0.08, 0.15) * (1 - pr(dim, 0.25));
	const visible = (p: [number, number]) => { const q = proj.invert!([540, cy])!; const [la, lb] = [(p[1] * Math.PI) / 180, (q[1] * Math.PI) / 180]; return Math.sin(la) * Math.sin(lb) + Math.cos(la) * Math.cos(lb) * Math.cos(((p[0] - q[0]) * Math.PI) / 180); };
	const stamp = spr(name, 'heavy');
	const stampOut = pr(l11 - 0.2, 0.3, E.in);
	const count = pr(owns + 0.2, n85 + 0.75 - owns - 0.2, E.soft);
	const usXY = proj([-98, 39]);

	return (
		<AbsoluteFill>
			<Bg k={1.3} y={cy} />
			<Head n={3} ticker="VXUS" at={l11 - 0.1} />
			<Cam hits={[[name + 0.08, 18], [dim, 10], [n85 + 0.72, 20], [eu, 8], [as, 8], [em, 10]]} z={1 + 0.01 * Math.sin(t * 1.5)}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<defs>
						<radialGradient id="sph" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#1E282B" /><stop offset="1" stopColor="#0A0D0F" /></radialGradient>
						<radialGradient id="atm"><stop offset="0.72" stopColor={G} stopOpacity={0.34} /><stop offset="1" stopColor={G} stopOpacity={0} /></radialGradient>
					</defs>
					<circle cx={540} cy={cy} r={R * 1.3} fill="url(#atm)" opacity={0.75 + 0.25 * Math.sin(t * 4)} />
					<circle cx={540} cy={cy} r={R} fill="url(#sph)" stroke={G} strokeWidth={4} />
					<path d={path(GRAT) ?? ''} fill="none" stroke={g(0.17)} strokeWidth={2} />
					{COUNTRIES.map((f, i) => {
						const n = f.properties.name;
						const d = path(f);
						if (!d) return null;
						const us = n === 'United States of America';
						const lit = us ? usOn : Math.max(all * 0.55 * ([...EU, ...ASIA, ...EM, ...OTHER].includes(n) ? 1 : 0), EU.includes(n) ? lEu * mix(1, 0.4, lEm) : 0, ASIA.includes(n) ? lAs : 0, EM.includes(n) ? lEm : 0);
						return (
							<g key={i}>
								<path d={d} fill={us && usOn < 0.05 ? '#12171A' : '#273237'} stroke={us ? '#5B666C' : '#4A575D'} strokeWidth={2} strokeLinejoin="round" />
								{lit > 0.01 && <path d={d} fill={G} stroke="#B6FFD9" strokeWidth={2.5} strokeLinejoin="round" opacity={lit * (0.85 + 0.15 * Math.sin(t * 8))} />}
							</g>
						);
					})}
					{/* arcs between financial centres */}
					{t > dim && NODES.map((a, i) => {
						const b = NODES[(i * 5 + 3) % NODES.length];
						const q = ((t - dim) * 0.6 + hashy(i)) % 1.3;
						const it = geoInterpolate(a, b);
						const pts = Array.from({length: 14}).map((_, k) => it(Math.max(0, Math.min(1, q - 0.3 + (k / 13) * 0.3))));
						return <path key={i} d={path({type: 'LineString', coordinates: pts}) ?? ''} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />;
					})}
					{NODES.map((p, i) => {
						if (visible(p) < 0.08) return null;
						const [x, y] = proj(p)!;
						const pu = (t * 0.9 + i * 0.23) % 1;
						return <g key={i}><circle cx={x} cy={y} r={8 + pu * 26} fill="none" stroke={G} strokeWidth={3} opacity={1 - pu} /><circle cx={x} cy={y} r={9} fill="#fff" /><circle cx={x} cy={y} r={15} fill={G} opacity={0.35} /></g>;
					})}
				</svg>

				{/* U.S. label, struck through as it dims */}
				{usXY && (
					<At x={usXY[0]} y={usXY[1]} s={spr(usAt - 0.05, 'bouncy') * (1 - pr(money - 0.35, 0.2, E.in))} z={4}>
						<div style={{position: 'relative'}}><Pill size={62} color={t > dim ? '#6B767C' : G} solid={t < dim}>U.S. ONLY?</Pill>
							<div style={{position: 'absolute', left: -14, top: '46%', height: 12, borderRadius: 6, width: `${pr(dim, 0.18) * 107}%`, background: '#FF4B4B'}} /></div>
					</At>
				)}
				{/* money everywhere else */}
				{[0, 8, 9, 11, 12, 14].map((k) => NODES[k]).map((p, i) => {
					const at = money - 0.32 + i * 0.09;
					const q = (t - at) / 0.75;
					if (q < 0 || q > 1 || visible(p) < 0.1) return null;
					const [x, y] = proj(p)!;
					return <At key={i} x={x} y={y - 40 - q * 130} o={1 - q * q} s={0.6 + 0.6 * E.back(Math.min(1, q * 3))}><T size={92} color={G} glow={1}>$</T></At>;
				})}

				<At y={840} s={(2.4 - 1.4 * Math.min(1, stamp)) * (1 + 0.15 * stampOut)} o={stamp * 3 * (1 - stampOut)} r={-4}>
					<div style={{background: 'rgba(8,12,12,.9)', border: `12px solid ${G}`, borderRadius: 44, padding: '18px 48px', boxShadow: `0 30px 80px rgba(0,0,0,.7), 0 0 70px ${g(0.45)}`}}><T size={230} glow={1}>VXUS</T></div>
				</At>
				<Rings at={name + 0.08} y={840} r={680} />

				<At y={1122} s={(0.6 + 0.4 * spr(owns + 0.1, 'snappy')) * (1 + 0.1 * Math.max(0, 1 - Math.abs(t - n85 - 0.77) / 0.14))} o={pr(owns + 0.1, 0.12) * (1 - pr(cov - 0.12, 0.2))}>
					<div style={{display: 'flex', alignItems: 'baseline'}}><T size={230} color={G} glow={1}>{Math.round((count * FACTS.vxus.value) / 10 * 10).toLocaleString('en-US')}</T><T size={170} color={G} style={{opacity: pr(n85 + 0.72, 0.05), width: count < 1 ? 0 : undefined}}>+</T></div>
				</At>
				<At y={1318} s={spr(c('L12', 'companies', -0.05), 'bouncy')} o={1 - pr(cov - 0.12, 0.2)}><T size={78}>GLOBAL COMPANIES</T></At>

				{([['EUROPE', eu, 340, 1232], ['ASIA', as, 740, 1232], ['EMERGING MARKETS', em, 540, 1340]] as const).map(([k, at, x, y], i) => (
					<At key={k} x={x} y={y} s={spr(at, 'bouncy') * (1 + 0.02 * Math.sin(t * 6 + i))}><Pill size={50} solid={t < at + 0.5 || i === 2}>{k}</Pill></At>
				))}
				<Burst at={em + 0.05} y={cy} r={560} n={24} />
			</Cam>
			<Flash at={name + 0.06} color={G} k={0.3} />
			<S at={0} n="whoosh" v={0.45} /><S at={name + 0.06} n="stamp" v={0.55} /><S at={usAt - 0.05} n="pop" v={0.4} /><S at={dim} n="slash" v={0.4} />
			{[0, 1, 2].map((i) => <S key={i} at={money - 0.25 + i * 0.13} n="coin" v={0.35} />)}
			<S at={owns + 0.1} n="riser" v={0.25} />{[0, 1, 2, 3, 4, 5].map((i) => <S key={i} at={owns + 0.4 + i * 0.16} n="tick" v={0.26} />)}<S at={n85 + 0.72} n="thud" v={0.5} />
			<S at={cov - 0.1} n="whoosh-soft" v={0.3} /><S at={eu} n="pop" v={0.48} /><S at={as} n="pop" v={0.48} /><S at={em} n="chime" v={0.35} />
		</AbsoluteFill>
	);
};
const hashy = (i: number) => (i * 0.381) % 1.3;
