import React from 'react';
import {Img, staticFile} from 'remotion';
import {E, kf, mix, prog, shake, wobble} from '../../../story/lib/motion';
import {DIV} from '../facts';
import {At, Burst, Gift, GLOW, P, RedX, S, SantaHat, Snow, T, useT} from '../kit';

export const HookScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tGift = cue('L1', 'gift');
	const tSanta = cue('L1', 'Santa.');
	const tCame = cue('L2');
	const tPort = cue('L2', 'portfolio.', -0.05);
	const split = prog(frame, tGift, 16, E.out);
	const k = shake(frame, tGift, 16, 12);
	const card = s(tGift + 2);
	const up = s(tSanta - 8, 'snappy') * (1 - prog(frame, tCame - 2, 8));
	const back = s(tCame - 2, 'snappy');
	const y = mix(870, 1120, up * (1 - back)) - 60 * back;
	const rattle = Math.sin(frame * 1.25) * kf(frame, [0, tGift], [2, 8], E.in);
	const amt = s(tPort);
	const zoom = kf(frame, [0, 10, tGift], [0.72, 1, 1.22], E.out);
	return (
		<>
			<Snow glowY={900} strength={1.4} />
			<At y={305}><T size={94}>BEST CHRISTMAS</T></At>
			<At y={412}><T size={124} color={P.accent} style={{textShadow: GLOW}}>GIFT?</T></At>
			<At y={510} s={s(15, 'snappy')}><T size={40} weight={800}>NOT FROM SANTA. <span style={{color: P.accent}}>FROM MY PORTFOLIO.</span></T></At>
			<div style={{position: 'absolute', inset: 0, transform: `translate(${k.x}px,${k.y}px)`}}>
				{split < 1 && <At y={930} s={zoom} r={split > 0 ? 0 : rattle}><Gift split={split} /></At>}
				<Burst at={tGift} y={930} r={430} n={22} color={P.accent} />
				<At y={y + wobble(frame, 3, 1.2, 9)} s={mix(0.3, 1, card) * (1 + 0.05 * prog(frame, tGift + 16, 90))} o={card * 2} r={(1 - card) * -8} z={2}>
					<div style={{borderRadius: 60, boxShadow: `0 34px 80px rgba(0,0,0,.65), 0 0 70px rgba(0,200,5,.35)`}}>
						<Img src={staticFile('motion/ryld-christmas-dividend/assets/notification-redacted.png')} style={{width: 780, display: 'block'}} />
					</div>
				</At>
				<At y={770} s={up} r={wobble(frame, 7, 2, 5)} z={3}><SantaHat w={300} /></At>
				<At y={770} o={up} z={4}><RedX size={300} p={prog(frame, tSanta + 2, 9)} /></At>
				<At y={1130} s={amt * (1 + 0.04 * Math.max(0, Math.sin((frame - tPort) / 4)))} r={-3} z={5}><T size={196} color={P.accent} style={{textShadow: `0 0 60px rgba(0,200,5,.75), 0 8px 0 #033F05`}}>+{DIV}</T></At>
				<Burst at={tPort + 2} y={1130} r={440} n={24} />
			</div>
			<S at={0} n="whoosh" v={0.5} /><S at={15} n="pop" v={0.35} />
			<S at={tGift - 1} n="impact" v={0.45} /><S at={tGift + 4} n="chime" v={0.35} />
			<S at={tSanta + 3} n="stamp" v={0.45} />
			<S at={tPort} n="register" v={0.5} />
		</>
	);
};
