// Exports BEATS (script.ts) as CapCut-friendly markers + an SRT of the spoken words.
// Usage (from video/): npx tsx projects/first-100-split/export-markers.ts
import {readFileSync, writeFileSync} from 'fs';
import {BEATS, SCRIPT} from '../../src/videos/first-100-split/script';
import {cueSec, narrationFromWords, wordsFromAlignmentJson} from '../../src/story/lib/narration';

const words = wordsFromAlignmentJson(JSON.parse(readFileSync('public/voice/first-100-split/alignment.json', 'utf8')));
const n = narrationFromWords(SCRIPT, words);
const tc = (sec: number, sep = '.') => {
	const ms = Math.max(0, Math.round(sec * 1000));
	const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`;
};
const rows = BEATS.map((b) => {
	const t = b.atZero ? 0 : cueSec(n, b.line, b.word) + (b.offset ?? 0);
	return {...b, t, frame60: Math.round(t * 60)};
});
writeFileSync('projects/first-100-split/markers.csv', 'id,timecode,seconds,frame@60fps,beat,spoken_cue\n' +
	rows.map((r) => `${r.id},${tc(r.t)},${r.t.toFixed(2)},${r.frame60},"${r.label}","${r.line}${r.word ? ' · ' + r.word : ' (line start)'}"`).join('\n') + '\n');
// SRT: one cue per script line, split into ≤ 6-word chunks for vertical captions
let i = 0;
const srt: string[] = [];
for (const l of n.lines) for (let k = 0; k < l.words.length; k += 6) {
	const ch = l.words.slice(k, k + 6);
	srt.push(`${++i}\n${tc(ch[0].start, ',')} --> ${tc(ch[ch.length - 1].end, ',')}\n${ch.map((w) => w.text).join(' ')}\n`);
}
writeFileSync('projects/first-100-split/captions.srt', srt.join('\n'));
console.log(rows.map((r) => `${tc(r.t)}  ${r.id}  ${r.label}`).join('\n'));
