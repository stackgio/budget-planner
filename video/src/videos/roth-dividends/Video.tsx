import React from 'react';
import {AbsoluteFill} from 'remotion';
import {slide} from '@remotion/transitions/slide';
import {iris, panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {P, WordCaptions} from './kit';
import {ChoiceScene} from './scenes/ChoiceScene';
import {EndScene} from './scenes/EndScene';
import {ExplainScene} from './scenes/ExplainScene';
import {GrowScene} from './scenes/GrowScene';
import {HookScene} from './scenes/HookScene';
import {PositionScene} from './scenes/PositionScene';
import {META, SCENES, SCRIPT, TAIL_SEC} from './script';

type Id = (typeof SCENES)[number]['id'];
const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	fps: META.fps,
	components: {hook: HookScene, explain: ExplainScene, position: PositionScene, choice: ChoiceScene, grow: GrowScene, end: EndScene},
	looks: {hook: P, explain: P, position: P, choice: P, grow: P, end: P},
	transitions: {
		explain: {presentation: slide({direction: 'from-bottom'}), timing: 'spring'},
		position: {presentation: iris({x: 540, y: 1235})},
		choice: {presentation: slide({direction: 'from-right'}), timing: 'spring'},
		grow: {presentation: iris({x: 600, y: 1100})},
		end: {presentation: panelSweep({color: P.accent, direction: 'up'})},
	},
};

export const RothDividendsSchema = narratedSchema;
export const calculateRothDividendsMetadata = makeCalculateMetadata(DEF);

/** My Roth IRA Pays Me For Doing Nothing (60 fps, own captions inside the 14/22/8 % safe box). */
export const RothDividends: React.FC<NarratedProps> = (props) => (
	<AbsoluteFill>
		<NarratedVideo def={DEF} props={{...props, captions: false}} />
		{props.captions && props.narration && <WordCaptions narration={props.narration} fps={META.fps!} />}
	</AbsoluteFill>
);
