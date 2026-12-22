import type {Chunk} from './timing';

const stamp = (sec: number, sep: ',' | '.') => {
	const ms = Math.round(sec * 1000);
	const p = (n: number, w = 2) => String(n).padStart(w, '0');
	return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
};
const text = (c: Chunk) => c.words.map((w) => w.text).join(' ');

export const toSrt = (chunks: Chunk[]) =>
	chunks.map((c, i) => `${i + 1}\n${stamp(c.start, ',')} --> ${stamp(c.end, ',')}\n${text(c)}\n`).join('\n');
export const toVtt = (chunks: Chunk[]) =>
	'WEBVTT\n\n' + chunks.map((c) => `${stamp(c.start, '.')} --> ${stamp(c.end, '.')}\n${text(c)}\n`).join('\n');
