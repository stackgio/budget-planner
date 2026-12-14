import type {SceneDef} from '../../lib/sceneTimeline';

/** Kept React-free: script.ts imports it and scripts/motion/report.ts loads script.ts in plain Node. */
export type AllocationScenes = SceneDef<'cards' | 'recap'>[];

/** Standard scene list: one card scene from the first line, recap from `recapLine`. */
export const allocationScenes = (firstLine: string, recapLine: string, transitionFrames = 24): AllocationScenes => [
	{id: 'cards', firstLine},
	{id: 'recap', firstLine: recapLine, transitionFrames},
];
