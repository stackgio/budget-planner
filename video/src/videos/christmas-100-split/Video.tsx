import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../fonts';
import {makeCalculateMetadata, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {estimateNarration} from '../../story/lib/narration';
import {cinematic} from '../../story/theme';
import {Gift, LoopHook, Mosaic, Recap, Slots, Strip, Dividends, Tech} from './actsA';
import {Chart, Disclaimer, Habit, Share} from './actsB';
import {captionGroups} from './captions';
import {makeCues} from './cues';
import {Defs, T} from './gfx';
import {C, CX} from './layout';
import {SCENES, SCRIPT, TAIL_SEC} from './script';

type Id = (typeof SCENES)[number]['id'];
const none: React.FC = () => null;
const each = <V,>(v: V) => Object.fromEntries(SCENES.map((s) => [s.id, v])) as Record<Id, V>;
/** only used to resolve narration + duration; the picture is one continuous timeline */
const DEF: VideoDef<Id> = {script: SCRIPT, scenes: SCENES, tailSec: TAIL_SEC, components: each(none), looks: each(cinematic)};

export const Christmas100SplitSchema = narratedSchema;
export const calculateChristmas100SplitMetadata = makeCalculateMetadata(DEF);

/** Got $100 for Christmas? My 3-ETF split. The supplied voice is the entire soundtrack. */
export const Christmas100Split: React.FC<NarratedProps> = (props) => {
	const f = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const n = React.useMemo(() => props.narration ?? estimateNarration(SCRIPT, {rate: props.tempRate}), [props.narration, props.tempRate]);
	const c = React.useMemo(() => makeCues(n), [n]);
	const caps = React.useMemo(() => captionGroups(n), [n]);
	const t = f / fps, D = durationInFrames / fps;
	const cap = props.captions ? caps.find((g) => t >= g.start && t < g.end && !g.graphic) : undefined;
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920}>
				<Defs />
				{/* layout is drawn around CX=493; this centres it on the 1080 px screen */}
				<g transform={`translate(${540 - CX} 40)`}>
				<Gift t={t} c={c} D={D} />
				<LoopHook t={t} D={D} />
				<Strip t={t} c={c} />
				<Slots t={t} c={c} />
				<Mosaic t={t} c={c} />
				<Dividends t={t} c={c} />
				<Tech t={t} c={c} />
				<Recap t={t} c={c} D={D} />
				<Share t={t} c={c} />
				<Habit t={t} c={c} />
				<Chart t={t} c={c} />
				<Disclaimer t={t} c={c} />
				{cap?.lines.map((l, i) => (
					<T key={i} x={CX} y={(cap.lines.length > 1 ? 1372 : 1408) + i * 74} s={62} w={800} a="middle">
						{l.split('*').map((s, k) => <tspan key={k} fill={k % 2 ? C.green : C.white}>{s}</tspan>)}
					</T>
				))}
				{props.narration?.source !== 'aligned' && <T x={CX} y={1580} s={40} a="middle" f={C.gray}>DRAFT · provisional timing</T>}
				</g>
			</svg>
			{props.voiceAudio && <Html5Audio src={staticFile(props.voiceAudio)} volume={props.voiceVolume} />}
		</AbsoluteFill>
	);
};
