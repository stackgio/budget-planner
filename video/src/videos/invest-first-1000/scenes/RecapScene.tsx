import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, prog, sp} from '../../../story/lib/motion';
import {story} from '../../../story/theme';
import {ALLOCS, pct, TOTAL} from '../facts';
import {C, EmeraldBg, G, hexA, lerpRect, Slot, trackerRect, type Rect} from '../kit';

const GAP = 24;
const CW = (G.w - GAP) / 2;
const CH = 300;
const GY = 440;
const gridRect = (i: number): Rect => ({x: G.x + (i % 2) * (CW + GAP), y: GY + Math.floor(i / 2) * (CH + GAP), w: CW, h: CH});

/** RECAP — the four tracker chips expand into a 2x2 grid; the total locks at $1,000. */
export const RecapScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tTotal = cue('L10', '1,000', -0.05);
	const tReal = cue('L10', 'real', -0.1);
	const tCons = cue('L10', 'consistently', -0.1);
	const tDiff = cue('L10', 'difference', -0.2);

	const cells = ALLOCS.map((_, i) => sp(frame, fps, 16 + i * 4, {damping: 24, stiffness: 110, mass: 0.9}));
	const total = prog(frame, tTotal, Math.round(0.8 * fps), E.out);
	const badge = sp(frame, fps, tTotal - 4, {damping: 22, stiffness: 140, mass: 0.8});
	const real = sp(frame, fps, tReal, {damping: 24, stiffness: 170, mass: 0.7});
	const cons = sp(frame, fps, tCons, {damping: 24, stiffness: 170, mass: 0.7});
	const foot = prog(frame, Math.round(0.6 * fps), Math.round(0.4 * fps));
	const push = kf(frame, [tDiff, tDiff + 1.2 * fps], [1, 1.03], E.soft);

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<EmeraldBg glowY={800} glow={1 + 0.3 * total} />
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 45%'}}>
				{/* total badge */}
				<div style={{position: 'absolute', left: G.x, width: G.w, top: 296, display: 'flex', justifyContent: 'center', opacity: Math.min(1, badge * 1.4), transform: `scale(${0.75 + 0.25 * badge})`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '10px 34px 10px 30px', borderRadius: 99, background: C.emerald, boxShadow: `0 12px 50px ${hexA(C.emerald, 0.45)}`}}>
						<NumberCounter value={TOTAL * total} fontSize={70} color={C.bg} roll={total > 0.98 ? false : true} />
						<div style={{fontSize: 50, fontWeight: 900, color: C.bg, letterSpacing: 3}}>SPLIT</div>
					</div>
				</div>

				{ALLOCS.map((a, i) => (
					<Slot
						key={a.key}
						a={a}
						i={i}
						pctVal={pct(a)}
						rect={lerpRect(trackerRect(i), gridRect(i), cells[i])}
						s={{flip: 1, done: 1 - cells[i], active: 0.35 + 0.35 * total, amber: i === 3 ? 0.6 : 0}}
					/>
				))}

				{/* closing line */}
				<div style={{position: 'absolute', left: G.x, width: G.w, top: 1112, textAlign: 'center', lineHeight: 1.08}}>
					<div style={{fontSize: 80, fontWeight: 900, color: C.white, letterSpacing: -1.5, opacity: real, transform: `translateY(${(1 - real) * 30}px)`}}>
						Real <span style={{color: C.mint}}>head start.</span>
					</div>
					<div style={{fontSize: 80, fontWeight: 900, color: C.white, letterSpacing: -1.5, opacity: cons, transform: `translateY(${(1 - cons) * 30}px)`}}>
						Stay <span style={{color: C.mint}}>consistent.</span>
					</div>
				</div>
			</AbsoluteFill>

			{/* footer disclaimer — small, subtle, above the bottom UI zone */}
			<div style={{position: 'absolute', left: G.x, width: G.w, top: 1408, textAlign: 'center', fontSize: 28, fontWeight: 600, color: C.muted, letterSpacing: 0.5, opacity: foot * 0.9}}>
				My plan, not financial advice.
			</div>

			{/* soft, sparse SFX — kept well under the voice */}
			{/* swooshes: grid expands, lines land, total chimes */}
			<Sfx at={14} name="whoosh" volume={0.3} />
			<Sfx at={tReal - 4} name="whoosh-soft" volume={0.2} />
			<Sfx at={tCons - 4} name="whoosh-soft" volume={0.2} />
			<Sfx at={tTotal + Math.round(0.7 * fps)} name="chime" volume={0.16} />
		</AbsoluteFill>
	);
};
