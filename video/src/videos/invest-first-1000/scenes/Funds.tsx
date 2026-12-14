import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useCues} from '../../../story/lib/cues';
import {E, prog, sp} from '../../../story/lib/motion';
import {C, hexA} from '../kit';
import {makeCardScene} from './CardScene';

/** deterministic pseudo-random */
const rnd = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/* VOO — 500 dots light up in a sweep on "500" */
const VooIllus: React.FC<{w: number; h: number}> = ({w, h}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const t = prog(frame, cue('L3', '500', -0.05), Math.round(0.9 * fps), E.out);
	const found = sp(frame, fps, cue('L3', 'foundation', -0.1), 'smooth');
	const cols = 50;
	const rows = 10;
	const dx = (w - 40) / cols;
	const dy = (h - 30) / rows;
	const dots: React.ReactNode[] = [];
	for (let c = 0; c < cols; c++)
		for (let r = 0; r < rows; r++) {
			const k = (c + r * 0.6) / (cols + rows * 0.6);
			const on = Math.max(0, Math.min(1, (t - k) * 12 + 1));
			dots.push(<circle key={`${c}-${r}`} cx={20 + dx * (c + 0.5)} cy={15 + dy * (r + 0.5)} r={4.2 + on * 0.6} fill={on > 0.01 ? hexA(C.mint, 0.25 + 0.75 * on) : 'rgba(255,255,255,0.10)'} />);
		}
	return (
		<svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
			{dots}
			{/* "foundation": a solid base slab grows under the grid */}
			<rect x={20} y={h - 10} width={(w - 40) * found} height={6} rx={3} fill={C.mint} />
		</svg>
	);
};

/* SCHD — a cash coin every 3 months, then the coins buy more shares */
const SchdIllus: React.FC<{w: number; h: number}> = ({w, h}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tEvery = cue('L5', 'every', -0.05);
	const tBuy = cue('L5', 'buy', -0.15);
	const x0 = 40;
	const x1 = 500;
	const ly = h * 0.42;
	const line = prog(frame, cue('L4', 'SCHD'), Math.round(0.6 * fps), E.out);
	const stackX = 610;
	const baseBlocks = 3;
	const months = [3, 6, 9, 12];
	const bought = months.map((_, k) => prog(frame, tBuy + k * 5, Math.round(0.45 * fps), E.inOut));
	return (
		<svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
			<line x1={x0} y1={ly} x2={x0 + (x1 - x0) * line} y2={ly} stroke="rgba(255,255,255,0.25)" strokeWidth={4} strokeLinecap="round" />
			{Array.from({length: 13}).map((_, m) => {
				const x = x0 + ((x1 - x0) * m) / 12;
				return <line key={m} x1={x} y1={ly - 8} x2={x} y2={ly + 8} stroke="rgba(255,255,255,0.22)" strokeWidth={3} opacity={line > m / 12 ? 1 : 0} />;
			})}
			{months.map((m, k) => {
				const x = x0 + ((x1 - x0) * m) / 12;
				const pop = sp(frame, fps, tEvery + k * Math.round(0.14 * fps), {damping: 22, stiffness: 140, mass: 0.8});
				const b = bought[k];
				// arc from the timeline into the share stack
				const tx = stackX + 50;
				const ty = h - 30 - (baseBlocks + k) * 22 - 11;
				const cx = x + (tx - x) * b;
				const cy = ly - 34 + (ty - (ly - 34)) * b - Math.sin(b * Math.PI) * 60;
				return (
					<g key={m}>
						<text x={x} y={ly + 46} fill={C.muted} fontSize={24} fontWeight={800} textAnchor="middle" opacity={line > 0.9 ? 1 : 0}>
							{m}
						</text>
						<g transform={`translate(${cx},${cy}) scale(${pop * (1 - b * 0.5)})`} opacity={1 - b * b}>
							<circle r={22} fill={C.emerald} stroke={C.mint} strokeWidth={3} />
							<text y={8} fill={C.bg} fontSize={24} fontWeight={900} textAnchor="middle">
								$
							</text>
						</g>
					</g>
				);
			})}
			<text x={x0} y={h - 14} fill={C.muted} fontSize={24} fontWeight={800} letterSpacing={2}>
				MONTHS
			</text>
			{/* share stack: grows as the cash is reinvested */}
			{Array.from({length: baseBlocks + 4}).map((_, k) => {
				const o = k < baseBlocks ? line : bought[k - baseBlocks];
				return <rect key={k} x={stackX} y={h - 30 - (k + 1) * 22} width={100} height={18} rx={5} fill={k < baseBlocks ? 'rgba(255,255,255,0.18)' : C.mint} opacity={o} />;
			})}
			<text x={stackX + 50} y={h - 4} fill={C.muted} fontSize={24} fontWeight={800} textAnchor="middle" letterSpacing={2}>
				SHARES
			</text>
		</svg>
	);
};

