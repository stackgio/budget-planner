import type {VideoMeta} from '../../story/lib/meta';

export const META: VideoMeta = {
	compositionId: 'LockIn2027',
	slug: 'lock-in-2027',
	title: 'Hours Left. Lock In. (2027)',
	mode: 'motivational',
	looks: ['obsidian corridor grid (creator-specified)'],
	hookStyle: 'countdown clock + slam headline',
	signatureMoves: ['one reticle carries every beat', 'razor slices chatter waveforms', '365-day ring and cell bar', 'send arrow curls into the opening clock (loop)'],
};

/** As spoken (ElevenLabs Scribe word timestamps). */
export const LINES = [
	["L1", "2027 is just a few hours away, and it's time to lock in."],
	["L2", "Stop worrying about what other people think about you."],
	["L3", "Let them talk."],
	["L4", "Opinions don't pay your bills."],
	["L5", "Nobody is coming to save you."],
	["L6", "You gotta save yourself."],
	["L7", "Write your goals down."],
	["L8", "Start that project you've been thinking about for months."],
	["L9", "Do something you never thought you could do."],
	["L10", "Get uncomfortable."],
	["L11", "Take risks."],
	["L12", "Make mistakes."],
	["L13", "Learn from them."],
	["L14", "Stop making excuses and start keeping the promises you made to yourself."],
	["L15", "Give yourself one year, one year of actually giving it everything you've got, just to see how far you can go."],
	["L16", "And a year from now, make sure you're proud of the person you've become."],
	["L17", "Drop one goal you're going to accomplish in 2027 in the comments."],
	["L18", "A year from now, come back and tell me you did it."],
	["L19", "And send this to that one person you wanna see win with you in 2027."],
	["L20", "Let's lock in."],
] as const;
export type LineId = (typeof LINES)[number][0];
