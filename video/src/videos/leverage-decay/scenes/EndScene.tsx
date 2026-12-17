import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EditorialBg} from '../../../story/components/Backgrounds';
import {BrandBug, Sfx} from '../../../story/components/Chrome';
import {KineticText} from '../../../story/components/KineticText';
import {Marcus} from '../../../story/components/Marcus';
import {useCues} from '../../../story/lib/cues';
import {E, kf, sp} from '../../../story/lib/motion';
import {editorial as P, story} from '../../../story/theme';

/**
 * END — the issuer's own words (DAILY), then the payoff: "Nobody took your money. The math did."
 * then the share prompt.
 */
export const EndScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tDaily = cue('L17', 'daily');
	const tNobody = cue('L18', 'nobody');
	const tMath = cue('L19', 'math');
	const tSend = cue('L20', 'send');

	const mark = kf(frame, [tDaily - 2, tDaily + 12], [0, 1], E.out);
	const cardOut = kf(frame, [tNobody - 8, tNobody + 6], [0, 1], E.in);
	const send = sp(frame, fps, tSend, 'bouncy');

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<EditorialBg />

			{/* quote card: verbatim from the issuer's fund page */}
			<div
				style={{
					position: 'absolute',
					left: story.safe.left,
					right: story.safe.left,
					top: 280,
					background: P.paper,
					borderRadius: 30,
					boxShadow: `0 24px 50px ${P.shadow}`,
					padding: '40px 44px',
					opacity: 1 - cardOut,
					transform: `translateY(${-cardOut * 80}px)`,
				}}
			>
				<div style={{fontSize: 28, fontWeight: 900, letterSpacing: 4, color: P.muted}}>THE FUND'S OWN PAGE</div>
				<div style={{fontSize: 58, fontWeight: 800, color: P.ink, lineHeight: 1.18, marginTop: 22}}>
					“TQQQ seeks… three times (3x) the{' '}
					<span style={{position: 'relative', display: 'inline-block', color: P.accentDeep, fontWeight: 900}}>
						<span style={{position: 'absolute', left: -6, right: -6, bottom: 4, height: '42%', background: P.accentSoft, transformOrigin: '0 50%', transform: `scaleX(${mark})`, borderRadius: 6}} />
						<span style={{position: 'relative'}}>daily</span>
					</span>{' '}
					performance of the Nasdaq-100.”
				</div>
				<div style={{fontSize: 26, fontWeight: 700, color: P.muted, marginTop: 22}}>— ProShares, TQQQ fund page</div>
			</div>

			{/* payoff */}
			<div style={{position: 'absolute', left: story.safe.left, right: story.safe.left, top: 330}}>
				<KineticText text="NOBODY TOOK YOUR MONEY." at={tNobody} mode="rise" fontSize={100} color={P.ink} stagger={3} />
			</div>
			<div style={{position: 'absolute', left: story.safe.left, right: story.safe.left, top: 600}}>
				<KineticText text="THE MATH DID." at={tMath - 2} mode="slam" fontSize={150} color={P.ink} colors={{MATH: P.danger}} />
			</div>

			<div
				style={{
					position: 'absolute',
					left: story.safe.left,
					top: 900,
					background: P.ink,
					color: P.bg,
					fontSize: 40,
					fontWeight: 900,
					letterSpacing: 2,
					padding: '16px 26px',
					borderRadius: 18,
					opacity: Math.min(1, send * 1.4),
					transform: `scale(${0.7 + 0.3 * send})`,
					transformOrigin: '0 50%',
				}}
			>
				SEND TO A TQQQ FRIEND →
			</div>

			<Marcus
				x={890}
				y={story.ground}
				scale={1.0}
				facing={-1}
				seed={7}
				track={[
					{at: 0, pose: 'think', face: 'curious'},
					{at: tDaily, pose: 'point', face: 'focused'},
					{at: tMath, pose: 'shrug', face: 'smug'},
					{at: tSend, pose: 'present', face: 'happy'},
				]}
			/>
			<BrandBug palette={P} style={{position: 'absolute', left: story.safe.left, top: story.safe.top}} opacity={frame > tSend ? 0.75 : 0} />
			<Sfx at={tMath - 2} name="stamp" volume={0.45} />
			<Sfx at={tSend} name="pop" volume={0.3} />
		</AbsoluteFill>
	);
};
