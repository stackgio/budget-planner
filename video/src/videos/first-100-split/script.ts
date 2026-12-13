import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'First100Split',
	slug: 'first-100-split',
	title: 'How to invest your first $100',
	mode: 'education',
	looks: ['emerald-dark', 'emerald-dark'],
	hookStyle: 'bold-claim + numbered tease (#4)',
	signatureMoves: [
		'$100 splits into four face-down slots on the spoken "100"',
		'face-down cards flip to reveal each fund; old card swipes out',
		'#4 card shows its back ("the one most skip") for 2s before flipping',
		'slot strip fills as each card lands, then becomes the 2x2 recap grid',
	],
	fps: 60,
};

/** Spoken words exactly as transcribed (ElevenLabs Scribe) — the voiceover is the timing authority. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "If I had to restart investing with 100 dollars, here's where every dollar goes."},
	{id: 'L2', text: 'Number four is the one a lot of beginners skip.'},
	{id: 'L3', text: "40 dollars goes into VOO, 500 big US companies in one fund, so I'm not relying on a single stock."},
	{id: 'L4', text: '20 dollars goes into SCHD.'},
	{id: 'L5', text: "It pays cash every three months, so I'd use that cash to buy more."},
	{id: 'L6', text: "I want more tech, but I don't want to guess which company wins, so 20 goes into VGT,"},
	{id: 'L7', text: 'chip makers and software all in one fund.'},
	{id: 'L8', text: "But here's the one people skip."},
	{id: 'L9', text: "The last 20 goes into VXUS, thousands of companies outside the US, so I'm not betting everything on one country."},
	{id: 'L10', text: "Now, 100 dollars isn't going to make me rich overnight, but starting small and investing consistently over the long term can make a difference."},
];

/** One continuous card scene (hook → 4 flips), then the recap grid. transitionFrames are at 60 fps. */
export const SCENES: SceneDef<'cards' | 'recap'>[] = [
	{id: 'cards', firstLine: 'L1'},
	{id: 'recap', firstLine: 'L10', transitionFrames: 24},
];

/** Seconds held after the last word. */
export const TAIL_SEC = 0.1;

/**
 * Motion beats, each keyed to a spoken word. Used by the scenes AND exported to
 * projects/first-100-split/markers.csv so CapCut edits can line up with them.
 */
export type Beat = {id: string; label: string; line: string; word?: string; offset?: number; atZero?: boolean};
export const BEATS: Beat[] = [
	{id: 'B01', label: 'Hook on screen (frame 0)', line: 'L1', atZero: true},
	{id: 'B02', label: '$100 splits into 4 slots', line: 'L1', word: '100'},
	{id: 'B03', label: 'Slot amounts count up', line: 'L1', word: 'every'},
	{id: 'B04', label: '#4 slot flagged (tease)', line: 'L2', word: 'four'},
	{id: 'B05', label: 'CARD 1 flip: VOO $40', line: 'L3', word: '40', offset: -0.1},
	{id: 'B06', label: 'VOO bullet 1', line: 'L3', word: '500'},
	{id: 'B07', label: 'VOO bullet 2', line: 'L3', word: 'one'},
	{id: 'B08', label: 'CARD 2 flip: SCHD $20', line: 'L4', word: '20', offset: -0.1},
	{id: 'B09', label: 'SCHD bullet 1', line: 'L5', word: 'pays'},
	{id: 'B10', label: 'SCHD bullet 2', line: 'L5', word: 'use'},
	{id: 'B11', label: 'CARD 3 flip: VGT', line: 'L6', offset: -0.1},
	{id: 'B12', label: 'VGT bullet 1', line: 'L6', word: 'guess'},
	{id: 'B13', label: 'VGT $20 counts', line: 'L6', word: '20'},
	{id: 'B14', label: 'VGT bullet 2', line: 'L7', word: 'chip'},
	{id: 'B15', label: 'CARD 4 back: "THE ONE MOST SKIP"', line: 'L8', offset: -0.1},
	{id: 'B16', label: 'CARD 4 flip: VXUS $20', line: 'L9', offset: -0.1},
	{id: 'B17', label: 'VXUS bullet 1', line: 'L9', word: 'thousands'},
	{id: 'B18', label: 'VXUS bullet 2', line: 'L9', word: 'betting'},
	{id: 'B19', label: 'RECAP 2x2 grid', line: 'L10', offset: -0.12},
	{id: 'B20', label: '"Start small."', line: 'L10', word: 'starting'},
	{id: 'B21', label: '"Stay consistent."', line: 'L10', word: 'consistently'},
];
