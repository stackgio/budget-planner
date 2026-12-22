import React from 'react';
import {Img, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Icon, Paper, fit, usePop} from '../components/ui';
import type {Bucket, VisualOf} from '../lib/schema';
import {ease} from '../lib/shelf';
import {C, FONT, FPS, zone} from '../lib/theme';

const centre: React.CSSProperties = {position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'};
const bare = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** `still` = already on screen at frame 0, so the hook reads before anything moves. */
export const Headline: React.FC<{v: Pick<VisualOf<'headline'>, 'text' | 'accent' | 'strike'>; start: number; still?: boolean}> = ({v, start, still}) => {
	const pop = usePop();
	const sec = useCurrentFrame() / FPS;
	const accent = new Set((v.accent ?? '').split(/\s+/).map(bare));
	const strike = new Set((v.strike ?? '').split(/\s+/).map(bare));
	const size = fit(v.text, zone.stage.width, 128, 3);
	return (
		<div style={centre}>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.035, lineHeight: 1.06, textAlign: 'center', color: C.ink, textWrap: 'balance'}}>
				{v.text.split(/\s+/).map((w, i) => {
					const p = still ? 1 : pop(start + i * 0.05);
					const hot = accent.has(bare(w)) && bare(w);
					const cut = strike.has(bare(w)) && bare(w);
					return (
						<React.Fragment key={i}>
							<span style={{display: 'inline-block', position: 'relative', transform: `translateY(${(1 - p) * 40}px)`, opacity: Math.min(1, p * 1.5), color: hot ? C.accent : cut ? C.danger : undefined}}>
								{w}
								{cut && <span style={{position: 'absolute', left: '-3%', top: '52%', height: size * 0.1, width: `${106 * ease((sec - start - 0.5) / 0.3)}%`, background: C.danger, borderRadius: 99}} />}
							</span>{' '}
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};

export const Card: React.FC<{v: VisualOf<'card'>; start: number}> = ({v, start}) => {
	const p = usePop()(start);
	return (
		<div style={{...centre, transform: `translateY(${(1 - p) * 120}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 2)}}>
			<Paper rotate={-1.2 * p} tape={v.color ?? C.gold} style={{width: 760, display: 'flex', gap: 36, alignItems: 'center'}}>
				{v.image && <Img src={staticFile(`generated/${v.image}`)} style={{flex: 'none', width: 240, height: 240, borderRadius: 16, objectFit: 'cover'}} />}
				{v.icon && !v.image && (
					<div style={{flex: 'none', width: 176, height: 176, borderRadius: 88, background: `${v.color ?? C.gold}33`, display: 'grid', placeItems: 'center'}}>
						<Icon name={v.icon} size={116} />
					</div>
				)}
				<div style={{minWidth: 0}}>
					{v.tag && <div style={{fontWeight: 700, fontSize: 28, color: C.muted, marginBottom: 6}}>{v.tag}</div>}
					<div style={{fontWeight: 900, fontSize: fit(v.title, v.image ? 380 : v.icon ? 440 : 650, 68, 2), letterSpacing: -1.8, lineHeight: 1.05}}>{v.title}</div>
					{v.body && <div style={{fontWeight: 600, fontSize: 36, lineHeight: 1.3, color: C.body, marginTop: 14}}>{v.body}</div>}
				</div>
			</Paper>
		</div>
	);
};

export const Myth: React.FC<{v: VisualOf<'myth'>; start: number; strikeSec: number; truthSec: number}> = ({v, start, strikeSec, truthSec}) => {
	const sec = useCurrentFrame() / FPS;
	const pop = usePop();
	const p = pop(start);
	const t = pop(truthSec, 11);
	const s = ease((sec - strikeSec) / 0.35);
	return (
		<div style={{...centre, gap: 34}}>
			<div style={{transform: `scale(${p}) translateY(${(1 - t) * 60}px)`}}>
				<Paper tape={C.danger} style={{width: 760, textAlign: 'center'}}>
					<div style={{fontWeight: 700, fontSize: 30, color: C.danger, marginBottom: 8}}>Myth</div>
					<div style={{position: 'relative', display: 'inline-block', fontWeight: 900, fontSize: fit(v.myth, 640, 72), letterSpacing: -2, whiteSpace: 'nowrap', color: s > 0.5 ? C.muted : C.ink}}>
						{v.myth}
						<div style={{position: 'absolute', left: '-3%', top: '50%', width: `${106 * s}%`, height: 11, borderRadius: 6, background: C.danger, transform: 'rotate(-1.5deg)', transformOrigin: '0 50%'}} />
					</div>
				</Paper>
			</div>
			<div style={{transform: `scale(${t})`, height: t > 0 ? undefined : 0, background: C.accent, color: '#fff', borderRadius: 22, padding: '22px 40px', fontFamily: FONT, fontWeight: 900, fontSize: fit(v.truth, 700, 56), letterSpacing: -1.2, whiteSpace: 'nowrap'}}>{v.truth}</div>
		</div>
	);
};

export const Metaphor: React.FC<{v: VisualOf<'metaphor'>; start: number; rightSec: number}> = ({v, start, rightSec}) => {
	const pop = usePop();
	const tile = (side: {icon: string; label: string}, p: number, rot: number, tape: string) => (
		<div style={{transform: `translateY(${(1 - p) * 90}px) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 2)}}>
			<Paper rotate={rot} tape={tape} style={{width: 336, height: 356, padding: '54px 20px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly'}}>
				<Icon name={side.icon} size={150} />
				<div style={{fontWeight: 900, fontSize: fit(side.label, 290, 46, 2), letterSpacing: -1.2, lineHeight: 1.08}}>{side.label}</div>
			</Paper>
		</div>
	);
	return (
		<div style={{...centre, flexDirection: 'row', gap: 26}}>
			{tile(v.left, pop(start), -2, C.gold)}
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.ink, width: 60, textAlign: 'center', transform: `scale(${pop(rightSec - 0.1, 10)})`}}>{v.link}</div>
			{tile(v.right, pop(rightSec), 2, C.accent)}
		</div>
	);
};

export const Checklist: React.FC<{v: VisualOf<'checklist'>; start: number; itemSecs: number[]}> = ({v, start, itemSecs}) => {
	const pop = usePop();
	return (
		<div style={{...centre, transform: `scale(${0.85 + 0.15 * pop(start)})`, opacity: Math.min(1, pop(start) * 2)}}>
			<Paper style={{width: 760, padding: '56px 52px 44px'}}>
				{v.title && <div style={{fontWeight: 700, fontSize: 34, color: C.muted, marginBottom: 20}}>{v.title}</div>}
				{v.items.map((it, i) => {
					const p = pop(itemSecs[i], 10);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: i ? 22 : 0}}>
							<div style={{flex: 'none', width: 62, height: 62, borderRadius: 16, border: `5px solid ${p > 0.1 ? C.accent : C.line}`, background: p > 0.1 ? C.accent : 'transparent', boxSizing: 'border-box', display: 'grid', placeItems: 'center', transform: `scale(${p > 0 ? 0.7 + 0.3 * p : 1})`}}>
								<svg width={36} height={36} viewBox="0 0 24 24" style={{opacity: p}}>
									<path d="M4 13l5 5L20 6" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
								</svg>
							</div>
							<div style={{fontWeight: 900, fontSize: fit(it.text, 560, 56), letterSpacing: -1.4, opacity: 0.3 + 0.7 * Math.min(1, p)}}>{it.text}</div>
						</div>
					);
				})}
			</Paper>
		</div>
	);
};

