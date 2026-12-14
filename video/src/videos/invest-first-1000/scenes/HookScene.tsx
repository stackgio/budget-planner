import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, prog, sp} from '../../../story/lib/motion';
import {story} from '../../../story/theme';
import {ALLOCS, pct, TOTAL} from '../facts';
import {C, EmeraldBg, fmt$, G, hexA, lerpRect, Slot, slotW, trackerRect, WarnIcon, type Rect} from '../kit';
import {Header} from './CardScene';

const HOOK_SLOT_Y = 940;
const HOOK_SLOT_H = 250;
const hookRect = (i: number): Rect => ({x: G.x + i * (slotW + G.tracker.gap), y: HOOK_SLOT_Y, w: slotW, h: HOOK_SLOT_H});
/** the 40/20/20/20 bar under "$1,000" — each segment becomes a slot */
const barRect = (i: number): Rect => {
	const before = ALLOCS.slice(0, i).reduce((s, a) => s + a.amount, 0);
	return {x: G.x + (G.w * before) / TOTAL, y: 860, w: (G.w * ALLOCS[i].amount) / TOTAL - 6, h: 28};
};

/**
 * HOOK — readable on frame 0. "$1,000" cracks into 4 allocation slots by ~2.4s,
 * three slots flip to their tickers on "where every dollar goes", #4 stays locked.
 * Viewer feels: "I want to see #4."
 */
export const HookScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();

	const tSplit = cue('L1', '1,000', -0.05); // ≈1.85s
	const tSlots = tSplit + Math.round(0.22 * fps);
	const tFlip = cue('L1', 'where', -0.05); // ≈3.3s
	const tFour = cue('L2', 'four', -0.1);
	const tBeg = cue('L2', 'beginners', -0.05);
	const tSkip = cue('L2', 'skip');
	const tDock = cue('L2', undefined, 0.04, 'end');
	const dockDur = Math.round(0.3 * fps);

	const settle = kf(frame, [0, 0.4 * fps], [1.04, 1], E.out);
	const bar = prog(frame, tSplit, Math.round(0.2 * fps), E.out);
	const dock = prog(frame, tDock, dockDur, E.inOut);
	const heroDim = kf(frame, [tSplit, tSlots + 0.3 * fps], [1, 0.32], E.out);
	const heroGlow = Math.max(0, 1 - Math.abs(frame - tSplit) / (0.5 * fps));
	const four = sp(frame, fps, tFour, 'bouncy');
	const shake = frame >= tSkip ? Math.sin((frame - tSkip) * 1.9) * 12 * Math.max(0, 1 - (frame - tSkip) / (0.45 * fps)) : 0;
	const badgePulse = 1 + 0.06 * Math.max(0, 1 - Math.abs(frame - tBeg) / (0.25 * fps));
	const topOut = dock; // title + badge leave as the slots dock

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<EmeraldBg glowY={kf(frame, [tFour, tFour + 0.4 * fps], [620, 1020])} glowX={kf(frame, [tFour, tFour + 0.4 * fps], [540, 780])} amber={four * 0.8 * (1 - dock)} />

			{/* title block — on screen from frame 0 */}
			<div style={{position: 'absolute', left: G.x, width: G.w, top: 296, opacity: 1 - topOut, transform: `translateY(${-topOut * 80}px) scale(${settle})`, transformOrigin: '50% 0%', textAlign: 'center'}}>
				<div style={{fontSize: 84, fontWeight: 900, color: C.white, letterSpacing: -1.5, lineHeight: 1.04}}>HOW TO INVEST</div>
				<div style={{fontSize: 84, fontWeight: 900, color: C.white, letterSpacing: -1.5, lineHeight: 1.04}}>YOUR FIRST</div>
				<div
					style={{
						fontSize: 230,
						fontWeight: 900,
						color: C.mint,
						letterSpacing: -8,
						lineHeight: 1,
						marginTop: 4,
						opacity: heroDim,
						textShadow: `0 0 ${40 + 60 * heroGlow}px ${hexA(C.emerald, 0.35 + 0.4 * heroGlow)}`,
					}}
				>
					{fmt$(TOTAL)}
				</div>
			</div>

			{/* tease badge — directly under the hook */}
			<div style={{position: 'absolute', left: G.x, width: G.w, top: 734, display: 'flex', justifyContent: 'center', opacity: 1 - topOut, transform: `translateY(${topOut * 40}px) scale(${badgePulse})`}}>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 16,
						padding: '16px 30px',
						borderRadius: 99,
						background: hexA(C.amber, 0.12 + 0.2 * four),
						border: `2px solid ${hexA(C.amber, 0.6 + 0.4 * four)}`,
						color: C.amber,
						fontSize: 36,
						fontWeight: 900,
						letterSpacing: 1.5,
						boxShadow: `0 0 ${50 * four}px ${hexA(C.amber, 0.35)}`,
					}}
				>
					<WarnIcon size={38} />
					#4 IS THE ONE BEGINNERS SKIP
				</div>
			</div>

			{/* the split bar → slots → tracker */}
			{ALLOCS.map((a, i) => {
				const s = sp(frame, fps, tSlots + i * 2, {damping: 14, stiffness: 190, mass: 0.75});
				const r0 = barRect(i);
				const r1 = hookRect(i);
				let r = lerpRect(r0, r1, s);
				r = lerpRect(r, trackerRect(i), dock);
				const flip = sp(frame, fps, tFlip + i * Math.round(0.11 * fps), {damping: 15, stiffness: 160, mass: 0.7});
				const isFour = i === 3;
				const dimOthers = isFour ? 1 : 1 - 0.45 * four * (1 - dock);
				return (
					<div key={a.key} style={{opacity: (frame >= tSplit ? bar : 0) * dimOthers, transform: isFour ? `translateX(${shake}px)` : undefined}}>
						<Slot
							a={a}
							i={i}
							pctVal={pct(a)}
							rect={isFour ? grow(r, 1 + 0.07 * four * (1 - dock)) : r}
							s={{flip, locked: isFour ? 1 : 0, amber: isFour ? Math.max(four, 0.35 * flip) : 0, active: isFour ? four * (1 - dock) : 0, count: 1}}
						/>
					</div>
				);
			})}

			<Header step={0} done={0} o={dock} />

			<Sfx at={tSplit} name="whoosh" volume={0.3} />
			<Sfx at={tSlots + 4} name="pop" volume={0.28} />
			<Sfx at={tFlip} name="card" volume={0.3} />
			<Sfx at={tFlip + Math.round(0.22 * fps)} name="card" volume={0.24} />
			<Sfx at={tFour} name="pop" volume={0.3} />
			<Sfx at={tSkip} name="stamp" volume={0.32} />
		</AbsoluteFill>
	);
};

const grow = (r: Rect, k: number): Rect => ({x: r.x - (r.w * (k - 1)) / 2, y: r.y - (r.h * (k - 1)) / 2, w: r.w * k, h: r.h * k});
