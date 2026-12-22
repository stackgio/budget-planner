import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import type {Episode} from '../lib/schema';
import {ease, shelfAt, type TimedAction} from '../lib/shelf';
import {C, FONT, FPS, zone} from '../lib/theme';
import {Icon, usePop} from './ui';
import {Vessel} from './Vessel';

export type TimedCallout = {text: string; sec: number; end: number; bucket?: string};

export const Shelf: React.FC<{ep: Episode; actions: TimedAction[]; callouts: TimedCallout[]}> = ({ep, actions, callouts}) => {
	const frame = useCurrentFrame();
	const pop = usePop();
	const sec = frame / FPS;
	const state = shelfAt(ep, actions, sec);
	const {left, width, bucketTop, floor} = zone.shelf;
	const slotW = width / ep.buckets.length;
	const bw = Math.min(150, slotW * 0.76);
	const bh = 208;
	const centre = (slot: number) => left + slotW * (slot + 0.5);

	return (
		<>
			<div style={{position: 'absolute', left, top: floor + 3, width, height: 16, borderRadius: 8, background: C.ink}} />
			{[...ep.buckets]
				.sort((a, b) => state[a.id].lift - state[b.id].lift || state[a.id].focus - state[b.id].focus)
				.map((b) => {
					const s = state[b.id];
					if (s.enter <= 0) return null;
					const drop = interpolate(ease(s.enter), [0, 1], [-s.drop, 0]);
					const squash = s.enter > 0.85 && s.enter < 1.5 ? Math.sin(((s.enter - 0.85) / 0.65) * Math.PI) * 0.05 : 0;
					const scale = 1 + s.focus * 0.1 - s.dim * 0.06 + s.lift * 0.08;
					const y = drop - s.lift * 74 - s.focus * 6;
					return (
						<div key={b.id} style={{position: 'absolute', left: centre(s.slot) - slotW / 2, top: 0, width: slotW, opacity: (s.drop > 40 ? Math.min(1, s.enter * 3) : 1) * (1 - s.dim * 0.62)}}>
							<svg
								width={slotW}
								height={bh + 70}
								style={{position: 'absolute', top: floor - bh - 64, overflow: 'visible', transform: `translateY(${y}px) scale(${scale * (1 + squash)}, ${scale * (1 - squash)})`, transformOrigin: `50% ${bh + 64}px`}}
							>
								<g transform={`translate(${(slotW - bw) / 2} 64)`}>
									<Vessel w={bw} h={bh - 3} frame={frame + b.id.length * 17} layers={[{color: s.color, amount: s.level}]} rim={b.color} agitate={Math.min(1, s.lift + (s.enter < 1.6 ? 0.8 : 0))} />
								</g>
							</svg>
							{b.icon && (
								<div style={{position: 'absolute', left: slotW / 2 - 38, top: floor - bh * 0.62, transform: `translateY(${y}px) scale(${scale})`, transformOrigin: `50% ${bh * 0.62}px`}}>
									<div style={{width: 76, height: 76, borderRadius: 38, background: C.paper, border: `4px solid ${C.ink}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center'}}>
										<Icon name={b.icon} size={46} />
									</div>
								</div>
							)}
							{s.cross > 0 && (
								<svg width={slotW} height={bh} style={{position: 'absolute', top: floor - bh, overflow: 'visible'}}>
									{[
										[0.2, 0.12, 0.8, 0.9],
										[0.8, 0.12, 0.2, 0.9],
									].map(([x1, y1, x2, y2], i) => {
										const p = ease(s.cross * 2 - i);
										return p > 0 ? <line key={i} x1={slotW * x1} y1={bh * y1} x2={slotW * (x1 + (x2 - x1) * p)} y2={bh * (y1 + (y2 - y1) * p)} stroke={C.danger} strokeWidth={14} strokeLinecap="round" /> : null;
									})}
								</svg>
							)}
							<div style={{position: 'absolute', top: floor + 32, width: slotW, textAlign: 'center', fontFamily: FONT, color: C.ink, opacity: (s.drop > 40 ? ease(s.enter * 1.4) : 1) * Math.max(0, 1 - Math.abs(s.slot - Math.round(s.slot)) * 4)}}>
								<div style={{fontWeight: 800, fontSize: Math.min(32, (slotW - 8) / (b.label.length * 0.6)), letterSpacing: -0.6, whiteSpace: 'nowrap'}}>{b.label}</div>
								{b.sub && <div style={{fontWeight: 600, fontSize: Math.min(24, (slotW - 8) / (b.sub.length * 0.56)), color: C.muted, marginTop: 2, whiteSpace: 'nowrap'}}>{b.sub}</div>}
							</div>
						</div>
					);
				})}
			{callouts
				.filter((c) => sec >= c.sec && sec < c.end)
				.map((c) => {
					const p = pop(c.sec, 10);
					const out = ease((c.end - sec) / 0.18);
					const w = c.text.length * 18 + 52;
					const want = c.bucket ? centre(state[c.bucket].slot) : 540;
					const x = Math.min(Math.max(want, left + w / 2), left + width - w / 2);
					return (
						<div key={c.text + c.sec} style={{position: 'absolute', left: x - w / 2, top: zone.callout, width: w, transform: `scale(${p}) rotate(${c.bucket ? 0 : -1.5}deg)`, transformOrigin: `${w / 2 + want - x}px 0px`, opacity: out}}>
							{c.bucket && <div style={{position: 'absolute', left: w / 2 + want - x - 11, top: -9, width: 22, height: 22, background: C.ink, transform: 'rotate(45deg)', borderRadius: 3}} />}
							<div style={{position: 'relative', height: 54, borderRadius: 27, background: C.ink, color: C.paper, fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: -0.4, display: 'grid', placeItems: 'center', whiteSpace: 'nowrap'}}>{c.text}</div>
						</div>
					);
				})}
		</>
	);
};
