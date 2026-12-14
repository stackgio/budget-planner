import React from 'react';
import {z} from 'zod';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {META, SCENES, SCRIPT, TAIL_SEC} from './script';
import {emeraldDark} from './kit';
import {HookScene} from './scenes/HookScene';
import {SchdScene, VgtScene, VooScene, VxusScene} from './scenes/Funds';
import {RecapScene} from './scenes/RecapScene';

type Id = (typeof SCENES)[number]['id'];

/** Hard cuts on purpose: the tracker row is identical across scenes, and each card flips out of / folds into its slot. */
const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	fps: META.fps,
	components: {hook: HookScene, voo: VooScene, schd: SchdScene, vgt: VgtScene, vxus: VxusScene, recap: RecapScene},
	looks: {hook: emeraldDark, voo: emeraldDark, schd: emeraldDark, vgt: emeraldDark, vxus: emeraldDark, recap: emeraldDark},
};

/** Captions OFF by default — the creator adds them in CapCut (SRT exported to projects/invest-first-1000/). */
export const InvestFirst1000Schema = narratedSchema.extend({captions: z.boolean().default(false)});
export const calculateInvestFirst1000Metadata = makeCalculateMetadata(DEF);

/** How to Invest Your First $1,000 */
export const InvestFirst1000: React.FC<NarratedProps> = (props) => <NarratedVideo def={DEF} props={props} />;
