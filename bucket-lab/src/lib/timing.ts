// Turns a script (plus optional spoken-word timestamps) into one timeline.
// Captions, cues, animation and sidecar files all read from this, so they can't drift apart.
import type {Beat, Cue, Episode} from './schema';

export type Spoken = {text: string; start: number; end: number};
export type Word = Spoken & {beat: string};
export type BeatWindow = {id: string; start: number; end: number; words: Word[]};
export type TimingSource = 'aligned' | 'scaled' | 'estimated';
export type Timeline = {source: TimingSource; match: number | null; durationSec: number; beats: BeatWindow[]};
export type Voice = {durationSec: number; speechStart: number; speechEnd: number; words: Spoken[] | null};

const TAIL = 0.9; // hold after the last word
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const tokens = (s: string) => s.trim().split(/\s+/);

const syllables = (w: string) => {
	const digits = (w.match(/\d/g) ?? []).length;
	const letters = norm(w).replace(/\d/g, '');
	if (/^[A-Z]{2,5}$/.test(w.replace(/[^A-Za-z]/g, ''))) return letters.length + digits; // IRA, ETF: spelled out
	const groups = (letters.replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length;
	return Math.max(letters ? 1 : 0, groups) + digits || 1;
};
const pauseAfter = (w: string) => (/[.!?]["”']?$/.test(w) ? 2 : /[,;:]$/.test(w) ? 0.9 : 0);

/** Syllable-weighted guess, normalised so the whole script runs at `wpm`. */
export const estimate = (beats: Pick<Beat, 'id' | 'say'>[], wpm: number, from = 0.15, to?: number): Word[] => {
	const all = beats.flatMap((b) => tokens(b.say).map((text) => ({text, beat: b.id})));
	const units = all.map((w) => ({speak: 0.7 + syllables(w.text), pause: pauseAfter(w.text)}));
	const lastPause = units[units.length - 1].pause;
	const total = units.reduce((s, u) => s + u.speak + u.pause, 0) - lastPause;
	const span = to === undefined ? (all.length / wpm) * 60 : to - from;
	const k = span / total;
	let t = from;
	return all.map((w, i) => {
		const start = t;
		const end = start + units[i].speak * k;
		t = end + units[i].pause * k;
		return {...w, start, end};
	});
};

/**
 * Put spoken timestamps onto the script's own words (longest common subsequence).
 * Words the transcriber heard differently are interpolated between their neighbours.
 */
export const mapWords = (script: Word[], spoken: Spoken[]): {words: Word[]; match: number} => {
	const a = script.map((w) => norm(w.text));
	const heard = spoken.filter((w) => norm(w.text));
	const b = heard.map((w) => norm(w.text));
	const L = Array.from({length: a.length + 1}, () => new Uint16Array(b.length + 1));
	for (let i = a.length - 1; i >= 0; i--)
		for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] && a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
	const hit: (Spoken | null)[] = a.map(() => null);
	for (let i = 0, j = 0; i < a.length && j < b.length; ) {
		if (a[i] && a[i] === b[j]) hit[i++] = heard[j++];
		else if (L[i + 1][j] >= L[i][j + 1]) i++;
		else j++;
	}
	const matched = hit.filter(Boolean).length;
	if (!matched) return {words: script, match: 0};
	const lastEnd = heard[heard.length - 1].end;
	const words = script.map((w, i) => {
		const h = hit[i];
		if (h) return {...w, start: h.start, end: h.end};
		let p = i;
		while (p >= 0 && !hit[p]) p--;
		let n = i;
		while (n < hit.length && !hit[n]) n++;
		const lo = p >= 0 ? hit[p]!.end : Math.min(heard[0].start, hit[n]!.start);
		const hi = n < hit.length ? hit[n]!.start : Math.max(lastEnd, lo);
		const step = Math.max(0, hi - lo) / (n - p - 1);
		return {...w, start: lo + step * (i - p - 1), end: lo + step * (i - p)};
	});
	return {words, match: matched / a.length};
};

export const buildTimeline = (ep: Pick<Episode, 'beats' | 'wpm'>, voice: Voice | null): Timeline => {
	let words = estimate(ep.beats, ep.wpm);
	let source: TimingSource = 'estimated';
	let match: number | null = null;
	if (voice) {
		words = estimate(ep.beats, ep.wpm, voice.speechStart, voice.speechEnd);
		source = 'scaled';
		if (voice.words?.length) {
			const m = mapWords(words, voice.words);
			match = m.match;
			// Below half, the audio is a different script: spreading captions evenly is less wrong than trusting stray hits.
			if (m.match >= 0.5) {
				words = m.words;
				source = 'aligned';
			}
		}
	}
	const last = words[words.length - 1].end;
	const durationSec = Math.max(last + TAIL, voice ? voice.durationSec : 0); // never shorter than the voice
	const starts = ep.beats.map((b, i) => (i === 0 ? 0 : words.find((w) => w.beat === b.id)!.start));
	const beats = ep.beats.map((b, i) => ({
		id: b.id,
		start: starts[i],
		end: starts[i + 1] ?? durationSec,
		words: words.filter((w) => w.beat === b.id),
	}));
	return {source, match, durationSec, beats};
};

/** Index of the first word of `phrase` inside the beat, or -1. */
export const findPhrase = (say: string, phrase: string) => {
	const hay = tokens(say).map(norm);
	const need = tokens(phrase).map(norm);
	return hay.findIndex((_, i) => need.every((n, k) => hay[i + k] === n));
};

/** Seconds (absolute) for a cue inside a beat. */
export const cueTime = (win: BeatWindow, at: Cue | undefined, fallback = win.start): number => {
	if (at === undefined) return fallback;
	if (typeof at === 'number') return Math.min(win.start + at, win.end);
	const i = findPhrase(win.words.map((w) => w.text).join(' '), at);
	if (i < 0) throw new Error(`beat "${win.id}": cue "${at}" isn't in its line`);
	return win.words[i].start;
};

export type Chunk = {start: number; end: number; words: Word[]};

/** Short caption phrases: at most 4 words / 20 characters, always breaking at punctuation. */
export const captionChunks = (tl: Timeline, maxWords = 4, maxChars = 20): Chunk[] => {
	const groups: Word[][] = [];
	const len = (ws: Word[]) => ws.map((x) => x.text).join(' ').length;
	// Split a phrase so its lines come out even ("Pour in / an index fund," not "Pour in an index / fund,").
	const split = (phrase: Word[]) => {
		const best: {cost: number; cut: number}[] = [{cost: 0, cut: 0}];
		for (let i = 1; i <= phrase.length; i++) {
			best[i] = {cost: Infinity, cut: i - 1};
			for (let j = Math.max(0, i - maxWords); j < i; j++) {
				const n = len(phrase.slice(j, i));
				if (n > maxChars && i - j > 1) continue;
				const cost = best[j].cost + (Math.max(0, maxChars - n) + 4) ** 2;
				if (cost < best[i].cost) best[i] = {cost, cut: j};
			}
		}
		const out: Word[][] = [];
		for (let i = phrase.length; i > 0; i = best[i].cut) out.unshift(phrase.slice(best[i].cut, i));
		groups.push(...out);
	};
	for (const beat of tl.beats) {
		let from = 0;
		beat.words.forEach((w, i) => {
			if (pauseAfter(w.text) || i === beat.words.length - 1) {
				split(beat.words.slice(from, i + 1));
				from = i + 1;
			}
		});
	}
	return groups.map((words, i) => {
		const end = words[words.length - 1].end;
		const next = groups[i + 1]?.[0].start ?? tl.durationSec;
		return {words, start: i === 0 ? 0 : words[0].start, end: Math.min(next, end + 0.6)}; // clear the screen in long pauses
	});
};
