import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'RetirementTrack30',
	slug: 'retirement-track-30',
	title: 'Behind on Retirement? (30s)',
	mode: 'education',
	looks: ['charcoal + terracotta track (creator-specified)'],
	hookStyle: 'question',
	signatureMoves: ['three runners = the 1 in 3 stat', 'thought bubble of coins that pops', 'counter and headline share one slot', 'first transfer coin at the YEAR 1 flag'],
};

export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "Behind on retirement? You're not the only one. Only about one in three adults actually feel on track."},
	{id: 'L2', text: "And being behind does not mean it's game over. Most people freeze because they think they need thousands of dollars just to start."},
	{id: 'L3', text: "You don't. Even fifty dollars a month adds up to six hundred dollars in your first year, before any investment growth even touches it."},
	{id: 'L4', text: "The hard part isn't the math. It's just building the habit and getting your first transfer moving."},
	{id: 'L5', text: 'Save this for your next payday, and follow Stack with Gio for one realistic money move every week.'},
];

/** One continuous shot: the camera travels along the track instead of cutting. */
export const SCENES: SceneDef<'track'>[] = [{id: 'track', firstLine: 'L1'}];

/** Last word ends at 29.5 s, so the video is exactly 30.0 s. */
export const TAIL_SEC = 0.5;