/* VGT — guessing between companies → all of them in one fund */
const Icon: React.FC<{k: number; color: string}> = ({k, color}) => {
	const kind = k % 3;
	if (kind === 0)
		return (
			<g stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round">
				<rect x={-18} y={-18} width={36} height={36} rx={6} />
				<rect x={-8} y={-8} width={16} height={16} rx={2} fill={color} />
				{[-10, 0, 10].map((p) => (
					<g key={p}>
						<line x1={p} y1={-26} x2={p} y2={-20} />
						<line x1={p} y1={20} x2={p} y2={26} />
						<line x1={-26} y1={p} x2={-20} y2={p} />
						<line x1={20} y1={p} x2={26} y2={p} />
					</g>
				))}
			</g>
		);
	if (kind === 1)
		return (
			<g stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
				<path d="M-10 -14 L-24 0 L-10 14" />
				<path d="M10 -14 L24 0 L10 14" />
				<path d="M5 -18 L-5 18" />
			</g>
		);
	return (
		<g stroke={color} strokeWidth={3.5} fill="none" strokeLinejoin="round">
			<rect x={-24} y={-17} width={48} height={30} rx={4} />
			<path d="M-10 22 H10 M0 13 V22" strokeLinecap="round" />
		</g>
	);
};
const VgtIllus: React.FC<{w: number; h: number}> = ({w, h}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tGuess = cue('L6', 'guess', -0.1);
	const tAll = cue('L7', 'chip', -0.1);
	const tOne = cue('L7', 'one', -0.1);
	const n = 6;
	const gap = (w - 80) / n;
	const appear = (k: number) => sp(frame, fps, 6 + k * 3, {damping: 24, stiffness: 170, mass: 0.7});
	const guessing = frame >= tGuess && frame < tAll;
	const pick = guessing ? Math.floor(rnd(Math.floor((frame - tGuess) / Math.round(0.3 * fps))) * n) : -1;
	const allOn = (k: number) => sp(frame, fps, tAll + k * 3, {damping: 24, stiffness: 170, mass: 0.7});
	const wrap = sp(frame, fps, tOne, {damping: 22, stiffness: 140, mass: 0.8});
	const cy = h * 0.46;
	return (
		<svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}).map((_, k) => {
				const x = 40 + gap * (k + 0.5);
				const a = appear(k);
				const on = allOn(k);
				const hot = pick === k;
				const col = on > 0.5 ? C.mint : hot ? C.white : 'rgba(255,255,255,0.45)';
				return (
					<g key={k} transform={`translate(${x},${cy}) scale(${a * (hot ? 1.12 : 1)})`}>
						<rect x={-44} y={-44} width={88} height={88} rx={18} fill={on > 0.5 ? hexA(C.emerald, 0.18) : hot ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)'} stroke={on > 0.5 ? C.mint : hot ? C.white : 'rgba(255,255,255,0.16)'} strokeWidth={2.5} />
						<Icon k={k} color={col} />
						{hot && (
							<text y={-56} fill={C.white} fontSize={34} fontWeight={900} textAnchor="middle">
								?
							</text>
						)}
					</g>
				);
			})}
			{/* one fund: a bracket wraps every company */}
			<g opacity={wrap}>
				<rect x={28 + (1 - wrap) * 60} y={cy - 62} width={(w - 56) - (1 - wrap) * 120} height={124} rx={26} fill="none" stroke={C.mint} strokeWidth={4} strokeDasharray="0" />
				<rect x={w / 2 - 92} y={cy + 52} width={184} height={40} rx={20} fill={C.mint} />
				<text x={w / 2} y={cy + 81} fill={C.bg} fontSize={26} fontWeight={900} textAnchor="middle" letterSpacing={2}>
					1 FUND
				</text>
			</g>
		</svg>
	);
};

