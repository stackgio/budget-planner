// v2 pipeline self-test: charcoal stage, 1–3-word kinetic captions, normalised narration, natural length.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../../../fonts';
import {prog} from '../../../story/lib/motion';
import {ChunkCaptions, buildChunks} from '../../components/ChunkCaptions';
import {CTACard} from '../../components/CTA';
import {FilmFinish} from '../../components/FilmLook';
import {HookStamp} from '../../components/Hook';
import {CharcoalStage, Narration} from '../../components/V2';
import {dmm} from '../../theme';
import {FPS, FRAMES, VO_OFFSET, WORDS} from './timing';

export {QC_BEATS} from './timing';
const CHUNKS = buildChunks(WORDS, FPS, VO_OFFSET, {maxWords: 3});

export const DMMV2CHECK: React.FC<{audio?: boolean}> = ({audio = true}) => {
	const frame = useCurrentFrame();
	const p = prog(frame, 0, FRAMES - 1, (t) => t);
	return (
		<AbsoluteFill style={{fontFamily: dmm.font}}>
			<CharcoalStage />
			{/* a state change every ~2 s: 6 bars that fill one after another */}
			{[0, 1, 2, 3, 4, 5].map((i) => {
				const f = prog(frame, 20 + i * 55, 40);
				return <div key={i} style={{position: 'absolute', left: 160 + i * 130, top: 1300 - 400 * f, width: 90, height: 400 * f, borderRadius: 14, background: i % 2 ? dmm.color.accent : '#E6E8EA'}} />;
			})}
			<div style={{position: 'absolute', left: 160, top: 1320, width: 760 * p, height: 10, borderRadius: 5, background: dmm.color.accent}} />
			<ChunkCaptions chunks={CHUNKS} y={620} />
			<HookStamp small="V2 PIPELINE" big="SELF-TEST" bigSize={120} y={300} out={50} />
			<CTACard at={WORDS.length ? Math.round(WORDS[33].start * FPS) + VO_OFFSET - 4 : 300} y={1434} prompt="TEST CARD" />
			<FilmFinish grain={0.04} />
			{audio && <Narration ep="DMM-019" offset={VO_OFFSET} sfx="daily/audio/dmm019-sfx-v01.wav" />}
		</AbsoluteFill>
	);
};
