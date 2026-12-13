import React from 'react';
import {panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {SCENES, SCRIPT, TAIL_SEC} from './script';
import {Cards} from './scenes/Cards';
import {Recap} from './scenes/Recap';
import {P} from './ui';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	fps: 60,
	components: {cards: Cards, recap: Recap},
	looks: {cards: P, recap: P},
	transitions: {
		// chapter change: emerald panel sweeps up, the cards re-form as the grid
		recap: {presentation: panelSweep({color: P.accentDeep, direction: 'up'}), timing: 'spring'},
	},
};

export const First100SplitSchema = narratedSchema;
export const calculateFirst100SplitMetadata = makeCalculateMetadata(DEF);

/** How to invest your first $100 — 60 fps, dark emerald card flips. */
export const First100Split: React.FC<NarratedProps> = (props) => <NarratedVideo def={DEF} props={props} />;
