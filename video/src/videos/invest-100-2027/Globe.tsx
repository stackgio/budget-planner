import React from 'react';
import {geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects} from 'd3-geo';
import {feature, merge} from 'topojson-client';
import type {GeometryCollection, MultiPolygon, Polygon, Topology} from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';
import {C, FONT, useT} from './kit';

const topo = world as unknown as Topology;
const geoms = (topo.objects.countries as GeometryCollection).geometries as (Polygon | MultiPolygon)[];
const isUS = (g: {id?: string | number}) => String(g.id) === '840';
const REST = merge(topo, geoms.filter((g) => !isUS(g))) as GeoPermissibleObjects;
const US = feature(topo, geoms.find(isUS)!) as GeoPermissibleObjects;
const GRID = geoGraticule10();

/** Markets with stocks in a total-international fund. Lon, lat. */
const PINS: [number, number][] = [[-106, 56], [-0.1, 51.5], [2.3, 48.9], [8.5, 47.4], [18.1, 59.3], [-3.7, 40.4], [-46.6, -23.5], [28, -26.2], [46.7, 24.7], [72.8, 19], [77.2, 28.6], [103.8, 1.35], [114.2, 22.3], [121.5, 25], [127, 37.5], [139.7, 35.7], [100.5, 13.7], [151.2, -33.9], [-99.1, 19.4], [121.5, 31.2]].sort((a, b) => b[0] - a[0]) as [number, number][];

/** Dark wireframe globe: every market lights up except a dimmed U.S. */
export const Globe: React.FC<{cx: number; cy: number; r: number; lon: number; lat: number; pinsFrom: number; usTag: number}> = ({cx, cy, r, lon, lat, pinsFrom, usTag}) => {
	const {t, s} = useT();
	const proj = geoOrthographic().scale(r).translate([cx, cy]).rotate([-lon, -lat]).clipAngle(90).precision(0.5);
	const path = geoPath(proj);
	const near = (p: [number, number]) => geoDistance(p, [lon, lat]);
	const usC: [number, number] = [-98, 39];
	const usVis = Math.max(0, Math.min(1, (1.35 - near(usC)) * 4));
	const u = proj(usC)!;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<radialGradient id="gl-sea" cx="42%" cy="36%"><stop offset="0" stopColor="#15211E" /><stop offset="1" stopColor="#0A0E10" /></radialGradient>
				<radialGradient id="gl-halo"><stop offset="0.78" stopColor={C.em} stopOpacity={0.35} /><stop offset="1" stopColor={C.em} stopOpacity={0} /></radialGradient>
			</defs>
			<circle cx={cx} cy={cy} r={r * 1.24} fill="url(#gl-halo)" />
			<circle cx={cx} cy={cy} r={r} fill="url(#gl-sea)" />
			<path d={path(GRID) ?? ''} fill="none" stroke="#fff" strokeOpacity={0.13} strokeWidth={1.5} />
			<path d={path(REST) ?? ''} fill={C.em} fillOpacity={0.2} stroke={C.em} strokeWidth={2.5} strokeLinejoin="round" />
			<path d={path(US) ?? ''} fill="#23282C" stroke="#646C74" strokeWidth={2.5} strokeDasharray="7 7" />
			<circle cx={cx} cy={cy} r={r} fill="none" stroke={C.emHi} strokeOpacity={0.7} strokeWidth={3} />
			{PINS.map((p, i) => {
				const d = near(p);
				if (d > 1.5) return null;
				const at = pinsFrom + i * 0.085;
				const k = s(at, 'bouncy');
				const [x, y] = proj(p)!;
				const edge = Math.min(1, (1.5 - d) * 5);
				const ring = ((t - at) * 0.9) % 1;
				return (
					<g key={i} opacity={edge * Math.min(1, k)}>
						{t > at && <circle cx={x} cy={y} r={10 + ring * 34} fill="none" stroke={C.emHi} strokeWidth={3} opacity={(1 - ring) * 0.8} />}
						<circle cx={x} cy={y} r={20 * k} fill={C.em} opacity={0.35} />
						<circle cx={x} cy={y} r={9 * k} fill="#fff" />
					</g>
				);
			})}
			<g opacity={usTag * usVis * 0.9}>
				<text x={u[0]} y={u[1] + 12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#9AA2AA">U.S.</text>
			</g>
		</svg>
	);
};
