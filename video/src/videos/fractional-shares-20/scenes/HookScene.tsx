import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, shake, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FACTS} from '../facts';
import {Chip, ExampleTag, font, glow, L, LockIcon, useSec} from '../kit';

/**
 * HOOK — "Do you need a thousand dollars to start investing? No. … start with 1 dollar."
 * Frame 0: the whole question is on screen. "No." strikes the $1,000 and pops
 * the lock; "1 dollar" smash-cuts to a glowing $1 badge.
 */
export const HookScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const tNo = cue('L2', 'No');
	const tCut = cue('L3', '1', -0.08);

	const settle = sp(frame, fps, -2, 'bouncy');
	const hit = shake(frame, tNo, 18, sec(0.4));
	const strike = kf(frame, [tNo, tNo + sec(0.18)], [0, 1], E.out);
	const dim = kf(frame, [tNo + sec(0.25), tNo + sec(0.6)], [1, 0.42], E.out);
	const lockOpen = sp(frame, fps, tNo + sec(0.05), 'bouncy');
	const lockFade = kf(frame, [tNo + sec(0.5), tNo + sec(0.9)], [1, 0]);
	const after = frame >= tCut;
	const badge = sp(frame, fps, tCut, 'bouncy');
	const flash = kf(frame, [tCut, tCut + sec(0.18)], [0.22, 0]);
	const pulse = 1 + 0.035 * Math.sin(((frame - tCut) / fps) * 5.5);
	const bob = Math.sin((frame / fps) * 2.2) * 8;

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={after ? 960 : 400} glow={after ? 1.3 : 0.7} />
			{!after && (
				<>
					<div
						style={{
							position: 'absolute',
							left: L.left,
							width: L.width,
							top: L.headTop + 8,
							textAlign: 'center',
							transform: `translate(${hit.x}px, ${hit.y}px) scale(${1 + (1 - settle) * 0.12})`,
							transformOrigin: '50% 40%',
							fontWeight: 900,
							letterSpacing: -3,
							lineHeight: 0.98,
						}}
					>
						<div style={{fontSize: 100, color: P.ink, opacity: dim}}>NEED</div>
						<div style={{position: 'relative', display: 'inline-block', fontSize: 172, color: strike > 0.5 ? P.muted : P.accent, textShadow: strike > 0.5 ? 'none' : glow(0.45, 40)}}>
							${FACTS.myth.value.toLocaleString('en-US')}
							<div
								style={{
									position: 'absolute',
									left: -16,
									right: -16,
									top: '50%',
									height: 18,
									borderRadius: 9,
									background: P.danger,
									transformOrigin: '0 50%',
									transform: `translateY(-50%) rotate(-6deg) scaleX(${strike})`,
									boxShadow: '0 0 24px rgba(255,82,82,0.5)',
								}}
							/>
						</div>
						<div style={{fontSize: 100, color: P.ink, opacity: dim}}>TO INVEST?</div>
					</div>
					<div style={{position: 'absolute', left: L.left, width: L.width, top: 790 + bob, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, opacity: lockFade}}>
						<LockIcon size={250} open={lockOpen > 0.02 && frame >= tNo ? lockOpen : 0} color={frame >= tNo ? P.danger : P.muted} />
						<Chip size={30}>Minimum to start?</Chip>
					</div>
				</>
			)}
			{after && (
				<>
					<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 90, textAlign: 'center', fontSize: 118, fontWeight: 900, letterSpacing: -3, color: P.ink, transform: `scale(${0.9 + 0.1 * badge})`}}>
						START WITH
					</div>
					<div
						style={{
							position: 'absolute',
							left: L.cx - 240,
							top: 960 - 240,
							width: 480,
							height: 480,
							borderRadius: '50%',
							border: `8px solid ${P.accent}`,
							background: 'radial-gradient(circle at 50% 40%, rgba(0,230,118,0.30), rgba(0,230,118,0.06) 70%)',
							boxShadow: `${glow(0.55, 70)}, inset 0 0 60px rgba(0,230,118,0.25)`,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							transform: `scale(${badge * pulse})`,
						}}
					>
						<div style={{fontSize: 270, fontWeight: 900, color: P.ink, letterSpacing: -8, textShadow: glow(0.6, 30)}}>${FACTS.minimum.value}</div>
					</div>
					<ExampleTag at={tCut + sec(0.4)} style={{left: L.cx - 72, top: 1250}} />
					<AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />
				</>
			)}
			<Sfx at={0} name="thud" volume={0.35} />
			<Sfx at={tNo} name="stamp" volume={0.45} />
			<Sfx at={tCut} name="coin" volume={0.45} />
		</AbsoluteFill>
	);
};
