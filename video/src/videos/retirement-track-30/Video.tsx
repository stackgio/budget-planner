import React from 'react';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {P} from '../credit-over-debit/kit';
import {TrackScene} from './TrackScene';
import {SCENES, SCRIPT, TAIL_SEC} from './script';

const DEF: VideoDef<'track'> = {script: SCRIPT, scenes: SCENES, tailSec: TAIL_SEC, components: {track: TrackScene}, looks: {track: P}};

export const RetirementTrack30Schema = narratedSchema;
export const calculateRetirementTrack30Metadata = makeCalculateMetadata(DEF);

/** Behind on Retirement? No running captions: the brief allows one headline at a time. */
export const RetirementTrack30: React.FC<NarratedProps> = (props) => <NarratedVideo def={DEF} props={{...props, captions: false}} />;
