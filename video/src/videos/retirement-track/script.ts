import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'RetirementTrack',
	slug: 'retirement-track',
	title: 'Behind on Retirement?',
	mode: 'education',
	looks: ['charcoal + terracotta track (creator-specified)'],
	hookStyle: 'question',
	signatureMoves: ['three runners = the 1 in 3 stat', 'one footprint per $50 month', 'YEAR 1 milestone flag'],
};

export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Behind on retirement? Only about one in three adults feel on track.'},
	{id: 'L2', text: "Being behind isn't game over."},
	{id: 'L3', text: 'Even fifty dollars a month adds up to six hundred dollars a year.'},
	{id: 'L4', text: 'Start with one transfer this week, and follow Stack with Gio for one realistic money move a week.'},
];

/** One continuous shot: the camera travels along the track instead of cutting. */
export const SCENES: SceneDef<'track'>[] = [{id: 'track', firstLine: 'L1'}];

/** Last word ends at 14.45 s, so the video is exactly 15.0 s. */
export const TAIL_SEC = 0.55;
