import React from 'react';
import {AbsoluteFill} from 'remotion';
import {slide} from '@remotion/transitions/slide';
import {iris, matchCut, panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {P, SnowCaptions} from './kit';
import {SCENES, SCRIPT, TAIL_SEC} from './script';
import {HookScene} from './scenes/HookScene';
import {LunchScene} from './scenes/LunchScene';
import {OutroScene} from './scenes/OutroScene';
import {ProofScene} from './scenes/ProofScene';
import {SnowballScene} from './scenes/SnowballScene';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	components: {hook: HookScene, proof: ProofScene, lunch: LunchScene, snowball: SnowballScene, outro: OutroScene},
	looks: {hook: P, proof: P, lunch: P, snowball: P, outro: P},
	transitions: {
		proof: {presentation: slide({direction: 'from-bottom'}), timing: 'spring'},
		lunch: {presentation: panelSweep({color: P.accent, direction: 'left'})},
		snowball: {presentation: iris({x: 540, y: 800})},
		outro: {presentation: matchCut()},
	},
};

export const RyldChristmasDividendSchema = narratedSchema;
export const calculateRyldChristmasDividendMetadata = makeCalculateMetadata(DEF);

/** Best Christmas Gift? RYLD Dividend */
export const RyldChristmasDividend: React.FC<NarratedProps> = (props) => (
	<AbsoluteFill>
		<NarratedVideo def={DEF} props={{...props, captions: false}} />
		{props.captions && props.narration && <SnowCaptions narration={props.narration} />}
	</AbsoluteFill>
);
