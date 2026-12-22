import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Chunk} from '../lib/timing';
import {C, FONT, FPS, zone} from '../lib/theme';
import {fit, usePop} from './ui';

export const Captions: React.FC<{chunks: Chunk[]}> = ({chunks}) => {
	const sec = useCurrentFrame() / FPS;
	const pop = usePop();
	const c = chunks.find((x) => sec >= x.start && sec < x.end);
	if (!c) return null;
	const text = c.words.map((w) => w.text).join(' ');
	const size = fit(text, 860, 80);
	const active = c.words.reduce((k, w, i) => (sec >= w.start ? i : k), 0);
	const p = c === chunks[0] ? 1 : pop(c.start, 16);
	return (
		<div style={{position: 'absolute', left: 90, width: 900, top: zone.captions.top, height: zone.captions.height, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: -1.5, lineHeight: 1.1, whiteSpace: 'nowrap', transform: `scale(${0.86 + 0.14 * p})`, display: 'flex', gap: size * 0.02}}>
				{c.words.map((w, i) => (
					// The pill is padding on every word, so moving the highlight never shifts the line.
					<span key={i} style={{padding: `${size * 0.06}px ${size * 0.14}px`, borderRadius: size * 0.22, background: i === active ? C.ink : 'transparent', color: i === active ? '#fff' : C.ink}}>
						{w.text}
					</span>
				))}
			</div>
		</div>
	);
};
