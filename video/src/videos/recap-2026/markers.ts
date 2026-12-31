// Writes the sync map (cuts, sounds, captions) from the same functions the video uses.
import {readFileSync, writeFileSync} from 'fs';
import {narrationFromWords} from '../../story/lib/narration';
import {SCRIPT} from './script';
import {sfxList} from './sfx';
import {FPS, SHOTS, makeCue, shotWindows, totalSec} from './timeline';

const words = JSON.parse(readFileSync('public/voice/recap-2026/alignment.json', 'utf8')).words;
const n = narrationFromWords(SCRIPT, words);
const F = (s: number) => Math.round(s * FPS), tc = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}`;
const shots = shotWindows(n);
const markers = {
	fps: FPS, durationSec: totalSec(n), durationFrames: Math.ceil(totalSec(n) * FPS),
	shots: shots.map((s, i) => ({shot: s.id, scene: s.scene, trigger: `${SHOTS[i][2]}${SHOTS[i][3] ? ` "${SHOTS[i][3]}"` : ''}`, transition: s.tr, inSec: +s.cut.toFixed(3), outSec: +s.end.toFixed(3), inFrame: F(s.cut), outFrame: F(s.end)})),
	sfx: sfxList(n, makeCue(n)).map(([t, name, volume]) => ({sec: +Math.max(0, t).toFixed(3), frame: Math.max(0, F(t)), name, volume})).sort((a, b) => a.sec - b.sec),
	words: n.lines.flatMap((l) => l.words.map((w) => ({line: l.id, text: w.text, start: w.start, end: w.end}))),
};
writeFileSync('projects/recap-2026/markers.json', JSON.stringify(markers, null, 1));
const st = (s: number) => { const ms = Math.round(s * 1000); const p = (x: number, k = 2) => String(x).padStart(k, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
writeFileSync('projects/recap-2026/captions.srt', n.lines.filter((l) => l.id !== 'L2' || !words.some((w: {unspoken?: boolean}) => w.unspoken)).map((l, i) => `${i + 1}\n${st(l.start)} --> ${st(l.end)}\n${l.text}\n`).join('\n'));
const gaps = shots.map((s) => s.end - s.cut);
console.log(`${shots.length} shots, longest ${Math.max(...gaps).toFixed(2)}s, ${markers.sfx.length} sfx, ${tc(totalSec(n))}`);
for (const s of markers.shots) console.log(`| ${tc(s.inSec)} | ${s.inFrame}-${s.outFrame} | ${s.scene} | ${s.shot} | ${s.trigger} | ${s.transition} |`);
