import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../story/components/Chrome';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {useCues} from '../../../story/lib/cues';
import {arc, kf, mix, sp} from '../../../story/lib/motion';
import {story} from '../../../story/theme';
import {CARD_COPY, FACTS} from '../facts';
import {Bg, Check, COL_W, CX, glass, Label, P, SAFE} from '../ui';

const FUNDS = FACTS.funds;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---- layout -------------------------------------------------------------
const TILE_W = 196;
const TILE_GAP = (COL_W - 4 * TILE_W) / 3;
const tileX = (i: number) => SAFE.left + i * (TILE_W + TILE_GAP);
const HOOK_TILE = {y: 960, h: 300};
const STRIP_TILE = {y: 418, h: 124};
const CARD = {x: SAFE.left, y: 640, w: COL_W, h: 800};

type CardTiming = {enter: number; flip: number; exit: number; amt: number; bullets: number[]};

/**
 * HOOK → 4 CARD FLIPS, one continuous scene.
 * Frame 0: hook + tease badge + $100 readable. On "100" the $100 splits into four
 * face-down slots; the slots become a progress strip and each fund flips in as a card.
 */
export const Cards: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const s = (sec: number) => Math.round(sec * fps);

	// ---- cues (every motion beat is keyed to a spoken word) ----
	const tSplit = cue('L1', '100');
	const tCount = cue('L1', 'every');
	const tFour = cue('L2', 'four');
	const c1 = cue('L3', '40', -0.1);
	const c2 = cue('L4', '20', -0.1);
	const c3 = cue('L6', undefined, -0.1);
	const c4Back = cue('L8', undefined, -0.1);
	const c4 = cue('L9', undefined, -0.1);
	const cards: CardTiming[] = [
		{enter: c1 - s(0.22), flip: c1, exit: c2 - s(0.2), amt: cue('L3', '40'), bullets: [cue('L3', '500'), cue('L3', 'one')]},
		{enter: c2 - s(0.2), flip: c2, exit: c3 - s(0.2), amt: cue('L4', '20'), bullets: [cue('L5', 'pays'), cue('L5', 'use')]},
		{enter: c3 - s(0.2), flip: c3, exit: c4Back - s(0.2), amt: cue('L6', '20'), bullets: [cue('L6', 'guess'), cue('L7', 'chip')]},
		{enter: c4Back - s(0.2), flip: c4, exit: Infinity, amt: cue('L9', '20'), bullets: [cue('L9', 'thousands'), cue('L9', 'betting')]},
	];

	// hook → strip layout
	const toStrip = sp(frame, fps, cards[0].enter - s(0.15), 'smooth');
	const invested = cards.reduce((sum, c, i) => sum + FUNDS[i].amount * Math.min(1, sp(frame, fps, c.amt, 'heavy')), 0);
	const active = cards.reduce((a, c, i) => (frame >= c.enter ? i : a), -1);

	// ---- title: full hook → compact header ----
	const titleScale = mix(1, 0.5, toStrip);
	const titlePop = sp(frame, fps, -s(0.25), 'bouncy');

	// ---- tease badge ----
	const badgeIn = sp(frame, fps, -s(0.1), 'snappy');
	const badgeBump = Math.sin(clamp01((frame - tFour) / s(0.35)) * Math.PI) * sp(frame, fps, tFour, 'snappy');
	const badgeOut = sp(frame, fps, cards[0].enter - s(0.2), 'snappy');

	// ---- $100 ----
	const split = sp(frame, fps, tSplit, 'heavy');
	const hundredY = mix(770, 790, split);

	return (
		<AbsoluteFill style={{fontFamily: story.font, color: P.ink}}>
			<Bg glowY={mix(900, 1040, toStrip)} glow={1 + 0.3 * sp(frame, fps, cards[3].flip, 'smooth')} />

			{/* MARKER sequences (visible in Remotion Studio timeline) */}
			<Sequence name="B02 split" from={tSplit} durationInFrames={1} layout="none"><></></Sequence>
			<Sequence name="B04 #4 tease" from={tFour} durationInFrames={1} layout="none"><></></Sequence>
			{cards.map((c, i) => (
				<Sequence key={i} name={`CARD ${i + 1} ${FUNDS[i].ticker}`} from={Math.max(0, c.enter)} durationInFrames={1} layout="none"><></></Sequence>
			))}

			{/* TITLE */}
			<div
				style={{
					position: 'absolute', left: SAFE.left, width: COL_W, top: SAFE.top + 16,
					transform: `scale(${titleScale * mix(0.96, 1, titlePop)})`, transformOrigin: `${COL_W / 2}px 0px`,
					textAlign: 'center', fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: -2.5,
				}}
			>
				<div>HOW TO INVEST</div>
				<div>
					YOUR FIRST <span style={{color: P.accent}}>$100</span>
				</div>
			</div>

			{/* TEASE BADGE */}
			<div
				style={{
					position: 'absolute', left: SAFE.left, width: COL_W, top: 510, display: 'flex', justifyContent: 'center',
					opacity: badgeIn * (1 - badgeOut), transform: `translateY(${(1 - badgeIn) * 20 - badgeOut * 40}px) scale(${1 + 0.07 * badgeBump})`,
				}}
			>
				<div
					style={{
						display: 'flex', alignItems: 'center', gap: 14, padding: '16px 30px', borderRadius: 999,
						background: `rgba(245,184,61,${0.1 + 0.12 * badgeBump})`, border: `2px solid rgba(245,184,61,${0.55 + 0.4 * badgeBump})`,
						fontSize: 36, fontWeight: 900, letterSpacing: 1, color: '#FFE2A3',
					}}
				>
					<span style={{fontSize: 34}}>⚠️</span>#4 IS THE ONE BEGINNERS SKIP
				</div>
			</div>

			{/* $100 → splits; then becomes the INVESTED counter */}
			<div
				style={{
					position: 'absolute', left: SAFE.left, width: COL_W, top: hundredY - 140, display: 'flex', flexDirection: 'column', alignItems: 'center',
					opacity: 1 - toStrip, transform: `scale(${mix(1, 0.5, split)})`, transformOrigin: '50% 140px',
				}}
			>
				<div style={{fontSize: 260, fontWeight: 900, letterSpacing: -10, lineHeight: 1, color: P.ink, textShadow: '0 0 60px rgba(16,185,129,0.35)'}}>
					$<span style={{color: P.accent}}>100</span>
				</div>
			</div>
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 880, textAlign: 'center', opacity: kf(frame, [tSplit + s(0.25), tSplit + s(0.5)], [0, 1]) * (1 - toStrip)}}>
				<Label size={28} color={P.muted}>split 4 ways</Label>
			</div>
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 562, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14, opacity: toStrip}}>
				<Label size={26}>invested</Label>
				<NumberCounter value={invested} fontSize={40} color={P.accent} roll={false} />
				<span style={{fontSize: 40, fontWeight: 900, color: P.muted}}>/ $100</span>
			</div>

			{/* empty slot outlines (frame 0) — the split fills them */}
			{FUNDS.map((f, i) => (
				<div key={`ghost${i}`} style={{position: 'absolute', left: tileX(i), top: HOOK_TILE.y, width: TILE_W, height: HOOK_TILE.h, borderRadius: 28,
					border: '2px dashed rgba(52,211,153,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center',
					opacity: (1 - toStrip) * (1 - sp(frame, fps, tSplit + i * s(0.06) + s(0.2), 'snappy'))}}>
					<span style={{fontSize: 34, fontWeight: 900, color: 'rgba(52,211,153,0.4)'}}>#{i + 1}</span>
				</div>
			))}

			{/* SLOTS / STRIP */}
			{FUNDS.map((f, i) => {
				const appear = sp(frame, fps, tSplit + i * s(0.06), 'bouncy');
				const from: [number, number] = [CX, 770];
				const hookCenter: [number, number] = [tileX(i) + TILE_W / 2, HOOK_TILE.y + HOOK_TILE.h / 2];
				const [ax, ay] = arc(Math.min(1, appear), from, hookCenter, 120);
				const y = mix(ay - HOOK_TILE.h / 2, STRIP_TILE.y, toStrip);
				const x = mix(ax - TILE_W / 2, tileX(i), toStrip);
				const h = mix(HOOK_TILE.h, STRIP_TILE.h, toStrip);
				const count = Math.min(1, sp(frame, fps, tCount + i * s(0.08), 'heavy'));
				const flagged = i === 3 ? sp(frame, fps, tFour, 'bouncy') : 0;
				const bump = i === 3 ? Math.sin(clamp01((frame - tFour) / s(0.4)) * Math.PI) : 0;
				const revealed = frame >= cards[i].flip + s(0.15);
				const isActive = active === i;
				const fill = sp(frame, fps, cards[i].amt, 'heavy');
				const hi = toStrip > 0.5 ? (isActive ? 1 : 0) : flagged * 0.8;
				return (
					<div
						key={f.ticker}
						style={{
							position: 'absolute', left: x, top: y, width: TILE_W, height: h, ...glass(hi),
							borderRadius: mix(28, 22, toStrip), overflow: 'hidden',
							borderColor: i === 3 && toStrip < 0.5 ? `rgba(245,184,61,${0.25 + 0.7 * flagged})` : undefined,
							opacity: Math.min(1, appear * 2) * (toStrip > 0.5 && !isActive && !revealed ? 0.55 : 1),
							transform: `scale(${(0.4 + 0.6 * Math.min(1, appear)) * (1 + 0.08 * bump)}) rotate(${i === 3 ? bump * -3 : 0}deg)`,
						}}
					>
						{/* hook content */}
						<div style={{position: 'absolute', inset: 0, padding: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', opacity: 1 - toStrip * 2}}>
							<Label size={26} color={i === 3 && flagged > 0.5 ? P.gold : P.muted} style={{letterSpacing: 3}}>
								{i === 3 && flagged > 0.5 ? '⚠️ #4' : `#${i + 1}`}
							</Label>
							<div style={{fontSize: 64, fontWeight: 900, color: 'rgba(255,255,255,0.22)'}}>?</div>
							<NumberCounter value={f.amount * count} fontSize={56} color={P.accent} roll={false} />
						</div>
						{/* strip content */}
						<div style={{position: 'absolute', inset: 0, padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, opacity: clamp01(toStrip * 2 - 1)}}>
							<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
								<span style={{fontSize: 24, fontWeight: 800, color: isActive ? P.accent : P.muted}}>#{i + 1}</span>
								<span style={{fontSize: 24, fontWeight: 800, color: P.muted}}>{f.pct}%</span>
							</div>
							<div style={{fontSize: 38, fontWeight: 900, letterSpacing: -1, color: revealed ? P.ink : 'rgba(255,255,255,0.25)'}}>{revealed ? f.ticker : '????'}</div>
						</div>
						{/* fill bar */}
						<div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${100 * fill}%`, background: P.accentDeep, opacity: toStrip}} />
					</div>
				);
			})}

			{/* CARDS */}
			<div style={{position: 'absolute', inset: 0, perspective: 2400}}>
				{cards.map((c, i) => (
					<FundCard key={i} i={i} t={c} />
				))}
			</div>

			{/* SFX — under the voice, never on top of a spoken number */}
			<Sfx at={tSplit} name="whoosh" volume={0.35} />
			<Sfx at={tFour} name="pop" volume={0.3} />
			{cards.map((c, i) => (
				<React.Fragment key={i}>
					<Sfx at={c.enter} name="whoosh-soft" volume={0.3} />
					<Sfx at={c.flip} name="card" volume={0.35} />
					{c.bullets.map((b, j) => (
						<Sfx key={j} at={b} name="click" volume={0.22} />
					))}
				</React.Fragment>
			))}
		</AbsoluteFill>
	);
};

const FundCard: React.FC<{i: number; t: CardTiming}> = ({i, t}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < t.enter - 1) return null;
	const f = FUNDS[i];
	const copy = CARD_COPY[i];
	const tease = i === 3;
	const enter = sp(frame, fps, t.enter, 'bouncy');
	const flip = sp(frame, fps, t.flip, {damping: 14, stiffness: 130, mass: 0.9});
	const out = Number.isFinite(t.exit) ? sp(frame, fps, t.exit, {damping: 20, stiffness: 160, mass: 0.8}) : 0;
	if (out > 0.999) return null;
	const rotY = 180 * (1 - flip) - 28 * out;
	const amount = f.amount * Math.min(1, sp(frame, fps, Math.min(t.amt, t.flip + Math.round(0.15 * fps)), 'heavy'));
	const amtPulse = Math.sin(clamp01((frame - t.amt) / (0.45 * fps)) * Math.PI);
	const hi = tease ? 0.6 + 0.4 * flip : 0.25;
	const face: React.CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', overflow: 'hidden', ...glass(hi)};
	return (
		<div
			style={{
				position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transformStyle: 'preserve-3d',
				opacity: Math.min(1, enter * 2.5),
				transform: `translateX(${-1250 * out}px) translateY(${(1 - enter) * 280}px) rotateZ(${-7 * out}deg) rotateY(${rotY}deg) scale(${0.88 + 0.12 * enter})`,
			}}
		>
			{/* BACK (face-down) */}
			<div style={{...face, transform: 'rotateY(180deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26,
				background: `repeating-linear-gradient(135deg, rgba(52,211,153,0.07) 0 2px, transparent 2px 26px), radial-gradient(circle at 50% 45%, rgba(16,185,129,0.28), rgba(9,13,11,0) 65%), ${P.paper}`,
				borderColor: tease ? 'rgba(245,184,61,0.9)' : undefined}}>
				<div style={{fontSize: 280, fontWeight: 900, letterSpacing: -12, color: tease ? P.gold : P.accent, lineHeight: 1}}>#{i + 1}</div>
				{tease ? (
					<div style={{textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.08, color: P.ink}}>
						<span style={{fontSize: 52}}>⚠️</span> THE ONE
						<br />
						<span style={{color: P.gold}}>MOST SKIP</span>
					</div>
				) : (
					<Label size={30} color={P.muted}>fund {i + 1} of 4</Label>
				)}
			</div>

			{/* FRONT */}
			<div style={{...face, padding: '46px 56px', display: 'flex', flexDirection: 'column'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					{tease ? (
						<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: P.gold}}>⚠️ THE ONE MOST SKIP</div>
					) : (
						<Label size={28}>fund {i + 1} of 4</Label>
					)}
					<div style={{padding: '8px 22px', borderRadius: 999, background: P.accentSoft, border: `2px solid ${P.accentDeep}`, fontSize: 32, fontWeight: 900, color: P.accent}}>
						{f.pct}%
					</div>
				</div>
				<div style={{fontSize: 190, fontWeight: 900, letterSpacing: -8, lineHeight: 1, marginTop: 34, color: P.ink}}>{f.ticker}</div>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14}}>
					<div style={{transform: `scale(${1 + 0.06 * amtPulse})`, transformOrigin: 'left center'}}>
						<NumberCounter value={amount} fontSize={118} color={P.accent} roll={false} />
					</div>
					<span style={{fontSize: 54, fontWeight: 800, color: P.muted}}>({f.pct}%)</span>
				</div>
				{/* share of the $100 */}
				<div style={{display: 'flex', gap: 8, marginTop: 26, height: 14}}>
					{FUNDS.map((g, j) => (
						<div key={j} style={{flex: g.pct, borderRadius: 7, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${100 * (j < i ? 1 : j === i ? clamp01(amount / f.amount) : 0)}%`, background: j === i ? P.accent : 'rgba(52,211,153,0.35)'}} />
						</div>
					))}
				</div>
				<div style={{marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 26}}>
					{copy.bullets.map((b, j) => {
						const a = sp(frame, fps, t.bullets[j], 'snappy');
						return (
							<div key={j} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: a, transform: `translateX(${(1 - a) * 50}px)`}}>
								<Check />
								<div style={{fontSize: 44, fontWeight: 700, lineHeight: 1.15, color: P.body, textWrap: 'balance'} as React.CSSProperties}>{b}</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
};

