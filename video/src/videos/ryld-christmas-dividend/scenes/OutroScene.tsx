import {ChatCircleDots, HandPointing} from '@phosphor-icons/react';
import React from 'react';
import {E, mix, prog, wobble} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, Badge, Burst, FONT, Gift, GLOW, P, S, Snow, T, useT} from '../kit';

export const OutroScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tNot = cue('L11');
	const tAlways = cue('L12');
	const tMerry = cue('L13', undefined, -0.12);
	const tChrist = cue('L13', 'Christmas,');
	const tYall = cue('L13', "y'all.");
	const tAsk = cue('L14', undefined, -0.1);
	// the 108 shares drop in and the hook's gift box closes again
	const drop = prog(frame, tNot + 8, 20, E.in);
	const lid = 1 - s(tAlways + 2, 'heavy');
	const rise = prog(frame, tMerry - 4, 14, E.inOut);
	const disc = prog(frame, tNot, 9) * (1 - prog(frame, tMerry - 3, 7));
	const press = 1 + 0.02 * Math.sin((frame - tAsk) / 5);
	return (
		<>
			<Snow glowY={820} greenSnow strength={1.2} />
			{drop < 1 && <At y={mix(430, 860, drop)} s={s(tNot + 1) * mix(1, 0.55, drop)}><Badge size={72} solid>{FACTS.sharesAfter.value} SHARES</Badge></At>}
			<At y={mix(850, 770, rise)} s={s(tNot - 2, 'snappy') * mix(1, 0.5, rise)} r={wobble(frame, 1, 1.4, 2) + (frame > tMerry ? 3 * Math.sin(frame / 3) * Math.exp(-(frame - tMerry) / 14) : 0)}><Gift w={430} lid={Math.max(-0.04, lid)} /></At>
			<At y={1290} o={disc}><T size={36} weight={700} color={P.muted} ls={0}>Not financial advice • Always do your own research</T></At>

			<At y={330} s={s(tMerry + 2, 'snappy')}><T size={150}>MERRY</T></At>
			<At y={468} s={s(tChrist, 'snappy')}><T size={128} color={P.accent} style={{textShadow: GLOW}}>CHRISTMAS,</T></At>
			<At y={590} s={s(tYall)}><T size={110}>Y’ALL!</T></At>
			<Burst at={tYall} y={468} r={450} n={24} />

			<At y={1125} s={s(tAsk) * press}>
				<div style={{width: 800, padding: '46px 40px 40px', borderRadius: 56, background: P.paper, border: `5px solid ${P.accent}`, boxShadow: `0 0 ${60 + 18 * Math.sin(frame / 6)}px rgba(0,200,5,.42), 0 30px 70px rgba(0,0,0,.5)`, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 68, lineHeight: 1.12, letterSpacing: -2, color: '#fff'}}>
					What’s the <span style={{color: P.accent}}>best gift</span><br />you received<br />this morning?
					<div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 20}}>
						<ChatCircleDots size={84} weight="fill" color={P.accent} />
						<div style={{transform: `translateY(${8 * Math.sin(frame / 4)}px) rotate(180deg)`, height: 84}}><HandPointing size={84} weight="fill" color="#FFC83D" /></div>
					</div>
				</div>
			</At>
			<S at={tNot + 1} n="pop" v={0.3} /><S at={tNot + 27} n="coin" v={0.35} /><S at={tAlways + 8} n="thud" v={0.35} />
			<S at={tMerry} n="chime" v={0.45} /><S at={tAsk} n="pop" v={0.45} />
		</>
	);
};
