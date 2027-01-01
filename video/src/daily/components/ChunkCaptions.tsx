import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {E, kf, sp} from '../../story/lib/motion';
import {dmm} from '../theme';
import type {TimedWord} from './WordCaptions';

/**
 * v2 kinetic captions (creator brief 2026-12-30): 1–3 words on screen at a time, synced to the
 * narration's word timestamps, the word being spoken highlighted in emerald.
 *
 * - A chunk never holds more than `maxWords` tokens or `maxChars` characters (one line) and always
 *   breaks after . , ? ! — …
 * - `merge` turns a run of spoken words into ONE display token, so numbers never split and
 *   spelled-out tickers read normally: [[4, 8, '$244'], [12, 14, 'VOO']] (inclusive word indices).
 */
export type Chunk = {from: number; to: number; tokens: {text: string; at: number; end: number}[]};

export const buildChunks = (words: TimedWord[], fps: number, offset: number, opts: {maxWords?: number; maxChars?: number; merge?: [number, number, string][]} = {}): Chunk[] => {
	const max = opts.maxWords ?? 3;
	const maxChars = opts.maxChars ?? 16; // keeps a chunk on ONE line at 88 px
	const f = (s: number) => Math.round(s * fps) + offset;
	// 1) tokens (merged spans become one token)
	const toks: {text: string; at: number; end: number; brk: boolean}[] = [];
	for (let i = 0; i < words.length; i++) {
		const m = (opts.merge ?? []).find(([a]) => a === i);
		if (m) {
			const [a, b, text] = m;
			toks.push({text, at: f(words[a].start), end: f(words[b].end), brk: /[.,?!—…]$/.test(words[b].text)});
			i = b;
			continue;
		}
		const w = words[i];
		if (!/[\p{L}\p{N}]/u.test(w.text)) {
			// a pause mark the TTS returns as its own "word" ("--", "—", "..."): break there, show nothing
			if (toks.length) toks[toks.length - 1].brk = true;
			continue;
		}
		toks.push({text: w.text, at: f(w.start), end: f(w.end), brk: /[.,?!—…]$/.test(w.text)});
	}
	// 2) chunks of <= max tokens, breaking at punctuation
	const chunks: Chunk[] = [];
	let cur: Chunk | null = null;
	toks.forEach((t, i) => {
		if (cur && cur.tokens.map((x) => x.text).join(' ').length + 1 + t.text.length > maxChars) {
			chunks.push(cur);
			cur = null;
		}
		if (!cur) cur = {from: t.at, to: t.end, tokens: []};
		cur.tokens.push({text: t.text, at: t.at, end: t.end});
		cur.to = t.end;
		if (t.brk || cur.tokens.length >= max || i === toks.length - 1) {
			chunks.push(cur);
			cur = null;
		}
	});
	for (let i = 0; i < chunks.length - 1; i++) chunks[i].to = chunks[i + 1].from; // no gaps
	return chunks;
};

export const ChunkCaptions: React.FC<{chunks: Chunk[]; y: number; size?: number; lastHold?: number}> = ({chunks, y, size = 88, lastHold = 30}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const idx = chunks.findIndex((c, i) => frame >= (i === 0 ? -1e9 : c.from) && (i === chunks.length - 1 ? frame < c.to + lastHold : frame < c.to));
	if (idx < 0) return null;
	const c = chunks[idx];
	const enter = idx === 0 ? 1 : sp(frame, fps, c.from - 1, 'snappy');
	const exitAt = idx === chunks.length - 1 ? c.to + lastHold - 6 : c.to - 2;
	const exit = kf(frame, [exitAt, exitAt + 4], [0, 1], E.in);
	return (
		<div
			style={{
				position: 'absolute',
				left: dmm.safe.left,
				width: dmm.width - dmm.safe.left - dmm.safe.right,
				top: y,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				columnGap: size * 0.24,
				fontFamily: dmm.font,
				fontSize: size,
				fontWeight: 900,
				lineHeight: 1.04,
				letterSpacing: -size * 0.02,
				textTransform: 'uppercase',
				opacity: 1 - exit,
				transform: `translateY(${(1 - enter) * 22}px) scale(${0.94 + 0.06 * enter})`,
				textShadow: '0 6px 18px rgba(0,0,0,0.55)',
			}}
		>
			{c.tokens.map((t, i) => {
				// exactly one active word: the latest token that has started (the first token before it starts)
				const started = c.tokens.filter((x) => frame >= x.at - 1).length;
				const activeIdx = Math.max(0, started - 1);
				const active = i === activeIdx;
				const upcoming = i > activeIdx;
				const pop = active ? 1 + 0.06 * (1 - sp(frame, fps, t.at - 1, 'snappy')) : 1;
				return (
					<span key={i} style={{display: 'inline-block', color: active ? dmm.color.accent : dmm.color.ink, opacity: upcoming ? 0.55 : 1, transform: `scale(${pop})`}}>
						{t.text}
					</span>
				);
			})}
		</div>
	);
};