/* VXUS — a world of dots: the U.S. cluster vs thousands of companies elsewhere */
const VxusIllus: React.FC<{w: number; h: number}> = ({w, h}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tThousands = cue('L9', 'thousands', -0.05);
	const tOne = cue('L9', 'country', -0.35);
	const sweep = prog(frame, tThousands, Math.round(1.1 * fps), E.out);
	const oneCountry = sp(frame, fps, tOne, {damping: 24, stiffness: 170, mass: 0.7});
	const dots: React.ReactNode[] = [];
	const N = 420;
	// a simple "continent" field: dots inside a wide ellipse, U.S. cluster at the left
	for (let k = 0; k < N; k++) {
		const ang = rnd(k) * Math.PI * 2;
		const rad = Math.sqrt(rnd(k + 999));
		const x = w / 2 + Math.cos(ang) * rad * (w / 2 - 30);
		const y = h / 2 + Math.sin(ang) * rad * (h / 2 - 22);
		const us = Math.hypot((x - 150) / 95, (y - 70) / 45) < 1;
		const k01 = x / w;
		const on = us ? 0 : Math.max(0, Math.min(1, (sweep - k01 * 0.85) * 8));
		dots.push(
			<circle
				key={k}
				cx={x}
				cy={y}
				r={3.6}
				fill={us ? hexA(C.white, 0.35 + 0.4 * oneCountry) : on > 0 ? hexA(C.amber, 0.3 + 0.7 * on) : 'rgba(255,255,255,0.12)'}
			/>,
		);
	}
	return (
		<svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
			{dots}
			<g opacity={oneCountry}>
				<ellipse cx={150} cy={70} rx={104} ry={54} fill="none" stroke={C.white} strokeWidth={2.5} strokeDasharray="8 8" />
				<rect x={110} y={134} width={80} height={36} rx={18} fill={C.white} />
				<text x={150} y={160} fill={C.bg} fontSize={24} fontWeight={900} textAnchor="middle">
					U.S.
				</text>
			</g>
		</svg>
	);
};

export const VooScene = makeCardScene({
	i: 0,
	firstLine: 'L3',
	lastLine: 'L3',
	amountCue: ['L3', '400'],
	tickerCue: ['L3', 'VOO'],
	bullets: [
		{text: '500 big U.S. companies', cue: ['L3', '500']},
		{text: 'Solid U.S. foundation out of the gate', cue: ['L3', 'solid']},
	],
	Illus: VooIllus,
});

export const SchdScene = makeCardScene({
	i: 1,
	firstLine: 'L4',
	lastLine: 'L5',
	amountCue: ['L4', '200'],
	tickerCue: ['L4', 'SCHD'],
	bullets: [
		{text: 'Pays cash every 3 months', cue: ['L5', 'pays']},
		{text: 'Reinvest dividends to buy more', cue: ['L5', 'use']},
	],
	Illus: SchdIllus,
});

export const VgtScene = makeCardScene({
	i: 2,
	firstLine: 'L6',
	lastLine: 'L7',
	amountCue: ['L7', '200'],
	tickerCue: ['L7', 'VGT'],
	bullets: [
		{text: 'Tech growth without picking 1 winner', cue: ['L6', 'guess']},
		{text: 'Chipmakers & software in one fund', cue: ['L7', 'chip']},
	],
	Illus: VgtIllus,
});

export const VxusScene = makeCardScene({
	i: 3,
	firstLine: 'L8',
	lastLine: 'L9',
	amountCue: ['L9', '200'],
	tickerCue: ['L9', 'VXUS'],
	bullets: [
		{text: 'Thousands of companies outside the U.S.', cue: ['L9', 'thousands']},
		{text: 'Not betting on just one country', cue: ['L9', 'betting']},
	],
	Illus: VxusIllus,
	tease: true,
});
