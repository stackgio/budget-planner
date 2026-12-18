import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Narration} from '../lib/narration';
import {springs} from '../lib/motion';
import {story, type Palette} from '../theme';

type W = {text: string; start: number; end: number};
type Page = {words: W[]; start: number; end: number};

const paginate = (n: Narration, maxChars: number, maxWords: number): Page[] => {
	const pages: Page[] = [];
	for (const line of n.lines) {
		let cur: Page | null = null;
		for (const w of line.words) {
			const len = cur ? cur.words.map((x) => x.text).join(' ').length + 1 + w.text.length : w.text.length;
			const breakHere = cur && (len > maxChars || cur.words.length >= maxWords || /[.,:?!]$/.test(cur.words[cur.words.length - 1].text));
			if (!cur || breakHere) {
				if (cur) pages.push(cur);
				cur = {words: [], start: w.start, end: w.end};
			}
			cur.words.push(w);
			cur.end = w.end;
		}
		if (cur) pages.push(cur);
	}
	return pages;
};

/**
 * Bold word-by-word captions in a custom band (e.g. the upper-middle third,
 * clear of platform UI). Each word springs in on the frame it is spoken; the
 * word being said glows in the accent colour. Frame-rate independent.
 * Use via VideoDef.captions: `captions: kineticCaptions({top: 620})`.
 */
export const KineticCaptions: React.FC<{
	narration: Narration;
	paletteAt: (frame: number) => Palette;
	top: number;
	left?: number;
	right?: number;
	fontSize?: number;
	maxChars?: number;
	maxWords?: number;
}> = ({narration, paletteAt, top, left = story.safe.left, right = 162, fontSize = 70, maxChars = 18, maxWords = 3}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const pages = React.useMemo(() => paginate(narration, maxChars, maxWords), [narration, maxChars, maxWords]);
	const idx = pages.findIndex((p, i) => t >= p.start - 0.04 && t < Math.min(pages[i + 1]?.start ?? Infinity, p.end + 0.5) - 0.04);
	if (idx < 0) return null;
	const page = pages[idx];
	const pal = paletteAt(frame);
	return (
		<div
			style={{
				position: 'absolute',
				left,
				right,
				top,
				display: 'flex',
				justifyContent: 'center',
				flexWrap: 'wrap',
				columnGap: fontSize * 0.3,
				fontFamily: story.font,
				fontSize,
				fontWeight: 900,
				letterSpacing: -1.5,
				textTransform: 'uppercase',
				lineHeight: 1.08,
			}}
		>
			{page.words.map((w, i) => {
				const local = (t - (w.start - 0.04)) * fps;
				const p = spring({frame: local, fps, config: springs.snappy});
				const speaking = t >= w.start - 0.04 && t < w.end + 0.06;
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							color: speaking ? pal.accent : pal.ink,
							opacity: local < 0 ? 0 : Math.min(1, p * 1.6),
							transform: `translateY(${(1 - p) * 26}px) scale(${(0.82 + 0.18 * p) * (speaking ? 1.05 : 1)})`,
							transformOrigin: '50% 70%',
							textShadow: speaking ? `0 0 28px ${pal.accentSoft}, 0 0 10px ${pal.accentSoft}` : '0 4px 18px rgba(0,0,0,0.6)',
						}}
					>
						{w.text.replace(/[.,?]$/, '')}
					</span>
				);
			})}
		</div>
	);
};

export const kineticCaptions =
	(opts: Omit<React.ComponentProps<typeof KineticCaptions>, 'narration' | 'paletteAt'>): React.FC<{narration: Narration; paletteAt: (frame: number) => Palette}> =>
	(p) => <KineticCaptions {...p} {...opts} />;
