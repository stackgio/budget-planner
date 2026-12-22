import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {toSrt} from './captions';
import {episodeSchema} from './schema';
import {shelfAt, timedActions} from './shelf';
import {blend} from './theme';
import {buildTimeline, captionChunks, cueTime, findPhrase, mapWords, estimate, type Spoken} from './timing';

const raw = () => JSON.parse(readFileSync(new URL('../../scripts/index-funds-vs-accounts-vs-hype/episode.json', import.meta.url), 'utf8'));
const ep = episodeSchema.parse(raw());
const beats = [
	{id: 'a', say: 'Your Roth IRA is a 401(k), kind of.'},
	{id: 'b', say: 'But not really.'},
];
const say = (text: string, from = 1, step = 0.5): Spoken[] => text.split(' ').map((t, i) => ({text: t, start: from + i * step, end: from + i * step + 0.4}));

test('estimated words are in order and land on the requested span', () => {
	const w = estimate(beats, 165, 2, 10);
	assert.equal(w[0].start, 2);
	assert.ok(Math.abs(w[w.length - 1].end - 10) < 1e-9);
	w.slice(1).forEach((x, i) => assert.ok(x.start >= w[i].end - 1e-9));
});

test('spoken timestamps map onto the script, bridging misheard words', () => {
	const {words, match} = mapWords(estimate(beats, 165), say('your roth IRA is a 401k kinda but not really'));
	assert.equal(words[5].text, '401(k),');
	assert.equal(words[5].start, 3.5); // punctuation doesn't block the match
	assert.equal(words[8].start, 4.5); // "But" stays exact after "kind of" -> "kinda"
	assert.ok(words[6].start >= words[5].end && words[7].end <= words[8].start);
	assert.ok(match > 0.75 && match < 1);
});

test('a misheard first or last word still gets sane times', () => {
	const {words} = mapWords(estimate(beats, 165), say('yer roth ira is a 401k kind of but not rarely'));
	words.forEach((w, i) => assert.ok(w.end >= w.start && (!i || w.start >= words[i - 1].start), w.text));
	assert.equal(words[0].start, 1);
	assert.ok(Math.abs(words[words.length - 1].end - 6.4) < 1e-9);
});

test('timing source: aligned, scaled, or estimated', () => {
	const v = {durationSec: 12, speechStart: 0.5, speechEnd: 11};
	const e = {beats: ep.beats.slice(0, 2), wpm: 165};
	assert.equal(buildTimeline(e, null).source, 'estimated');
	const scaled = buildTimeline(e, {...v, words: null});
	assert.equal(scaled.source, 'scaled');
	assert.equal(scaled.durationSec, 12); // never shorter than the voice
	assert.equal(buildTimeline(e, {...v, words: say('totally different recording about cooking pasta')}).source, 'scaled');
	assert.equal(buildTimeline(e, {...v, words: say(e.beats.map((b) => b.say).join(' '), 0, 0.3)}).source, 'aligned');
});

test('cues find phrases, ignore punctuation, and explain a miss', () => {
	assert.equal(findPhrase(beats[0].say, 'roth ira'), 1);
	const tl = buildTimeline({beats: beats as never, wpm: 165}, null);
	assert.equal(cueTime(tl.beats[1], 'not'), tl.beats[1].words[1].start);
	assert.throws(() => cueTime(tl.beats[1], 'banana'), /beat "b": cue "banana"/);
});

test('captions cover every word once, never overlap, and fill frame 0', () => {
	const tl = buildTimeline(ep, null);
	const c = captionChunks(tl);
	assert.equal(c.flatMap((x) => x.words).length, tl.beats.flatMap((b) => b.words).length);
	assert.equal(c[0].start, 0);
	c.slice(1).forEach((x, i) => assert.ok(x.start >= c[i].end - 1e-9));
	assert.match(toSrt(c), /^1\n00:00:00,000 --> 00:00:0\d,\d{3}\nYour Roth IRA is\n/);
});

test('swap trades slots, focus dims the rest', () => {
	const tl = buildTimeline(ep, null);
	const acts = timedActions(ep, tl);
	const before = shelfAt(ep, acts, 0);
	const after = shelfAt(ep, acts, tl.beats[2].start - 0.05);
	assert.deepEqual([before.index.slot, before.k401.slot], [1, 2]);
	assert.deepEqual([after.index.slot, after.k401.slot], [2, 1]);
	const focus = shelfAt(ep, acts, tl.beats[2].start + 1);
	assert.deepEqual([focus.roth.focus, focus.hype.dim, focus.hype.focus], [1, 1, 0]);
});

test('spec mistakes are caught', () => {
	const bad = (edit: (e: ReturnType<typeof raw>) => void) => {
		const e = raw();
		edit(e);
		return episodeSchema.safeParse(e).success;
	};
	assert.equal(bad(() => {}), true);
	assert.equal(bad((e) => (e.beats[1].actions[1].buckets = ['index', 'nope'])), false);
	assert.equal(bad((e) => e.beats.pop()), false); // no CTA
	assert.equal(bad((e) => (e.buckets.length = 3)), false);
	assert.equal(bad((e) => delete e.disclaimer), false);
});

test('blending a colour with itself changes nothing', () => {
	assert.equal(blend([{color: '#1e9e57', weight: 1}, {color: '#1e9e57', weight: 3}]), '#1e9e57');
});
