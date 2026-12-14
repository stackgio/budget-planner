import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import {allocationScenes} from '../../story/templates/allocation/scenes';

export const META: VideoMeta = {
	compositionId: 'AllocationDemo',
	slug: 'allocation-demo',
	title: 'Allocation cards template demo',
	mode: 'education',
	looks: ['emerald-dark', 'emerald-dark'],
	hookStyle: 'bold claim + numbered gold teaser',
	signatureMoves: ['total splits into locked HUD tabs', 'cards flip in per item', 'tabs unlock + tracker ticks', '2-column recap grid'],
	fps: 60,
};

/**
 * Narration, one entry per spoken line. With a voiceover, replace with the SPOKEN
 * words from public/voice/allocation-demo/script-lines.json (after `voice.py transcribe`).
 * PLACEHOLDER lines below — replace with the real script.
 */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: 'Here is how I would split 100 dollars, and every dollar has a job.'},
	{id: 'L2', text: 'Number three is the one most people forget.'},
	{id: 'L3', text: '40 dollars goes into fund A, the core of the whole plan.'},
	{id: 'L4', text: '30 dollars goes into fund B for steady income.'},
	{id: 'L5', text: "Here's the one people forget: 20 dollars goes into fund C."},
	{id: 'L6', text: 'The last 10 dollars goes into fund D for growth.'},
	{id: 'L7', text: 'Start small and stay consistent.'},
];

/** cards scene from L1, recap from the closing line. */
export const SCENES = allocationScenes('L1', 'L7');

/** Seconds held after the last word (0.1 ≈ end with the voice). */
export const TAIL_SEC = 0.6;
