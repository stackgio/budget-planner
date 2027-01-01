import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import '../../fonts';
import {SfxContext} from '../../story/components/Chrome';
import {CueProvider} from '../../story/lib/cues';
import {E, kf} from '../../story/lib/motion';
import {cueSec, estimateNarration, type Narration} from '../../story/lib/narration';
import {narratedSchema, resolveNarration, type NarratedProps} from '../../story/lib/NarratedVideo';
import {buildSceneWindows} from '../../story/lib/sceneTimeline';
import {FUNDS} from './facts';
import {Bg, C, Captions, pop, SAFE} from './kit';
import {CtaScene} from './scenes/CtaScene';
import {HookScene} from './scenes/HookScene';
import {PayoffScene} from './scenes/PayoffScene';
import {SchdScene} from './scenes/SchdScene';
import {VgtScene} from './scenes/VgtScene';
import {VooScene} from './scenes/VooScene';
import {VxusScene} from './scenes/VxusScene';
import {META, SCENES, SCRIPT, TAIL_SEC, type SceneId} from './script';

const FPS = META.fps ?? 60;
const COMPONENTS: Record<SceneId, React.FC> = {hook: HookScene, voo: VooScene, schd: SchdScene, vgt: VgtScene, vxus: VxusScene, payoff: PayoffScene, cta: CtaScene};

/** Movement INTO each scene: q is 0→1 eased; returns [outgoing, incoming] as x, y, scale, opacity. */
type Pose = {x?: number; y?: number; s?: number; o?: number; origin?: string};
const MOVES: Partial<Record<SceneId, {axis: 'x' | 'y' | 'z'; f: (q: number) => [Pose, Pose]}>> = {
	voo: {axis: 'z', f: (q) => [{s: 1 + q * 2.4, o: 1 - q * 1.6, origin: '355px 560px'}, {s: 0.5 + 0.5 * q, o: (q - 0.3) * 2, origin: '540px 426px'}]},
	schd: {axis: 'x', f: (q) => [{x: -1120 * q}, {x: 1120 * (1 - q)}]},
	vgt: {axis: 'y', f: (q) => [{y: -1950 * q}, {y: 1950 * (1 - q)}]},
	vxus: {axis: 'z', f: (q) => [{s: 1 - 0.75 * q, o: 1 - q * 1.5, origin: '540px 800px'}, {s: 1.9 - 0.9 * q, o: (q - 0.2) * 1.8, origin: '540px 800px'}]},
	payoff: {axis: 'z', f: (q) => [{s: 1 - 0.25 * q, o: 1 - q * 1.4, origin: '540px 758px'}, {}]},
};

const Moved: React.FC<{pose: Pose; blur: number; axis: 'x' | 'y' | 'z'; id: string; children: React.ReactNode}> = ({pose, blur, axis, id, children}) => (
	<AbsoluteFill style={{transform: `translate(${pose.x ?? 0}px, ${pose.y ?? 0}px) scale(${pose.s ?? 1})`, transformOrigin: pose.origin, opacity: Math.max(0, Math.min(1, pose.o ?? 1)), filter: blur > 0.5 ? (axis === 'z' ? `blur(${blur * 0.3}px)` : `url(#mb-${id})`) : undefined}}>
		{blur > 0.5 && axis !== 'z' && (
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={`mb-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={axis === 'x' ? `${blur} 0` : `0 ${blur}`} /></filter>
			</svg>
		)}
		{children}
	</AbsoluteFill>
);

/** Allocation tracker: one thin bar that fills with each purchase across the four fund scenes. */
const AMOUNT_LINES: [string, string][] = [['L3', '$40'], ['L6', '$20'], ['L8', '$20'], ['L10', '$20']];
const Tracker: React.FC<{t: number; n: Narration}> = ({t, n}) => {
	const a = cueSec(n, 'L3') - 0.1, b = cueSec(n, 'L13') - 0.25;
	const o = kf(t, [a, a + 0.4, b, b + 0.3], [0, 1, 1, 0]);
	if (o <= 0) return null;
	return (
		<div style={{position: 'absolute', left: SAFE.l, width: SAFE.w, top: 178, height: 14, display: 'flex', gap: 10, opacity: o}}>
			{FUNDS.map((f, i) => {
				const at = cueSec(n, ...AMOUNT_LINES[i]);
				return (
					<div key={i} style={{flex: f.amount, borderRadius: 7, background: 'rgba(255,255,255,.12)', overflow: 'hidden'}}>
						<div style={{height: '100%', borderRadius: 7, width: `${100 * kf(t, [at, at + 0.7], [0, 1])}%`, background: C.g}} />
					</div>
				);
			})}
		</div>
	);
};

export const StarterPortfolioSchema = narratedSchema;
export const calculateStarterPortfolioMetadata: CalculateMetadataFunction<NarratedProps> = async ({props}) => {
	const narration = await resolveNarration(SCRIPT, props);
	const {durationInFrames} = buildSceneWindows(SCENES, narration, FPS, {tailSec: TAIL_SEC});
	return {fps: FPS, durationInFrames: Math.max(durationInFrames, Math.ceil(narration.durationSec * FPS)), props: {...props, narration}};
};

export const StarterPortfolio: React.FC<NarratedProps> = (props) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const t = frame / fps;
	const narration = props.narration ?? estimateNarration(SCRIPT, {rate: props.tempRate});
	const {windows} = React.useMemo(() => buildSceneWindows(SCENES, narration, fps, {tailSec: TAIL_SEC}), [narration, fps]);
	const beats = [0, cueSec(narration, 'L1', '$100'), ...AMOUNT_LINES.map(([l, w]) => cueSec(narration, l, w)), cueSec(narration, 'L13', 'fractional')];
	const beat = Math.max(...beats.map((b) => (t < b ? 0 : Math.max(0, 1 - (t - b) / 0.9))));
	const punch = beats.slice(1).reduce((s, b) => s * pop(t, b, 0.022, 0.45), 1);
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<SfxContext.Provider value={{enabled: props.sfx, master: props.sfxVolume}}>
				<Bg t={t} beat={beat} />
				<AbsoluteFill style={{transform: `scale(${punch})`, transformOrigin: '540px 760px'}}>
					{windows.map((w, i) => {
						const next = windows[i + 1];
						const end = next ? w.end : durationInFrames;
						let pose: Pose = {}, blur = 0, axis: 'x' | 'y' | 'z' = 'z';
						const run = (len: number, from: number, id: SceneId, side: 0 | 1) => {
							const m = MOVES[id];
							const x = (frame - from) / len;
							if (!m || x < 0 || x >= 1) return;
							pose = m.f(E.inOut(x))[side];
							axis = m.axis;
							blur = 34 * Math.pow(Math.sin(Math.PI * x), 2);
						};
						if (w.transitionIn) run(w.transitionIn, w.start, w.id, 1);
						if (next?.transitionIn) run(next.transitionIn, next.start, next.id, 0);
						const Comp = COMPONENTS[w.id];
						return (
							<Sequence key={w.id} from={w.start} durationInFrames={end - w.start} name={w.id}>
								<CueProvider narration={narration} sceneStartFrame={w.start}>
									<Moved pose={pose} blur={blur} axis={axis} id={w.id}><Comp /></Moved>
								</CueProvider>
							</Sequence>
						);
					})}
				</AbsoluteFill>
				<Tracker t={t} n={narration} />
			</SfxContext.Provider>
			{props.captions && <Captions narration={narration} />}
			{props.voiceAudio && <Html5Audio src={staticFile(props.voiceAudio)} volume={props.voiceVolume} />}
		</AbsoluteFill>
	);
};
