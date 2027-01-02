import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, type CalculateMetadataFunction} from 'remotion';
import '../../fonts';
import {SfxContext} from '../../story/components/Chrome';
import {E} from '../../story/lib/motion';
import {estimateNarration} from '../../story/lib/narration';
import {narratedSchema, resolveNarration, type NarratedProps} from '../../story/lib/NarratedVideo';
import {Backdrop, Captions, NarrationProvider, useT} from './kit';
import {Fractional, Hook, Outro, Schd, Tracker, useMarks, Vgt, Voo, Vxus} from './scenes';
import {SCRIPT, TAIL_SEC} from './script';

export const FPS = 60;
export const Invest100In2027Schema = narratedSchema;

export const calculateInvest100In2027Metadata: CalculateMetadataFunction<NarratedProps> = async ({props}) => {
	const narration = await resolveNarration(SCRIPT, props);
	const spoken = narration.lines[narration.lines.length - 1].end;
	return {fps: FPS, durationInFrames: Math.ceil(Math.max(spoken + TAIL_SEC, narration.durationSec) * FPS), props: {...props, narration}};
};

const Stage: React.FC<{captions: boolean}> = ({captions}) => {
	const {p} = useT();
	const m = useMarks();
	const blur = p(m.outro, 0.7, E.inOut);
	return (
		<>
			<Backdrop blur={blur * 12} glow={1 + 0.3 * blur} />
			<Tracker />
			<Hook />
			<Voo />
			<Schd />
			<Vgt />
			<Vxus />
			<Fractional />
			<Outro />
			{captions && <Captions skip={SKIP} />}
		</>
	);
};
/** The disclaimer footer already shows this line in full. */
const SKIP = ['L9'];

/** One continuous 60 fps stage, so objects carry across every cut. */
export const Invest100In2027: React.FC<NarratedProps> = (props) => (
	<AbsoluteFill>
		<NarrationProvider value={props.narration ?? estimateNarration(SCRIPT, {rate: props.tempRate})}>
			<SfxContext.Provider value={{enabled: props.sfx, master: props.sfxVolume}}>
				<Stage captions={props.captions} />
			</SfxContext.Provider>
		</NarrationProvider>
		{props.voiceAudio && <Html5Audio src={staticFile(props.voiceAudio)} volume={props.voiceVolume} />}
	</AbsoluteFill>
);
