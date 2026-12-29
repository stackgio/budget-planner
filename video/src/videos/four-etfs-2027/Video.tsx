import React from 'react';
import {AbsoluteFill} from 'remotion';
import {panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {Captions, cut, G, glitchWhip, P, pullBack, snapDown} from './kit';
import {CtaScene} from './scenes/CtaScene';
import {HookScene} from './scenes/HookScene';
import {OverlapScene} from './scenes/OverlapScene';
import {SchdScene} from './scenes/SchdScene';
import {VgtScene} from './scenes/VgtScene';
import {VooScene} from './scenes/VooScene';
import {VxusScene} from './scenes/VxusScene';
import {FPS, SCENES, SCRIPT, TAIL_SEC} from './script';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	fps: FPS,
	components: {hook: HookScene, voo: VooScene, vgt: VgtScene, vxus: VxusScene, schd: SchdScene, overlap: OverlapScene, cta: CtaScene},
	looks: {hook: P, voo: P, vgt: P, vxus: P, schd: P, overlap: P, cta: P},
	transitions: {
		voo: {presentation: cut()},
		vgt: {presentation: glitchWhip()},
		vxus: {presentation: pullBack()},
		schd: {presentation: snapDown()},
		overlap: {presentation: cut()},
		cta: {presentation: panelSweep({color: G, direction: 'left'})},
	},
};

export const FourEtfs2027Schema = narratedSchema;
export const calculateFourEtfs2027Metadata = makeCalculateMetadata(DEF);

/** Only 4 ETFs You Need for 2027. 60 fps, own captions in place of the shared ones. */
export const FourEtfs2027: React.FC<NarratedProps> = (props) => (
	<AbsoluteFill>
		<NarratedVideo def={DEF} props={{...props, captions: false}} />
		{props.captions && props.narration && <Captions narration={props.narration} />}
	</AbsoluteFill>
);
