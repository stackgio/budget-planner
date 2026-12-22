import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Bucket, VisualOf} from '../lib/schema';
import {ease} from '../lib/shelf';
import {blend, C, FONT, FPS, zone} from '../lib/theme';
import {Icon, usePop} from '../components/ui';
import {Vessel, type Layer} from '../components/Vessel';

export type TimedPour = {bucket: string; amount: number; sec: number};
// Seconds after a pour's cue.
export const POUR = {arrive: 0.35, tilt: 0.65, flow: 0.7, stop: 1.65, settle: 2.0, gone: 2.4};

const SW = 128;
const SH = 134;
const BW = 300;
const BH = 330;
const BX = (zone.stage.width - BW) / 2;
const BY = zone.stage.height - BH - 6;

/** Buckets fly down from the shelf, tip, and pour into the vessel, where the liquids react. */
export const Mix: React.FC<{v: VisualOf<'mix'>; pours: TimedPour[]; buckets: Bucket[]; start: number}> = ({v, pours, buckets, start}) => {
	const frame = useCurrentFrame();
	const sec = frame / FPS;
	const pop = usePop();
	const by = (id: string) => buckets.find((b) => b.id === id)!;
	const into = v.into ? by(v.into) : null;
	const flowed = pours.map((p) => ease((sec - p.sec - POUR.flow) / (POUR.stop - POUR.flow)));
	const done = pours[pours.length - 1].sec + POUR.stop;
	const shown = done + POUR.gone - POUR.stop - 0.15; // once the last bucket is out of the way
	const pouring = pours.some((_, i) => flowed[i] > 0 && flowed[i] < 1);
	const total = pours.reduce((s, p, i) => s + p.amount * flowed[i], 0);
	const react = ease((sec - done + 0.5) / 0.9);

	let layers: Layer[];
	if (v.reaction === 'layers') layers = pours.map((p, i) => ({color: by(p.bucket).color, amount: p.amount * flowed[i]}));
	else {
		const mixed = blend(pours.map((p, i) => ({color: by(p.bucket).color, weight: p.amount * flowed[i] + (i ? 0 : 0.001)})));
		layers = [{color: mixed, amount: total}];
	}
	const fizz = v.reaction === 'fizz' ? react : 0;
	const shake = fizz * (Math.sin(sec * 47) * 3 + Math.sin(sec * 31) * 2);
	const surfaceY = BY + BH * (1 - total);
	const enter = pop(start, 14);

	return (
		<div style={{position: 'absolute', inset: 0}}>
			<svg width={zone.stage.width} height={zone.stage.height} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<ellipse cx={BX + BW / 2} cy={BY + BH + 4} rx={BW * 0.58 * enter} ry={13} fill={C.shadow} />
				{pours.map((p, i) => {
					// stream: grows down from the lip, then its tail falls in
					const t = sec - p.sec;
					if (t < POUR.flow - 0.08 || t > POUR.stop + 0.12) return null;
					const side = i === 0 ? -1 : 1;
					const x0 = BX + BW / 2 + side * 62;
					const x1 = BX + BW / 2 + side * 34;
					const y0 = 78;
					const head = y0 + (surfaceY + 14 - y0) * ease((t - POUR.flow + 0.08) / 0.2);
					const tail = y0 + (surfaceY + 14 - y0) * ease((t - POUR.stop + 0.08) / 0.2);
					return <path key={i} d={`M${x0} ${tail} Q${x1} ${tail + 20} ${x1} ${head}`} fill="none" stroke={by(p.bucket).color} strokeWidth={22 + Math.sin(sec * 22) * 3} strokeLinecap="round" />;
				})}
				<g transform={`translate(${BX + shake} ${BY + (1 - enter) * 60}) `} opacity={Math.min(1, enter * 2)}>
					<Vessel w={BW} h={BH} frame={frame} layers={layers} shape={into ? 'bucket' : 'beaker'} rim={into?.color ?? C.paper} agitate={pouring ? 1 : 0.15 + fizz * 0.7} fizz={fizz} stroke={8} />
				</g>
				{pours.map((p, i) => {
					const t = sec - p.sec;
					if (t < 0 || t > POUR.gone) return null;
					const side = i === 0 ? -1 : 1;
					const a = ease(t / POUR.arrive);
					const g = ease((t - POUR.settle) / (POUR.gone - POUR.settle));
					const tip = ease((t - POUR.arrive) / (POUR.tilt - POUR.arrive)) * (1 - ease((t - POUR.stop) / (POUR.settle - POUR.stop)));
					const cx = BX + BW / 2 + side * (150 + g * 160);
					const cy = 62 - (1 - a) * 260 - g * 190;
					const b = by(p.bucket);
					return (
						<g key={i} transform={`translate(${cx - SW / 2} ${cy - SH / 2})`} opacity={a * (1 - g)}>
							<Vessel w={SW} h={SH} frame={frame} layers={[{color: b.color, amount: 0.72 - 0.42 * flowed[i]}]} rim={b.color} tilt={-side * 74 * tip} agitate={tip} />
						</g>
					);
				})}
			</svg>
			{into && (
				<div style={{position: 'absolute', left: BX, top: BY + BH * 0.36, width: BW, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${shake}px)`, opacity: enter}}>
					<div style={{background: C.paper, border: `5px solid ${C.ink}`, borderRadius: 20, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: -0.8, color: C.ink, whiteSpace: 'nowrap', transform: 'scale(0.92)'}}>
						{into.icon && <Icon name={into.icon} size={46} />}
						{into.label}
					</div>
				</div>
			)}
			{v.result && sec >= shown && (
				<div style={{position: 'absolute', right: 0, left: 0, top: 26, display: 'flex', justifyContent: 'center', transform: `scale(${pop(shown, 10)})`}}>
					<div style={{background: fizz ? C.danger : C.accent, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 46, letterSpacing: -1, padding: '14px 32px', borderRadius: 18, transform: 'rotate(-2deg)'}}>{v.result}</div>
				</div>
			)}
		</div>
	);
};
