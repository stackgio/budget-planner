import {Check} from '@phosphor-icons/react';
import React from 'react';
import {E, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {At, Burst, FONT, GLOW, P, RedX, S, Sandwich, Snow, T, useT} from '../kit';

const Bubble: React.FC<{children: React.ReactNode; w?: number; flip?: boolean; bg?: string}> = ({children, w, flip, bg = '#fff'}) => (
	<div style={{position: 'relative', width: w, padding: '46px 54px', borderRadius: 64, background: bg, boxShadow: '0 30px 70px rgba(0,0,0,.55)'}}>
		<svg width={90} height={70} viewBox="0 0 90 70" style={{position: 'absolute', bottom: -50, left: flip ? undefined : 70, right: flip ? 70 : undefined, transform: flip ? 'scaleX(-1)' : undefined}}><path d="M12,0H84C70,30 44,56 4,66C20,46 20,20 12,0Z" fill={bg} /></svg>
		{children}
	</div>
);
const Dots: React.FC<{f: number; c: string}> = ({f, c}) => (
	<div style={{display: 'flex', gap: 16}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 28, height: 28, borderRadius: 14, background: c, transform: `translateY(${-12 * Math.max(0, Math.sin(f / 3.2 - i * 0.9))}px)`}} />)}</div>
);

export const LunchScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tKnow = cue('L6', 'know');
	const tSome = cue('L6', 'some');
	const tThink = cue('L6', "y'all");
	const tBro = cue('L6', 'Bro,', -0.05);
	const tBarely = cue('L6', 'barely');
	const tLunch = cue('L6', 'lunch.');
	const tRight = cue('L7', 'right,');
	const tBut = cue('L7', 'but', -0.1);
	const tDrop = cue('L7', 'chicken');
	const tNever = cue('L7', 'never');
	const tPaid = cue('L7', 'paid');
	const land = tDrop + 9;
	const dotsOut = 1 - prog(frame, tBro - 3, 5);
	const exit = prog(frame, tBut, 9, E.in);
	const fall = frame < land ? E.in(prog(frame, tDrop - 3, 12)) : 1;
	const squash = 0.16 * Math.exp(-Math.max(0, frame - land) / 5) * Math.cos((frame - land) / 2.2) * (frame >= land ? 1 : 0);
	const k = shake(frame, tNever + 3, 16, 12);
	const word = (at: number) => ({opacity: prog(frame, at, 3), display: 'inline-block', transform: `translateY(${(1 - s(at, 'snappy')) * 26}px)`});
	return (
		<>
			<Snow glowY={760} />
			{([[330, 520, tKnow, false], [730, 740, tSome, true], [380, 970, tThink, false]] as const).map(([x, y, at, flip], i) => (
				<At key={i} x={x} y={y + wobble(frame, i, 2, 7)} s={s(at) * dotsOut}><Bubble flip={flip} bg="#23292E"><Dots f={frame + i * 5} c={P.muted} /></Bubble></At>
			))}
			<At y={mix(720, -420, exit)} s={s(tBro)} r={mix(-2, -14, exit)}>
				<Bubble w={790}>
					<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.12, letterSpacing: -3, color: '#0B0D0F'}}>
						<span style={word(tBro)}>“Bro,</span> <span style={word(cue('L6', "that's"))}>that’s</span><br />
						<span style={{...word(tBarely), color: P.danger}}>barely enough</span><br />
						<span style={word(cue('L6', 'to'))}>to buy</span> <span style={word(tLunch)}>lunch.”</span>
					</div>
				</Bubble>
			</At>
			<At y={1110} s={s(tRight - 3) * (1 - exit)}>
				<div style={{width: 170, height: 170, borderRadius: 85, background: P.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: GLOW}}><Check size={104} weight="bold" color="#041205" /></div>
			</At>
			<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x}px,${k.y}px)`}}>
				{frame >= tDrop - 3 && <div style={{position: 'absolute', left: 540, top: mix(-300, 740, fall), transform: `translate(-50%,-100%) scale(${1 + squash}, ${1 - squash})`, transformOrigin: '50% 100%'}}><Sandwich w={560} /></div>}
				<At y={545} o={prog(frame, tNever, 2)} s={1.35 - 0.35 * s(tNever, 'snappy')} z={4}><RedX size={440} p={prog(frame, tNever, 7)} /></At>
				<At y={860} s={s(land + 2, 'snappy')}><T size={78}>A chicken sandwich</T></At>
				<At y={1010} s={s(tNever)} r={-2}><T size={156} color={P.accent} style={{textShadow: GLOW}}>has NEVER</T></At>
				<At y={1180} s={s(tPaid)}><T size={122} color={P.accent} style={{textShadow: GLOW}}>paid me back.</T></At>
				<Burst at={tPaid + 4} y={1100} r={450} n={20} />
			</div>
			{[tKnow, tSome, tThink].map((t, i) => <S key={i} at={t} n="pop" v={0.25} />)}
			<S at={tBro} n="pop" v={0.45} /><S at={tRight - 2} n="click" v={0.5} /><S at={tBut} n="whoosh-soft" v={0.4} />
			<S at={land} n="thud" v={0.5} /><S at={tNever + 2} n="stamp" v={0.55} /><S at={tPaid + 4} n="chime" v={0.35} />
		</>
	);
};
