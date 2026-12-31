import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {z} from 'zod';
import '../../fonts';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import {Backdrop, Captions, Countdown, Reticle, SendArrow} from './anchor';
import {CONFIG} from './config';
import {Clock, hit, useFonts} from './kit';
import {Comment, Friction, Hook, Identity, Integrity, Noise, Reality, Share, Stack, Year} from './scenes';
import {cue, loopFrames, word} from './timeline';

/** Same knobs as config.ts, also editable live in Remotion Studio's props panel. */
export const LockIn2027Schema = z.object({
	hookText: z.string().default(CONFIG.hookText),
	accentColor: z.string().default(CONFIG.accentColor),
	accentColor2: z.string().default(CONFIG.accentColor2),
	background: z.string().default(CONFIG.background),
	fps: z.number().default(CONFIG.fps),
	loopDuration: z.number().default(CONFIG.loopDuration),
	countdownStart: z.string().default(CONFIG.countdownStart),
	captions: z.boolean().default(CONFIG.captions),
	sfxVolume: z.number().default(CONFIG.sfxVolume),
	shake: z.number().default(CONFIG.shake),
});
type Props = z.infer<typeof LockIn2027Schema>;
export const calculateLockIn2027Metadata: CalculateMetadataFunction<Props> = ({props}) => ({fps: props.fps, durationInFrames: loopFrames(props.fps, props.loopDuration)});

/** Punchlines only. */
const SHAKES: [number, number][] = [[0, 15], [cue('L1', 'lock'), 9], [cue('L4', 'bills'), 13], [cue('L6', 'yourself'), 15], [cue('L14', 'promises') + 0.1, 9], [word('L15', 'got'), 14]];

export const LockIn2027: React.FC<Props> = (props) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const ready = useFonts();
	const L = durationInFrames / fps;
	const t = frame / fps;
	const c = {...CONFIG, ...props};
	let x = 0;
	let y = 0;
	for (const [at, a] of SHAKES) {
		const h = hit(t, at, 11) * a * c.shake;
		if (h < 0.15) continue;
		x += h * Math.sin((t - at) * 95);
		y += h * Math.cos((t - at) * 78) * (at === 0 ? 1 - Math.exp(-t * 60) : 1);
	}
	return (
		<AbsoluteFill style={{background: c.background, overflow: 'hidden'}}>
			{ready && (
				<Clock.Provider value={{t, L, c}}>
					<Backdrop />
					<div style={{position: 'absolute', inset: 0, transform: `translate(${x}px,${y}px)`}}>
						<Noise /><Reality /><Stack /><Friction /><Integrity /><Year /><Identity /><Comment /><Share /><Hook />
						<Reticle />
						<SendArrow />
					</div>
					<Countdown />
					<Captions />
				</Clock.Provider>
			)}
			<Html5Audio src={staticFile('voice/lock-in-2027/voice.mp3')} />
			{c.sfxVolume > 0 && <Html5Audio src={staticFile('motion/lock-in-2027/sfx.wav')} volume={c.sfxVolume} />}
		</AbsoluteFill>
	);
};
