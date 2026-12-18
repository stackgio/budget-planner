import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {BrandBug, Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {kf, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FACTS} from '../facts';
import {BookmarkIcon, Chip, font, glow, L, useSec} from '../kit';

/** "Save this so you actually set up that first 20 dollar transfer this week, and follow…" */
export const CtaScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const tSave = cue('L13', 'Save', -0.05);
	const tFirst = cue('L13', 'first', -0.05);
	const tFollow = cue('L13', 'follow', -0.05);

	const slam = sp(frame, fps, sec(0.15), 'heavy');
	const sub = sp(frame, fps, sec(0.5), 'bouncy');
	const bm = sp(frame, fps, sec(0.3), 'bouncy');
	const bmFill = kf(frame, [tSave, tSave + sec(0.35)], [0, 1]);
	const bounce = Math.abs(Math.sin(((frame - sec(0.3)) / fps) * 2.6)) * -26;
	const line = sp(frame, fps, sec(0.7), 'snappy');
	const first = sp(frame, fps, tFirst, 'bouncy');
	const follow = sp(frame, fps, tFollow, 'bouncy');
	const showFollow = frame >= tFollow;

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={900} glow={0.6 + bmFill * 0.5} />
			<div
				style={{
					position: 'absolute',
					left: L.left,
					width: L.width,
					top: L.headTop + 20,
					textAlign: 'center',
					fontSize: 136,
					fontWeight: 900,
					letterSpacing: -4,
					lineHeight: 0.96,
					color: P.ink,
					transform: `scale(${1 + (1 - slam) * 0.4})`,
					opacity: Math.min(1, slam * 2),
					filter: slam < 0.6 ? `blur(${(0.6 - slam) * 12}px)` : undefined,
				}}
			>
				STOP
				<br />
				WAITING.
			</div>
			<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 310, textAlign: 'center', fontSize: 54, whiteSpace: 'nowrap', fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05, color: P.accent, textShadow: glow(0.4, 30), opacity: Math.min(1, sub * 1.5), transform: `translateY(${(1 - sub) * 30}px)`}}>
				START WITH ${FACTS.weekly.value} THIS WEEK.
			</div>

			<div style={{position: 'absolute', left: L.cx - 100, top: 740, transform: `translateY(${frame > sec(0.3) ? bounce : 0}px) scale(${bm})`, filter: bmFill > 0.5 ? `drop-shadow(0 0 30px rgba(0,230,118,0.55))` : undefined}}>
				<BookmarkIcon size={200} fill={bmFill} />
			</div>
			<div style={{position: 'absolute', left: L.left, width: L.width, top: 1050, textAlign: 'center', fontSize: 38, fontWeight: 900, letterSpacing: 4, color: P.ink, opacity: line, transform: `translateY(${(1 - line) * 20}px)`}}>
				SAVE FOR LATER <span style={{color: P.accent}}>•</span> FOLLOW FOR MORE
			</div>
			<div style={{position: 'absolute', left: L.left, width: L.width, top: 1150, display: 'flex', justifyContent: 'center'}}>
				{!showFollow ? (
					<div style={{opacity: frame < tFirst ? 0 : Math.min(1, first * 2), transform: `scale(${0.5 + 0.5 * first})`}}>
						<Chip tone="accent" size={34}>
							1st ${FACTS.weekly.value} transfer → this week
						</Chip>
					</div>
				) : (
					<div
						style={{
							padding: '20px 54px',
							borderRadius: 999,
							background: P.accent,
							color: P.bg,
							fontSize: 46,
							fontWeight: 900,
							letterSpacing: 2,
							boxShadow: glow(0.5, 40),
							transform: `scale(${0.5 + 0.5 * follow})`,
						}}
					>
						+ FOLLOW
					</div>
				)}
			</div>
			<BrandBug palette={P} opacity={0.75} style={{left: L.cx - 150, top: 1300}} />
			<Sfx at={sec(0.15)} name="thud" volume={0.4} />
			<Sfx at={tSave} name="pop" volume={0.4} />
			<Sfx at={tFirst} name="coin" volume={0.35} />
			<Sfx at={tFollow} name="click" volume={0.4} />
		</AbsoluteFill>
	);
};
