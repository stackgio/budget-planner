import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CinematicBg} from '../../../story/components/Backgrounds';
import {Sfx} from '../../../story/components/Chrome';
import {KineticText} from '../../../story/components/KineticText';
import {Marcus} from '../../../story/components/Marcus';
import {useCues} from '../../../story/lib/cues';
import {E, kf, shake, sp} from '../../../story/lib/motion';
import {cinematic as P, story} from '../../../story/theme';
import {FACTS} from '../facts';

/**
 * EXPECT — "It's a 3x leveraged ETF, like TQQQ, so you'd expect 3x the loss, about 7.5%.
 * But these funds reset every single day."
 * Viewer learns: the intuitive math, then sees it crossed out.
 */
export const ExpectScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tTicker = cue('L4', 'TQQQ');
	const tExpect = cue('L4', 'expect');
	const t75 = cue('L4', '7.5%');
	const tReset = cue('L5', 'reset');
	const tDay = cue('L5', 'day');

	const tick = sp(frame, fps, tTicker - 4, 'bouncy');
	const eqA = sp(frame, fps, tExpect, 'snappy');
	const eqB = sp(frame, fps, t75 - 3, 'bouncy');
	const strike = kf(frame, [tReset - 2, tReset + 10], [0, 1], E.out);
	const stamp = sp(frame, fps, tReset + 4, 'heavy');
	const hit = shake(frame, tReset + 6, 8, 14);
	const said = Number(Math.abs(FACTS.endMarketPct.value).toFixed(1)); // 2.5, as spoken
	const naive = (said * FACTS.lev.value).toFixed(1); // 7.5, as spoken

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<CinematicBg lightX={420} lightY={520} />
			<div style={{position: 'absolute', left: story.safe.left, top: story.safe.top + 30, fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted}}>
				3x LEVERAGED ETF
			</div>

			{/* ticker chip */}
			<div
				style={{
					position: 'absolute',
					left: story.safe.left,
					top: 270,
					display: 'flex',
					alignItems: 'center',
					gap: 22,
					opacity: Math.min(1, tick * 1.4),
					transform: `translateY(${(1 - tick) * 40}px)`,
				}}
			>
				<div style={{fontSize: 150, fontWeight: 900, letterSpacing: -4, color: P.ink}}>TQQQ</div>
				<div style={{background: P.gold, color: '#111', fontSize: 56, fontWeight: 900, padding: '6px 20px', borderRadius: 16, transform: `rotate(-6deg) scale(${tick})`}}>3x</div>
			</div>

			{/* the naive equation */}
			<div style={{position: 'absolute', left: story.safe.left, top: 560, transform: `translate(${hit.x}px, ${hit.y}px)`}}>
				<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted, opacity: eqA, marginBottom: 14}}>WHAT YOU'D EXPECT</div>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 22, fontSize: 112, fontWeight: 900, color: P.body, letterSpacing: -3, position: 'relative'}}>
					<span style={{opacity: eqA, transform: `translateY(${(1 - eqA) * 30}px)`, display: 'inline-block'}}>{FACTS.lev.value} × {said}%</span>
					<span style={{opacity: eqB, transform: `scale(${0.7 + 0.3 * eqB})`, display: 'inline-block', color: P.gold}}>= {naive}%</span>
					<div style={{position: 'absolute', left: -10, top: '52%', height: 12, borderRadius: 6, width: `${strike * 104}%`, background: P.danger}} />
				</div>
			</div>

			{/* the reason */}
			<div
				style={{
					position: 'absolute',
					left: story.safe.left + 20,
					top: 860,
					border: `8px solid ${P.danger}`,
					color: P.danger,
					fontSize: 96,
					fontWeight: 900,
					letterSpacing: 2,
					padding: '10px 30px',
					borderRadius: 20,
					opacity: Math.min(1, stamp * 2),
					transform: `rotate(-7deg) scale(${1.6 - 0.6 * stamp})`,
					transformOrigin: '30% 50%',
				}}
			>
				RESETS DAILY
			</div>
			<div style={{position: 'absolute', left: story.safe.left + 30, top: 1060}}>
				<KineticText text="EVERY. SINGLE. DAY." at={tDay - 8} mode="pop" fontSize={54} color={P.ink} stagger={4} />
			</div>

			<Marcus
				x={860}
				y={story.ground}
				scale={0.95}
				facing={-1}
				seed={5}
				onDark
				track={[
					{at: 0, pose: 'think', face: 'curious'},
					{at: t75, pose: 'shrug', face: 'smug'},
					{at: tReset + 4, pose: 'flinch', face: 'shock', spring: 'bouncy'},
					{at: tDay + 10, pose: 'worried', face: 'worried'},
				]}
			/>
			<Sfx at={tTicker - 4} name="pop" volume={0.3} />
			<Sfx at={tReset + 4} name="stamp" volume={0.5} />
		</AbsoluteFill>
	);
};
