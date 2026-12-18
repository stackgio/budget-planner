import React from 'react';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {iris, matchCut, panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {noir} from '../../story/theme';
import {L} from './kit';
import {META, SCENES, SCRIPT, TAIL_SEC} from './script';
import {HookScene} from './scenes/HookScene';
import {ShareScene} from './scenes/ShareScene';
import {CompaniesScene} from './scenes/CompaniesScene';
import {SwapScene} from './scenes/SwapScene';
import {PayoffScene} from './scenes/PayoffScene';
import {BuiltScene} from './scenes/BuiltScene';
import {StepsScene} from './scenes/StepsScene';
import {CtaScene} from './scenes/CtaScene';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	fps: META.fps,
	components: {hook: HookScene, share: ShareScene, companies: CompaniesScene, swap: SwapScene, payoff: PayoffScene, built: BuiltScene, steps: StepsScene, cta: CtaScene},
	looks: {hook: noir, share: noir, companies: noir, swap: noir, payoff: noir, built: noir, steps: noir, cta: noir},
	transitions: {
		share: {presentation: iris({x: L.cx, y: 960})}, // light opens from the $1 badge
		companies: {presentation: matchCut()}, // the lifted 1% cell continues
		swap: {presentation: wipe({direction: 'from-right'})}, // new idea: horizontal wipe
		payoff: {presentation: iris({x: L.cx, y: 960})}, // from the coin
		built: {presentation: slide({direction: 'from-bottom'}), timing: 'spring'},
		steps: {presentation: panelSweep({color: noir.accent, direction: 'up'}), timing: 'spring'}, // chapter change
		cta: {presentation: slide({direction: 'from-right'}), timing: 'spring'},
	},
};

export const FractionalShares20Schema = narratedSchema;
export const calculateFractionalShares20Metadata = makeCalculateMetadata(DEF);

/** Start Investing With $20 */
export const FractionalShares20: React.FC<NarratedProps> = (props) => <NarratedVideo def={DEF} props={props} />;
