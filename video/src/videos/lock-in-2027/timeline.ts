import alignment from '../../../public/voice/lock-in-2027/alignment.json';
import {CONFIG} from './config';
import {LINES, type LineId} from './script';

export type Word = {text: string; start: number; end: number};
const all = (alignment as {words: Word[]}).words;
export const VOICE_SEC = 49.632653;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const LINE_WORDS = {} as Record<LineId, Word[]>;
let k = 0;
for (const [id, text] of LINES) {
	LINE_WORDS[id] = text.split(' ').map((tok) => {
		const w = all[k++];
		if (!w || norm(w.text) !== norm(tok)) throw new Error(`script/voice mismatch at ${id}: "${tok}" vs "${w?.text}"`);
		return w;
	});
}
/** Raw start (or end) of a spoken word. n = nth occurrence in the line. */
export const word = (line: LineId, w: string, n = 0, edge: 'start' | 'end' = 'start') => {
	const hit = LINE_WORDS[line].filter((x) => norm(x.text) === norm(w))[n];
	if (!hit) throw new Error(`no word "${w}" (#${n}) in ${line}`);
	return hit[edge];
};
/** Animation cue: slightly ahead of the word so the impact lands on it. */
export const cue = (line: LineId, w: string, n = 0) => word(line, w, n) - CONFIG.visualLead;

const cutAt = (line: LineId, nudge = 0) => LINE_WORDS[line][0].start - 0.1 + nudge;
const N = CONFIG.beatNudge;
/** Beat cuts, in seconds. */
export const CUT = {
	noise: cutAt('L2', N.noise),
	reality: cutAt('L5', N.reality),
	stack: cutAt('L7', N.stack),
	friction: cutAt('L10', N.friction),
	integrity: cutAt('L14', N.integrity),
	year: cutAt('L15', N.year),
	identity: cutAt('L16', N.identity),
	comment: cutAt('L17', N.comment),
	share: cutAt('L19', N.share),
};
/** Send arrow: launch, then the moment its curl has closed into the clock ring. */
export const ARROW = {go: word('L19', '2027') + 0.12, closed: word('L20', 'in') - 0.02};

export const loopSec = (cfg = CONFIG.loopDuration) => Math.max(cfg, VOICE_SEC);
export const loopFrames = (fps: number, cfg = CONFIG.loopDuration) => Math.ceil(loopSec(cfg) * fps - 0.02);

export type Marker = {t: number; sfx: 'impact' | 'whoosh' | 'tick' | 'pop' | 'slice' | 'lock' | 'riser' | 'chime' | 'click' | 'sweep' | 'type'; gain: number; label: string};
/** Audio-sync cues. make_sfx.py renders these; they are also exported as CSV for your editor. */
export const markers = (L = loopSec()): Marker[] => {
	const m: Marker[] = [];
	const a = (t: number, sfx: Marker['sfx'], gain: number, label: string) => m.push({t: +(((t % L) + L) % L).toFixed(4), sfx, gain, label});
	a(0, 'impact', 1, 'HOOK slam (loop point)');
	for (const s of [1, 2, 3]) a(s, 'tick', 0.9, `clock ${s}`);
	a(cue('L1', 'lock'), 'lock', 0.8, 'LOCK IN dial click');
	a(CUT.noise, 'whoosh', 0.8, 'whip: noise');
	a(cue('L3', 'let'), 'pop', 0.6, 'chatter gets loud');
	a(cue('L4', 'opinions') - 0.05, 'slice', 1, 'razor slices chatter');
	a(cue('L4', 'bills'), 'impact', 0.7, 'BILLS');
	a(CUT.reality + 0.05, 'impact', 0.75, 'NOBODY');
	a(cue('L6', 'you'), 'slice', 0.6, 'halves rejoin');
	a(cue('L6', 'yourself'), 'impact', 0.8, 'YOURSELF');
	a(CUT.stack, 'whoosh', 0.8, 'whip: cards');
	a(word('L7', 'down'), 'click', 1, 'check 1');
	a(cue('L8', 'start'), 'pop', 0.7, 'card 2');
	a(word('L8', 'months'), 'click', 1, 'check 2');
	a(cue('L9', 'do'), 'pop', 0.7, 'card 3');
	a(word('L9', 'do', 1), 'click', 1, 'check 3');
	a(cue('L10', 'get'), 'impact', 0.5, 'quad 1');
	a(cue('L11', 'take'), 'impact', 0.5, 'quad 2');
	a(cue('L12', 'make'), 'impact', 0.5, 'quad 3');
	a(cue('L13', 'learn'), 'impact', 0.6, 'quad 4');
	a(word('L13', 'them'), 'whoosh', 0.45, 'grid lock-up');
	a(CUT.integrity, 'whoosh', 0.7, 'whip: integrity');
	a(cue('L14', 'excuses') + 0.12, 'slice', 0.9, 'EXCUSES struck');
	a(cue('L14', 'promises') + 0.1, 'lock', 1, 'padlock shut');
	a(CUT.year, 'whoosh', 0.7, 'iris: one year');
	a(word('L15', 'got') - 1.5, 'riser', 0.8, '365 surge');
	a(word('L15', 'got'), 'impact', 0.75, '100%');
	a(cue('L15', 'see'), 'whoosh', 0.6, 'fly through ring');
	a(cue('L16', 'proud'), 'chime', 0.5, 'PROUD');
	a(CUT.comment, 'whoosh', 0.6, 'card up');
	for (let i = 0; i < 6; i++) a(cue('L17', 'goal') + i * 0.07, 'type', 0.8, 'type');
	a(cue('L17', 'comments'), 'pop', 0.8, 'comment pulse');
	a(cue('L18', 'a'), 'sweep', 0.6, 'date rolls to 2027');
	a(cue('L18', 'come'), 'pop', 0.7, 'SAVE badge');
	a(cue('L18', 'did'), 'chime', 0.7, 'DID IT');
	a(CUT.share, 'whoosh', 0.8, 'whip: send');
	a(cue('L19', 'win'), 'lock', 0.6, 'rings link');
	a(ARROW.go, 'whoosh', 1, 'send arrow sweeps');
	a(cue('L20', 'lock'), 'lock', 0.9, 'LOCK IN');
	a(L - 0.5, 'riser', 0.6, 'into loop');
	return m.sort((x, y) => x.t - y.t);
};
