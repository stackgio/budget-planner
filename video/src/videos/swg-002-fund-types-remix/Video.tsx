import React from 'react';
import {AbsoluteFill} from 'remotion';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {P} from '../credit-over-debit/kit';
import {Captions} from './Captions';
import {Board} from './scenes/Board';
import {SCENES, SCRIPT, TAIL_SEC} from './script';

const DEF: VideoDef<'board'> = {script: SCRIPT, scenes: SCENES, tailSec: TAIL_SEC, components: {board: Board}, looks: {board: P}};

export const FundTypesRemixSchema = narratedSchema;
export const calculateFundTypesRemixMetadata = makeCalculateMetadata(DEF);

/** VOO Is Two of Them. Uses its own captions, placed higher than the shared ones. */
export const FundTypesRemix: React.FC<NarratedProps> = (props) => (
	<AbsoluteFill>
		<NarratedVideo def={DEF} props={{...props, captions: false}} />
		{props.captions && props.narration && <Captions narration={props.narration} />}
	</AbsoluteFill>
);
