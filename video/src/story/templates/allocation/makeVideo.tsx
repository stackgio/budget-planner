import React from 'react';
import {panelSweep} from '../../components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../lib/NarratedVideo';
import type {ScriptLine} from '../../lib/narration';
import {AllocationCards} from './CardsScene';
import {AllocationRecap} from './RecapScene';
import {type AllocationContent, validateContent} from './types';
import {AP} from './ui';

import type {AllocationScenes} from './scenes';
export {allocationScenes, type AllocationScenes} from './scenes';

/**
 * Build a complete allocation-cards video from content + narration.
 * Returns the composition component, its schema and calculateMetadata.
 */
export const makeAllocationVideo = (opts: {content: AllocationContent; script: ScriptLine[]; scenes: AllocationScenes; tailSec: number; fps?: number}) => {
	const content = validateContent(opts.content);
	const Cards: React.FC = () => <AllocationCards content={content} />;
	const Recap: React.FC = () => <AllocationRecap content={content} />;
	const def: VideoDef<'cards' | 'recap'> = {
		script: opts.script,
		scenes: opts.scenes,
		tailSec: opts.tailSec,
		fps: opts.fps ?? 60,
		components: {cards: Cards, recap: Recap},
		looks: {cards: AP, recap: AP},
		transitions: {recap: {presentation: panelSweep({color: AP.accentDeep, direction: 'up'}), timing: 'spring'}},
	};
	const Component: React.FC<NarratedProps> = (props) => <NarratedVideo def={def} props={props} />;
	return {Component, schema: narratedSchema, calculateMetadata: makeCalculateMetadata(def)};
};
