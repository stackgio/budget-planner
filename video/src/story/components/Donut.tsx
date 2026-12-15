import React from 'react';

/**
 * Donut / ring chart. Each segment draws clockwise from 12 o'clock with its own
 * 0..1 `progress`, so segments can land on the words that name them.
 */
export const Donut: React.FC<{
	cx: number;
	cy: number;
	r: number;
	thickness: number;
	segments: {value: number; color: string; progress: number}[];
	track?: string;
	gapDeg?: number;
	children?: React.ReactNode;
}> = ({cx, cy, r, thickness, segments, track = 'rgba(255,255,255,0.06)', gapDeg = 2, children}) => {
	const total = segments.reduce((a, s) => a + s.value, 0);
	const C = 2 * Math.PI * r;
	let acc = 0;
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<circle cx={cx} cy={cy} r={r} fill="none" stroke={track} strokeWidth={thickness} />
				{segments.map((s, i) => {
					const share = s.value / total;
					const len = Math.max(0, share * C - (gapDeg / 360) * C) * Math.max(0, Math.min(1, s.progress));
					const rot = -90 + acc * 360 + gapDeg / 2;
					acc += share;
					return (
						<circle
							key={i}
							cx={cx}
							cy={cy}
							r={r}
							fill="none"
							stroke={s.color}
							strokeWidth={thickness}
							strokeDasharray={`${len} ${C}`}
							transform={`rotate(${rot} ${cx} ${cy})`}
						/>
					);
				})}
			</svg>
			{children && (
				<div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
					{children}
				</div>
			)}
		</>
	);
};
