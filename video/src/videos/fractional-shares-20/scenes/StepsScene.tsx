import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {CheckIcon, font, glow, L, Rise, useSec} from '../kit';

const STEPS = [
	{word: 'open', title: 'Open a brokerage', sub: 'with fractional shares'},
	{word: 'set', title: 'Set weekly auto-transfer', sub: '$20, every week'},
	{word: 'pick', title: 'Pick a broad index fund', sub: 'like an S&P 500 fund'},
];

/** "Just open a brokerage… set up a recurring weekly transfer, and pick a broad index fund…" */
export const StepsScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const ts = STEPS.map((s) => cue('L12', s.word, -0.12));
	const tEnd = cue('L12', 'started', 0);

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={980} glow={0.7} />
			<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 80, textAlign: 'center', fontSize: 112, fontWeight: 900, letterSpacing: -3, color: P.ink}}>
				<Rise at={sec(0.25)} spring="bouncy">
					<span style={{color: P.accent, textShadow: glow(0.4, 30)}}>3</span> STEPS TO START
				</Rise>
			</div>
			{STEPS.map((s, i) => {
				const p = sp(frame, fps, ts[i], 'bouncy');
				const doneAt = i < 2 ? ts[i + 1] : tEnd;
				const done = frame >= doneAt;
				const active = frame >= ts[i] && !done;
				const ck = sp(frame, fps, doneAt, 'bouncy');
				return (
					<div
						key={s.word}
						style={{
							position: 'absolute',
							left: L.left,
							width: L.width,
							top: 640 + i * 235,
							height: 205,
							borderRadius: 30,
							background: active ? 'linear-gradient(90deg, rgba(0,230,118,0.14), rgba(0,230,118,0.04))' : '#14181C',
							border: `3px solid ${active ? P.accent : done ? 'rgba(0,230,118,0.35)' : P.line}`,
							boxShadow: active ? glow(0.3, 40) : '0 16px 40px rgba(0,0,0,0.4)',
							display: 'flex',
							alignItems: 'center',
							gap: 30,
							padding: '0 34px',
							boxSizing: 'border-box',
							opacity: frame < ts[i] ? 0 : Math.min(1, p * 1.6),
							transform: `translateX(${(1 - p) * -260}px)`,
						}}
					>
						<div
							style={{
								width: 116,
								height: 116,
								flexShrink: 0,
								borderRadius: 26,
								background: P.accent,
								color: P.bg,
								fontSize: 58,
								fontWeight: 900,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							{done ? (
								<div style={{transform: `scale(${ck})`, display: 'flex'}}>
									<CheckIcon size={104} />
								</div>
							) : (
								i + 1
							)}
						</div>
						<div>
							<div style={{fontSize: 52, fontWeight: 900, color: P.ink, letterSpacing: -1, whiteSpace: 'nowrap'}}>{s.title}</div>
							<div style={{fontSize: 34, fontWeight: 700, color: P.muted, marginTop: 6}}>{s.sub}</div>
						</div>
					</div>
				);
			})}
			{ts.map((t, i) => (
				<Sfx key={i} at={t} name="card" volume={0.4} />
			))}
			<Sfx at={tEnd} name="chime" volume={0.3} />
		</AbsoluteFill>
	);
};
