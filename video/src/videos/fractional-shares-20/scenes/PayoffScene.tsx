import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FACTS, YEAR_TOTAL} from '../facts';
import {CheckIcon, ExampleTag, font, glow, L, Push, Rise, useSec} from '../kit';

/**
 * "In just one year, you've put in 1,040 dollars before any gains or losses."
 * Week counter + odometer race to $1,040 exactly as the amount is said;
 * 52-segment bar fills; checkmark on landing.
 */
export const PayoffScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const tStart = cue('L9', 'one', -0.1);
	const tLand = cue('L9', '1,040', 0.85);
	const tBefore = cue('L9', 'before', -0.05);

	const p = kf(frame, [tStart, tLand], [0, 1], E.inOut);
	const weeksF = p * FACTS.weeks.value;
	const week = Math.max(1, Math.ceil(weeksF));
	const amount = weeksF * FACTS.weekly.value;
	const landed = frame >= tLand;
	const check = sp(frame, fps, tLand, 'bouncy');
	const draw = kf(frame, [tLand + sec(0.1), tLand + sec(0.45)], [0, 1], E.out);
	const note = sp(frame, fps, tBefore, 'snappy');
	const intro = sp(frame, fps, sec(0.1), 'bouncy');

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={880} glow={0.5 + p * 0.8} />
			<ExampleTag at={sec(0.3)} style={{left: L.left, top: L.headTop - 10}} />
			<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 80, textAlign: 'center', fontSize: 112, fontWeight: 900, letterSpacing: -3, color: P.ink}}>
				<Rise at={sec(0.05)} spring="bouncy">
					<span style={{color: P.accent, textShadow: glow(0.4, 30)}}>1 YEAR</span> LATER
				</Rise>
			</div>
			<Push keys={[[tLand - sec(0.1), 1], [tLand + sec(0.5), 1.06], [tLand + sec(2.2), 1.02]]} y={880}>
				<div style={{position: 'absolute', left: L.left, width: L.width, top: 670, textAlign: 'center', fontSize: 48, fontWeight: 800, letterSpacing: 6, color: P.muted, opacity: intro}}>
					WEEK <span style={{color: P.ink, fontVariantNumeric: 'tabular-nums', display: 'inline-block', minWidth: 70, textAlign: 'left'}}>{week}</span>
					<span style={{color: P.muted}}> / {FACTS.weeks.value}</span>
				</div>
				<div style={{position: 'absolute', left: L.left, width: L.width, top: 740, display: 'flex', justifyContent: 'center', opacity: intro, transform: `scale(${0.85 + 0.15 * intro})`}}>
					<NumberCounter value={landed ? YEAR_TOTAL : amount} fontSize={220} color={P.accent} style={{textShadow: glow(landed ? 0.6 : 0.35, 50)}} />
				</div>
				{/* 52-week bar */}
				<div style={{position: 'absolute', left: L.cx - 430, width: 860, top: 1010, height: 40, display: 'flex', gap: 4, opacity: intro}}>
					{Array.from({length: FACTS.weeks.value}).map((_, i) => {
						const f = Math.max(0, Math.min(1, weeksF - i));
						return (
							<div key={i} style={{flex: 1, borderRadius: 4, background: '#1D2227', overflow: 'hidden'}}>
								<div style={{width: '100%', height: '100%', background: P.accent, transform: `scaleY(${f})`, transformOrigin: '50% 100%', boxShadow: f > 0 ? glow(0.3, 8) : 'none'}} />
							</div>
						);
					})}
				</div>
				<div style={{position: 'absolute', left: L.left, width: L.width, top: 1080, textAlign: 'center', fontSize: 36, fontWeight: 700, color: frame >= tBefore ? P.body : P.muted, opacity: Math.max(0.75 * intro, note), transform: `scale(${1 + 0.04 * note * (frame >= tBefore ? 1 : 0)})`}}>
					(Contributions only • 1 Year)
				</div>
				<div
					style={{
						position: 'absolute',
						left: L.cx - 75,
						top: 1170,
						width: 150,
						height: 150,
						borderRadius: '50%',
						background: P.accent,
						boxShadow: glow(0.6, 50),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						opacity: landed ? 1 : 0,
						transform: `scale(${check})`,
					}}
				>
					<CheckIcon size={124} draw={draw} />
				</div>
			</Push>
			{[0.25, 0.5, 0.75].map((q) => (
				<Sfx key={q} at={Math.round(tStart + (tLand - tStart) * q)} name="tick" volume={0.25} />
			))}
			<Sfx at={tLand} name="cash" volume={0.4} />
			<Sfx at={tLand + sec(0.1)} name="chime" volume={0.35} />
		</AbsoluteFill>
	);
};
