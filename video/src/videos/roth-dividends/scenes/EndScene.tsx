import {ArrowsClockwise, BowlFood} from '@phosphor-icons/react';
import React from 'react';
import {mix, shake} from '../../../story/lib/motion';
import {At, Bg, P, S, T, useT} from '../kit';

export const EndScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const a = s(1, 'snappy');
	const b = s(6, 'snappy');
	const or = s(12, 'bouncy');
	const tR = cue('L18', 'reinvest') - 2;
	const tF = cue('L18', 'cashing') - 2;
	const pulse = (t: number) => (frame < t ? 0 : Math.max(0, 1 - (frame - t) / 16)) * 0.05;
	const k = shake(frame, 7, 12, 12);
	const Row: React.FC<{y: number; x: number; bg: string; at: number; children: React.ReactNode}> = ({y, x, bg, at, children}) => (
		<At x={x} y={y} s={1 + pulse(at)}><div style={{width: 890, height: 440, borderRadius: 60, background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4}}>{children}</div></At>
	);
	return (
		<>
			<Bg />
			<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x}px,${k.y}px)`}}>
				{Row({y: 510, x: mix(-600, 540, a), bg: P.accent, at: tR, children: <><div style={{display: 'flex', transform: `rotate(${frame * 2.5}deg)`}}><ArrowsClockwise size={112} weight="bold" color="#06140B" /></div><T size={236} color="#06140B">DRIP</T></>})}
				{Row({y: 1000, x: mix(1700, 540, b), bg: '#FFFFFF', at: tF, children: <><BowlFood size={140} weight="fill" color="#090B0E" /><T size={156} color="#090B0E">CHIPOTLE?</T></>})}
				<At y={755} s={or} z={5}><div style={{width: 146, height: 146, borderRadius: 100, background: P.bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={68}>OR</T></div></At>
				<At y={1295} o={or}><T size={38} color={P.muted} weight={800} ls={0}>@stackwithgio</T></At>
			</div>
			<S at={1} n="whoosh" v={0.45} /><S at={7} n="thud" v={0.45} /><S at={tR} n="pop" /><S at={tF} n="pop" />
		</>
	);
};
