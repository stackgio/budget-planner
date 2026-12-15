import React from 'react';
import {slide} from '@remotion/transitions/slide';
import {z} from 'zod';
import {iris, matchCut, panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {SCENES, SCRIPT, TAIL_SEC} from './script';
import {HookScene} from './scenes/HookScene';
import {HackScene, PpaScene, SmhScene} from './scenes/EtfScene';
import {CatchScene} from './scenes/CatchScene';
import {C, obsidian, SAFE} from './ui';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	components: {hook: HookScene, smh: SmhScene, ppa: PpaScene, hack: HackScene, catch: CatchScene},
	looks: {hook: obsidian, smh: obsidian, ppa: obsidian, hack: obsidian, catch: obsidian},
	transitions: {
		// #1 opens like a new chapter: an emerald panel sweeps up
		smh: {presentation: panelSweep({color: C.emerald, direction: 'up'}), timing: 'spring'},
		// #2 slides in like the next card in a stack
		ppa: {presentation: slide({direction: 'from-right'}), timing: 'spring'},
		// #3: identical card framing, so the card simply re-skins
		hack: {presentation: matchCut()},
		// the catch opens from the centre
		catch: {presentation: iris({x: 540, y: 760}), timing: 'spring'},
	},
	captionStyle: {
		top: 1360,
		left: SAFE.x0,
		right: 1080 - SAFE.x1,
		fontSize: 52,
		accent: C.emerald,
		ink: C.white,
		dim: C.white,
		textShadow: '0 3px 0 rgba(0,0,0,0.85), 0 6px 18px rgba(0,0,0,0.75)',
	},
};

/** Defaults point at the ingested ElevenLabs voice + Scribe word timings, so Studio previews in sync. */
export const EtfBeatSp500Schema = narratedSchema.extend({
	voiceAudio: z.string().nullable().default('voice/etf-beat-sp500/voice.mp3'),
	alignment: z.string().nullable().default('voice/etf-beat-sp500/alignment.json'),
});
export const calculateEtfBeatSp500Metadata = makeCalculateMetadata(DEF);

/** 3 ETFs That Beat the S&P 500 (SMH, PPA, HACK vs VOO, 5-year total return) */
export const EtfBeatSp500: React.FC<NarratedProps> = (props) => <NarratedVideo def={DEF} props={props} />;
