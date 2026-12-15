import React from 'react';
import {NumberCounter} from './NumberCounter';

export type RaceSeries = {
	id: string;
	/** text above the live value in the end tag (e.g. "VOO" or "???") */
	label: string;
	values: number[];
	color: string;
	strokeWidth?: number;
	/** soft halo around the tip node */
	glow?: boolean;
	/** 0..1 — dims a series (e.g. the benchmark once it has finished) */
	dim?: number;
	/** 0..1 — extra emphasis on the tip node (scale pulse) */
	pulse?: number;
};

/**
 * Multi-line "race" chart: every series draws left → right with `progress`,
 * each tip carries a node and a live rolling value tag in a right-hand column
 * (tags are de-collided so close finishers never overlap). All values come
 * from props — no data is generated here.
 */
export const RaceChart: React.FC<{
	x: number;
	y: number;
	w: number;
	h: number;
	series: RaceSeries[];
	/** 0..1 share of the x-axis drawn */
	progress: number;
	yMin: number;
	yMax: number;
	yTicks?: number[];
	yTickFormat?: (v: number) => string;
	xLabels?: {index: number; text: string}[];
	/** dashed reference line, e.g. the starting amount */
	baseline?: number;
	/** 0..1 — axis/grid reveal */
	axisIn?: number;
	/** 0..1 — end tags reveal */
	tagsIn?: number;
	tagX: number;
	tagMinGap?: number;
	colors: {grid: string; axisText: string; tagLabel: string; nodeRing: string};
	font: string;
}> = ({x, y, w, h, series, progress, yMin, yMax, yTicks = [], yTickFormat = (v) => `$${v / 1000}K`, xLabels = [], baseline, axisIn = 1, tagsIn = 1, tagX, tagMinGap = 78, colors, font}) => {
	const n = Math.max(...series.map((s) => s.values.length));
	const sx = (i: number) => x + (i / (n - 1)) * w;
	const sy = (v: number) => y + h - ((v - yMin) / (yMax - yMin)) * h;
	const idxF = Math.max(0, Math.min(1, progress)) * (n - 1);
	const i0 = Math.floor(idxF);
	const fr = idxF - i0;

	const tips = series.map((s) => {
		const a = s.values[Math.min(i0, s.values.length - 1)];
		const b = s.values[Math.min(i0 + 1, s.values.length - 1)];
		const v = a + (b - a) * fr;
		return {s, v, px: sx(idxF), py: sy(v)};
	});

	// de-collide tag positions: sort top → bottom, push apart, then pull back inside the plot
	const order = tips.map((t, i) => ({i, y: t.py})).sort((a, b) => a.y - b.y);
	for (let k = 1; k < order.length; k++) if (order[k].y - order[k - 1].y < tagMinGap) order[k].y = order[k - 1].y + tagMinGap;
	const overflow = order.length ? Math.max(0, order[order.length - 1].y - (y + h)) : 0;
	for (const o of order) o.y -= overflow;
	const underflow = order.length ? Math.max(0, y - order[0].y) : 0;
	for (const o of order) o.y += underflow;
	const tagY: number[] = [];
	for (const o of order) tagY[o.i] = o.y;

	const path = (vals: number[]) => {
		const pts: string[] = [];
		for (let i = 0; i <= Math.min(i0, vals.length - 1); i++) pts.push(`${sx(i).toFixed(1)},${sy(vals[i]).toFixed(1)}`);
		if (i0 + 1 < vals.length && fr > 0) {
			const v = vals[i0] + (vals[i0 + 1] - vals[i0]) * fr;
			pts.push(`${sx(idxF).toFixed(1)},${sy(v).toFixed(1)}`);
		}
		return pts.length > 1 ? `M${pts.join(' L')}` : '';
	};

	return (
		<div style={{position: 'absolute', inset: 0, fontFamily: font}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<g opacity={axisIn}>
					{yTicks.map((t) => (
						<line key={t} x1={x} x2={x + w * axisIn} y1={sy(t)} y2={sy(t)} stroke={colors.grid} strokeWidth={2} />
					))}
					{baseline !== undefined && (
						<line x1={x} x2={x + w * axisIn} y1={sy(baseline)} y2={sy(baseline)} stroke={colors.axisText} strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
					)}
				</g>
				{series.map((s) => (
					<path key={s.id} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={s.strokeWidth ?? 6} strokeLinejoin="round" strokeLinecap="round" opacity={1 - 0.55 * (s.dim ?? 0)} />
				))}
				{progress > 0 &&
					tips.map((t, i) => (
						<g key={t.s.id}>
							<line x1={t.px + 12} y1={t.py} x2={tagX - 14} y2={tagY[i]} stroke={t.s.color} strokeWidth={2} opacity={0.45 * tagsIn} />
							{t.s.glow && <circle cx={t.px} cy={t.py} r={22 + 8 * (t.s.pulse ?? 0)} fill={t.s.color} opacity={0.2} />}
							<circle cx={t.px} cy={t.py} r={10 * (1 + 0.35 * (t.s.pulse ?? 0))} fill={t.s.color} stroke={colors.nodeRing} strokeWidth={3} />
						</g>
					))}
			</svg>
			{yTicks.map((t) => (
				<div key={t} style={{position: 'absolute', left: x - 104, width: 88, top: sy(t) - 16, textAlign: 'right', fontSize: 26, fontWeight: 700, color: colors.axisText, opacity: axisIn}}>
					{yTickFormat(t)}
				</div>
			))}
			{xLabels.map((l) => (
				<div key={l.text} style={{position: 'absolute', left: sx(l.index) - 60, width: 120, top: y + h + 16, textAlign: 'center', fontSize: 26, fontWeight: 700, color: colors.axisText, opacity: axisIn}}>
					{l.text}
				</div>
			))}
			{progress > 0 &&
				tips.map((t, i) => (
					<div key={t.s.id} style={{position: 'absolute', left: tagX, top: tagY[i] - 34, opacity: tagsIn * (1 - 0.4 * (t.s.dim ?? 0)), lineHeight: 1}}>
						<div style={{fontSize: 24, fontWeight: 800, letterSpacing: 2, color: colors.tagLabel, marginBottom: 2}}>{t.s.label}</div>
						<NumberCounter value={Math.round(t.v)} fontSize={36} color={t.s.color} roll={false} />
					</div>
				))}
		</div>
	);
};
