import React, {useId} from 'react';
import {C, FPS} from '../lib/theme';

export type Layer = {color: string; amount: number}; // bottom first; amounts are fractions of the vessel
type Props = {
	w: number;
	h: number;
	layers: Layer[];
	frame: number;
	shape?: 'bucket' | 'beaker';
	rim?: string;
	tilt?: number; // degrees; liquid stays level with the ground
	agitate?: number; // 0..1 extra wave
	fizz?: number; // 0..1 bubbles + foam
	stroke?: number;
	children?: React.ReactNode; // drawn on the front of the glass
};

/** Deterministic 0..1 per index, so every render of a frame is identical. */
export const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
	return x - Math.floor(x);
};

export const Vessel: React.FC<Props> = ({w, h, layers, frame, shape = 'bucket', rim = C.ink, tilt = 0, agitate = 0, fizz = 0, stroke = 6, children}) => {
	const clip = useId().replace(/:/g, '');
	const t = frame / FPS;
	const inset = shape === 'bucket' ? w * 0.12 : 0; // buckets taper, beakers don't
	const r = Math.min(22, w * 0.12);
	const glass = `M0 0 L${inset} ${h - r} Q${inset + 2} ${h} ${inset + r} ${h} L${w - inset - r} ${h} Q${w - inset - 2} ${h} ${w - inset} ${h - r} L${w} 0 Z`;

	const span = w + h; // wide enough to cover the glass at any tilt
	const amp = 2.5 + agitate * 9;
	const surface = (y: number, phase: number) => {
		let d = '';
		for (let i = 0; i <= 24; i++) {
			const x = -span + (i / 24) * (span * 2 + w);
			const yy = y + Math.sin(x / (w * 0.22) + t * 4 + phase) * amp + Math.sin(x / (w * 0.13) - t * 5.3) * amp * 0.4;
			d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${yy.toFixed(1)} `;
		}
		return `${d}L${span + w} ${h + span} L${-span} ${h + span} Z`;
	};
	const total = layers.reduce((s, l) => s + l.amount, 0);
	const topY = h * (1 - total);
	let acc = total;

	return (
		<g transform={`rotate(${tilt} ${w / 2} ${h / 2})`}>
			<defs>
				<clipPath id={clip}>
					<path d={glass} />
				</clipPath>
			</defs>
			{shape === 'bucket' && (
				<path d={`M${w * 0.04} 4 C${w * 0.1} ${-w * 0.42}, ${w * 0.9} ${-w * 0.42}, ${w * 0.96} 4`} fill="none" stroke={C.ink} strokeWidth={stroke * 0.7} opacity={0.75} />
			)}
			<path d={glass} fill="#FFFFFF" fillOpacity={0.62} />
			<g clipPath={`url(#${clip})`}>
				<g transform={`rotate(${-tilt} ${w / 2} ${h / 2})`}>
					{[...layers].reverse().map((l, i) => {
						const y = h * (1 - acc);
						acc -= l.amount;
						return l.amount > 0.004 ? <path key={i} d={surface(y, i * 1.7)} fill={l.color} /> : null;
					})}
					{total > 0.02 && <path d={surface(topY, 0)} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={4} />}
					{total > 0.05 &&
						Array.from({length: Math.round(5 + fizz * 34)}, (_, i) => {
							const speed = 0.16 + rnd(i) * 0.25 + fizz * 0.5;
							const p = (t * speed + rnd(i + 50)) % 1;
							const x = w * (0.14 + rnd(i + 99) * 0.72) + Math.sin(t * 3 + i) * 5;
							return <circle key={i} cx={x} cy={h - p * h * total} r={(1.5 + rnd(i + 7) * 3.5) * (w / 180) * (1 + fizz)} fill="#fff" opacity={0.55 * (1 - p * 0.5)} />;
						})}
				</g>
				{/* glass highlight */}
				<path d={`M${w * 0.13} ${h * 0.08} L${w * 0.13 + inset * 0.75} ${h * 0.86}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={w * 0.045} strokeLinecap="round" />
			</g>
			{shape === 'beaker' &&
				[0.25, 0.5, 0.75].map((m) => <path key={m} d={`M${w} ${h * m} h${-w * 0.14}`} stroke={C.ink} strokeWidth={stroke * 0.6} opacity={0.55} />)}
			<path d={glass} fill="none" stroke={C.ink} strokeWidth={stroke} strokeLinejoin="round" />
			<rect x={-w * 0.05} y={-stroke * 1.3} width={w * 1.1} height={stroke * 2.6} rx={stroke * 1.3} fill={rim} stroke={C.ink} strokeWidth={stroke * 0.7} />
			{fizz > 0.05 &&
				Array.from({length: 9}, (_, i) => (
					<circle
						key={i}
						cx={w * (0.04 + i * 0.115)}
						cy={topY - 4 - Math.abs(Math.sin(t * 5 + i * 1.3)) * 12 * fizz}
						r={(w * 0.05 + rnd(i + 3) * w * 0.035) * fizz}
						fill={C.paper}
						stroke={C.ink}
						strokeWidth={stroke * 0.4}
					/>
				))}
			{children}
		</g>
	);
};
