import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, type CalculateMetadataFunction} from 'remotion';
import '../../fonts';
import {SfxContext} from '../../story/components/Chrome';
import {estimateNarration} from '../../story/lib/narration';
import {narratedSchema, resolveNarration, type NarratedProps} from '../../story/lib/NarratedVideo';
import {Bg, Captions, Finish, TimeProvider, useT} from './kit';
import {Cta, Drip, Goal, HookReframe, Momentum, useCuts} from './scenes';
import {SCRIPT, TAIL_SEC} from './script';

export const Dividends206Schema = narratedSchema;
export const FPS = 60;

export const calculateDividends206Metadata: CalculateMetadataFunction<NarratedProps> = async ({props}) => {
	const narration = await resolveNarration(SCRIPT, props);
	const end = Math.max(narration.durationSec, narration.lines[narration.lines.length - 1].end + TAIL_SEC);
	return {fps: FPS, durationInFrames: Math.ceil(end * FPS), props: {...props, narration}};
};

const Stage: React.FC<{captions: boolean}> = ({captions}) => {
	const {t, cue} = useT();
	const k = useCuts();
	const n = React.useContext(NarrationCtx)!;
	return (
		<>
			<Bg />
			{t < k.drip + 0.4 && <HookReframe />}
			{t > k.drip - 0.1 && t < k.goal + 0.3 && <Drip />}
			{t > k.goal - 0.1 && t < k.momentum + 0.4 && <Goal />}
			{t > k.momentum - 0.1 && t < k.cta + 0.4 && <Momentum />}
			{t > k.cta - 0.1 && <Cta />}
			<Finish />
			{/* the on-screen text is the caption while "Everybody starts somewhere" is said */}
			{captions && <Captions narration={n} hide={[k.momentum, cue('L6', 'and', -0.05)]} />}
		</>
	);
};
const NarrationCtx = React.createContext<ReturnType<typeof estimateNarration> | null>(null);

export const Dividends206: React.FC<NarratedProps> = (props) => {
	const n = props.narration ?? estimateNarration(SCRIPT, {rate: props.tempRate});
	return (
		<AbsoluteFill style={{background: '#0D0D0F'}}>
			<SfxContext.Provider value={{enabled: props.sfx, master: props.sfxVolume}}>
				<NarrationCtx.Provider value={n}><TimeProvider value={n}><Stage captions={props.captions} /></TimeProvider></NarrationCtx.Provider>
			</SfxContext.Provider>
			{props.voiceAudio && <Html5Audio src={staticFile(props.voiceAudio)} volume={props.voiceVolume} />}
		</AbsoluteFill>
	);
};
