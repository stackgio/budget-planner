import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {E, kf} from '../../story/lib/motion';
import type {Narration, Word} from '../../story/lib/narration';
import {FONT, P} from '../credit-over-debit/kit';
import {CAPTION_Y, L, W} from './layout';

/** These lines are already on screen word for word as the title. */
const IN_TITLE = ['L1', 'L2', 'L14'];

const fits = (ws: Word[]) => ws.length <= 3 && ws.map((w) => w.text).join(' ').length <= 17;

/** Split each phrase into the fewest even pages, so no word is left alone on screen. */
const pages = (n: Narration) => {
	const out: Word[][] = [];
	for (const l of n.lines.filter((x) => !IN_TITLE.includes(x.id))) {
		let phrase: Word[] = [];
		l.words.forEach((w, i) => {
			phrase.push(w);
			if (!/[.,?:]$/.test(w.text) && i < l.words.length - 1) return;
			for (let k = 1; k <= phrase.length; k++) {
				const ps = Array.from({length: k}, (_, j) => phrase.slice(Math.round((j * phrase.length) / k), Math.round(((j + 1) * phrase.length) / k)));
				if (!ps.every(fits)) continue;
				out.push(...ps);
				break;
			}
			phrase = [];
		});
	}
	return out;
};

export const Captions: React.FC<{narration: Narration}> = ({narration}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps + 0.04;
	const ps = React.useMemo(() => pages(narration), [narration]);
	const page = ps.find((p, i) => t >= p[0].start && t < Math.min(ps[i + 1]?.[0].start ?? 1e9, p[p.length - 1].end + 0.35));
	if (!page) return null;
	return (
		<div style={{position: 'absolute', left: L, width: W, top: CAPTION_Y, height: 90, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontFamily: FONT, fontWeight: 900, fontSize: 72, letterSpacing: -2, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
			{page.map((w, k) => {
				const said = t >= w.start;
				const now = said && t < (page[k + 1]?.start ?? w.end + 0.12);
				const p = kf(t, [w.start, w.start + 0.13], [0, 1], E.back);
				return (
					<span key={k} style={{color: now ? P.accent : '#fff', opacity: said ? 1 : 0.35, transform: `scale(${0.92 + 0.08 * p})`, textShadow: '0 5px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.8)'}}>
						{w.text.replace(/[.,:]$/, '')}
					</span>
				);
			})}
		</div>
	);
};
