import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, type CalculateMetadataFunction} from 'remotion';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/outfit/800.css';
import '@fontsource/outfit/900.css';
import {narratedSchema, resolveNarration, type NarratedProps} from '../../story/lib/NarratedVideo';
import {estimateNarration, type Narration} from '../../story/lib/narration';
import {Bg, Captions, Clock, Hud, Shot} from './kit';
import {SCRIPT} from './script';
import {sfxList} from './sfx';
import {FPS, makeCue, shotWindows, totalSec, type ShotId} from './timeline';
import {Board, Creator, Hook, RewindShot} from './scenes/01-Hook';
import {Compounding, Control, Dividends, Fund, Invested, Roth} from './scenes/02-MoneyStack';
import {Cruise, Passport, SheetDoors, SmallWins} from './scenes/03-Milestones';
import {Compare, Proud, Zone} from './scenes/04-Reflection';
import {Rail} from './scenes/05-Carryover';
import {Bubbles, Comments, Cta} from './scenes/06-CommentCta';
import {Lockup, SeeYou} from './scenes/07-Outro';

export const Recap2026Schema = narratedSchema;
export const calculateRecap2026Metadata: CalculateMetadataFunction<NarratedProps> = async ({props}) => {
	const narration = await resolveNarration(SCRIPT, props);
	return {fps: FPS, durationInFrames: Math.ceil(totalSec(narration) * FPS), props: {...props, narration}};
};
const VIEWS: Record<ShotId, React.FC<{end: number}>> = {
	hook: Hook, rewind: RewindShot, board: Board, creator: Creator,
	invested: Invested, roth: Roth, control: Control, fund: Fund, dividends: Dividends, compounding: Compounding,
	cruise: Cruise, passport: Passport, smallwins: SmallWins,
	compare: Compare, proud: Proud, zone: Zone, rail: Rail,
	bubbles: Bubbles, comments: Comments, cta: Cta, seeyou: SeeYou, lockup: Lockup,
};

const Stage: React.FC<{n: Narration}> = ({n}) => {
	const shots = React.useMemo(() => shotWindows(n), [n]);
	const c = makeCue(n), cut = (id: ShotId) => shots.find((s) => s.id === id)!.cut;
	return (
		<>
			<Bg />
			{shots.map((s) => { const V = VIEWS[s.id]; return <Shot key={s.id} cut={s.cut} end={s.end} tin={s.tr} tout={s.next}><V end={s.end} /></Shot>; })}
			<SheetDoors cut={cut('cruise')} />
			<Hud from={cut('creator') + 0.1} to={cut('cruise') - 0.2} times={[c('L2', 'started'), c('L3', '$10,000.'), c('L4', 'Roth'), c('L5', 'built', 0.6), c('L6', 'dividends'), 1e6]} />
		</>
	);
};

/** 2026 Recap: native 60 fps; every cut, move and sound is keyed to a spoken word. */
export const Recap2026: React.FC<NarratedProps> = (props) => {
	const n = props.narration ?? estimateNarration(SCRIPT, {rate: props.tempRate});
	return (
		<AbsoluteFill style={{background: '#0B0D0E', overflow: 'hidden'}}>
			<Clock narration={n}><Stage n={n} />{props.captions && <Captions narration={n} />}</Clock>
			{props.sfx && sfxList(n, makeCue(n)).map(([at, f, v], i) => <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={FPS * 2} layout="none" name={`sfx:${f}`}><Html5Audio src={staticFile(`motion/recap-2026/sfx/${f}.wav`)} volume={v * props.sfxVolume} /></Sequence>)}
			{props.voiceAudio && <Html5Audio src={staticFile(props.voiceAudio)} volume={props.voiceVolume} />}
		</AbsoluteFill>
	);
};
