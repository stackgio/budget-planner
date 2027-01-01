import React from 'react';
import {BookmarkSimple, PaperPlaneTilt, type Icon} from '@phosphor-icons/react';
import {E} from '../../../story/lib/motion';
import {At, Bento, C, Glass, Ring, S, T, useT} from '../kit';

const Btn: React.FC<{x: number; at: number; hit: number; end: number; icon: Icon; lines: [string, string]}> = ({x, at, hit, end, icon: I, lines}) => {
	const {t, s, p, pop} = useT();
	const k = s(at, 'bouncy');
	const on = p(hit, 0.25);
	const bob = Math.sin(t * 3.1 + x) * 7;
	return (
		<At x={x} y={790 + (1 - k) * 260 + bob} s={(0.6 + 0.4 * k) * pop(hit, 0.15, 0.5) * pop(end, 0.08, 0.5)} o={k}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
				<Glass w={296} h={296} r={84} green={on > 0.4} glow={0.2 + 0.95 * on}>
					<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${I === PaperPlaneTilt ? -8 * on : 0}deg)`}}><I size={168} weight={on > 0.4 ? 'fill' : 'bold'} color={on > 0.4 ? C.gHi : '#fff'} style={{filter: on > 0.4 ? 'drop-shadow(0 0 22px rgba(16,185,129,.9))' : undefined}} /></div>
				</Glass>
				<div><T size={48} weight={900}>{lines[0]}</T><T size={48} weight={900} color={C.gHi}>{lines[1]}</T></div>
			</div>
		</At>
	);
};

/** Dashboard falls out of focus; two actions step forward. */
export const CtaScene: React.FC = () => {
	const {c, p} = useT();
	const save = c('L14', 'Save'), send = c('L14', 'send'), ready = c('L14', 'start');
	const q = p(0, 0.55, E.inOut);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, opacity: 1 - 0.66 * q, filter: q > 0.01 ? `blur(${24 * q}px)` : undefined, transform: `scale(${1 - 0.08 * q})`, transformOrigin: '540px 758px'}}><Bento /></div>
			<Btn x={352} at={save - 0.02} hit={save + 0.2} end={ready} icon={BookmarkSimple} lines={['Save for', 'next paycheck']} />
			<Btn x={728} at={save + 0.14} hit={send} end={ready + 0.15} icon={PaperPlaneTilt} lines={['Send to', 'a friend']} />
			<Ring at={save + 0.2} x={352} y={700} r={330} /><Ring at={send} x={728} y={700} r={330} />
			<At y={1262} o={0.75 * p(save + 0.6, 0.6)}><T size={38} weight={600} color={C.body} ls={0}>@stackwithgio</T></At>
			<S at={0} n="whoosh-soft" v={0.35} /><S at={save + 0.2} n="pop" v={0.45} /><S at={send} n="whoosh" v={0.35} /><S at={ready} n="chime" v={0.22} />
		</>
	);
};