/** Two liquids sharing one glass tube; `steps` move the divider on spoken cues. */
export const Split: React.FC<{v: VisualOf<'split'>; start: number; steps: {sec: number; percent: number}[]; buckets: Bucket[]}> = ({v, start, steps, buckets}) => {
	const frame = useCurrentFrame();
	const sec = frame / FPS;
	const p = usePop()(start, 15);
	const L = buckets.find((b) => b.id === v.left)!;
	const R = buckets.find((b) => b.id === v.right)!;
	let pct = v.percent * ease((sec - start) / 0.9);
	if (sec - start < 0.9) pct += 50 * (1 - ease((sec - start) / 0.9)); // starts even, then settles
	for (const s of steps) pct += (s.percent - pct) * ease((sec - s.sec) / 1.1);
	const w = zone.stage.width;
	const h = 150;
	const x = (w * pct) / 100;
	let edge = `M0 0 L${x} 0 `;
	for (let i = 0; i <= 12; i++) edge += `L${(x + Math.sin(i * 0.9 + sec * 5) * 7).toFixed(1)} ${(h * i) / 12} `;
	const label = (b: Bucket, value: number, right?: boolean) => (
		<div style={{textAlign: right ? 'right' : 'left'}}>
			<div style={{fontWeight: 900, fontSize: 96, letterSpacing: -4, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{Math.round(value)}%</div>
			<div style={{fontWeight: 700, fontSize: 34, color: C.body, marginTop: 6}}>{b.label}</div>
		</div>
	);
	return (
		<div style={{...centre, fontFamily: FONT, color: C.ink, transform: `scale(${0.88 + 0.12 * p})`, opacity: Math.min(1, p * 2)}}>
			<div style={{width: w, display: 'flex', justifyContent: 'space-between', marginBottom: 26}}>
				{label(L, pct)}
				{label(R, 100 - Math.round(pct), true)}
			</div>
			<svg width={w} height={h} style={{overflow: 'visible'}}>
				<defs>
					<clipPath id="tube">
						<rect width={w} height={h} rx={h / 2} />
					</clipPath>
				</defs>
				<g clipPath="url(#tube)">
					<rect width={w} height={h} fill={R.color} />
					<path d={`${edge}L0 ${h} Z`} fill={L.color} />
					<rect x={50} y={22} width={w - 100} height={15} rx={7.5} fill="#fff" opacity={0.45} />
				</g>
				<rect width={w} height={h} rx={h / 2} fill="none" stroke={C.ink} strokeWidth={8} />
			</svg>
			{v.note && <div style={{marginTop: 28, fontWeight: 700, fontSize: 34, color: C.body}}>{v.note}</div>}
		</div>
	);
};

export const Broll: React.FC<{file: string; duration: number; start: number}> = ({file, duration, start}) => {
	const p = usePop()(start, 15);
	return (
		<div style={{...centre, transform: `scale(${0.9 + 0.1 * p}) rotate(${-1 * p}deg)`, opacity: Math.min(1, p * 2)}}>
			<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 28, overflow: 'hidden', border: `14px solid ${C.paper}`, boxSizing: 'border-box', boxShadow: `0 18px 44px ${C.shadow}`}}>
				<Sequence from={Math.round(start * FPS)} layout="none">
					<Loop durationInFrames={Math.max(1, Math.floor(duration * FPS))} layout="none">
						<OffthreadVideo muted src={staticFile(`broll/${file}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</Loop>
				</Sequence>
			</div>
		</div>
	);
};
