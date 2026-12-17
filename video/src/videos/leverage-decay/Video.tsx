import React from 'react';
import {slide} from '@remotion/transitions/slide';
import {iris, panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {cinematic, editorial} from '../../story/theme';
import {SCENES, SCRIPT, TAIL_SEC} from './script';
import {HookScene} from './scenes/HookScene';
import {ExpectScene} from './scenes/ExpectScene';
import {BodyScene} from './scenes/BodyScene';
import {MonthScene} from './scenes/MonthScene';
import {EndScene} from './scenes/EndScene';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	components: {hook: HookScene, expect: ExpectScene, walk: BodyScene, month: MonthScene, end: EndScene},
	looks: {hook: editorial, expect: cinematic, walk: editorial, month: cinematic, end: editorial},
	transitions: {
		expect: {presentation: slide({direction: 'from-right'})},
		walk: {presentation: panelSweep({color: editorial.accent, direction: 'left'}), timing: 'spring'},
		month: {presentation: iris({x: 784, y: 560})},
		end: {presentation: panelSweep({color: editorial.bg, direction: 'up'}), timing: 'spring'},
	},
};

export const LeverageDecaySchema = narratedSchema;
export const calculateLeverageDecayMetadata = makeCalculateMetadata(DEF);

/** Why a 3x ETF Can Lose When the Market Barely Moves */
export const LeverageDecay: React.FC<NarratedProps> = (props) => <NarratedVideo def={DEF} props={props} />;
