import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, mix, wobble} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, Bg, Burst, Cam, Card, Flash, G, g, hash, P, RED, Rings, S, T, useT} from '../kit';

const TICK = ['TSLA', 'GME', 'AMD', 'DIS', 'NKE', 'PLTR', 'COIN', 'SBUX', 'UBER', 'HOOD', 'SNAP', 'ROKU', 'PYPL', 'INTC', 'BA', 'F', 'RBLX', 'SHOP'];

const Slash: React.FC<{p: number; w: number; h: number; sw: number; flip?: boolean}> = ({p, w, h, sw, flip}) => (
	<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
		<line x1={-10} y1={h + 6} x2={mix(-10, w + 10, p)} y2={mix(h + 6, -6, p)} stroke={RED} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.25} />
		<line x1={-10} y1={h + 6} x2={mix(-10, w + 10, p)} y2={mix(h + 6, -6, p)} stroke={RED} strokeWidth={sw} strokeLinecap="round" />
	</svg>
);

export const HookScene: React.FC = () => {
	const {t, c, spr, pr} = useT();
	const guess = c('L1', 'guessing');
	const fall = c('L1', 'which');
	const buy = c('L1', 'buy');
	const y27 = c('L1', '2027.');
	const l2 = c('L2');
	const zero = c('L2', 'zero,');
	const look = c('L2', 'look');
	const zoomAt = c('L2', 'ETFs.', -0.02, 'end');
	const headOut = 1 - pr(4.05, 0.35, E.in);

	const reelOn = spr(fall + 0.22, 'snappy') * (1 - pr(y27 - 0.12, 0.14, E.in));
	const frozen = t > buy + 0.08;
	const reel = TICK[Math.floor((frozen ? buy + 0.08 : t) * 13) % TICK.length];
	const big = spr(y27, 'bouncy');
	const bigOut = pr(l2 - 0.12, 0.25, E.in);
	const boxIn = pr(l2, 0.7, E.inOut);
	const zeroP = spr(zero, 'heavy');
	const launch = pr(look - 0.3, 0.3, E.in);
	const zoom = pr(zoomAt, 0.4, E.inOut);
	const Z = 620 / 370;

	return (
		<AbsoluteFill>
			<Bg color={t < y27 ? RED : G} k={t < y27 ? 0.8 : 1.1} y={900} />
			<Cam hits={[[guess + 0.1, 20], [buy + 0.06, 22], [y27 + 0.04, 16], [zero + 0.05, 18], [c('L2', 'four'), 10]]} z={1 + 0.02 * Math.sin(t * 1.7)}>
				{/* ticker wall, slashed out */}
				{t < fall + 0.7 && Array.from({length: 12}).map((_, i) => {
					const at = 0.16 + ((i * 5) % 12) * 0.045;
					const cut = pr(at, 0.09, E.out);
					const f = Math.max(0, t - fall + 0.12 - (i % 4) * 0.02);
					const x = 230 + (i % 3) * 310 + (hash(i) - 0.5) * 500 * f;
					const y = 700 + Math.floor(i / 3) * 172 + 2600 * f * f - 260 * f;
					return (
						<At key={i} x={x} y={y} r={(hash(i + 3) - 0.5) * 160 * f} s={1 - 0.06 * cut}>
							<div style={{position: 'relative', width: 282, height: 140, borderRadius: 26, background: P.paper, border: `3px solid ${cut > 0 ? RED : P.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>
								<T size={72} color={cut > 0 ? '#7B858C' : '#fff'}>{TICK[(i + (cut > 0 ? 0 : Math.floor(t * 14) * 5)) % TICK.length]}</T>
								{cut > 0 && <Slash p={cut} w={276} h={134} sw={11} />}
							</div>
						</At>
					);
				})}
				{/* slot reel → X on "buy" */}
				<At y={960} s={reelOn} r={frozen ? -3 : wobble(t * 30, 2, 3, 2)}>
					<div style={{position: 'relative', width: 760, height: 400, borderRadius: 54, background: P.paper, border: `5px solid ${frozen ? RED : '#4A555C'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,.6)'}}>
						<T size={230} color={frozen ? '#7B858C' : '#fff'} style={{transform: frozen ? undefined : `translateY(${((t * 13) % 1) * 40 - 20}px)`}}>{reel}</T>
						<Slash p={pr(buy, 0.1)} w={750} h={390} sw={26} />
						<Slash p={pr(buy + 0.09, 0.1)} w={750} h={390} sw={26} flip />
					</div>
				</At>
				{/* 2027 */}
				<At y={960 - bigOut * 420} s={(1.7 - 0.7 * Math.min(1, big)) * (1 - 0.6 * bigOut) + 0.03 * Math.sin(t * 9)} o={big * 2 * (1 - bigOut)}><T size={330} color={G} glow={1.3}>2027</T></At>
				<Rings at={y27} y={960} r={560} />

				{/* empty portfolio → $0 */}
				{t > l2 - 0.1 && launch < 1 && (
					<At y={945} s={(1 - 0.75 * launch) * (1 + 0.03 * spr(c('L2', 'portfolio'), 'snappy'))} o={1 - Math.max(0, launch * 3 - 2)}>
						<div style={{position: 'relative', width: 780, height: 600}}>
							<svg width={780} height={600} style={{position: 'absolute', overflow: 'visible'}}>
								<rect x={4} y={4} width={772} height={592} rx={60} fill="rgba(20,25,28,.75)" stroke={G} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - boxIn} />
							</svg>
							<At x={390} y={96} o={pr(c('L2', 'portfolio', -0.08), 0.15)} s={0.7 + 0.3 * spr(c('L2', 'portfolio', -0.08), 'snappy')}><T size={58} color={P.body} ls={5}>MY PORTFOLIO</T></At>
							{[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 70 + i * 165, top: 210, width: 145, height: 300, borderRadius: 28, border: '4px dashed #3A464C', opacity: pr(l2 + 0.25 + i * 0.13, 0.2) * (1 - pr(zero - 0.05, 0.12)), transform: `translateY(${10 * Math.sin(t * 5 + i)}px)`}} />)}
							<At x={390} y={350} s={(2.2 - 1.2 * Math.min(1, zeroP)) * (1 + 0.025 * Math.sin(t * 10))} o={zeroP * 3}><T size={330} glow={1}>${FACTS.start.value}</T></At>
						</div>
					</At>
				)}
				<Rings at={zero + 0.05} y={930} r={620} />
				<Burst at={look - 0.02} y={840} r={380} />

				{/* four mystery cards */}
				<div style={{position: 'absolute', inset: 0, transformOrigin: '335px 640px', transform: `translate(${zoom * 205}px,${zoom * 180}px) scale(${mix(1, Z, zoom)})`}}>
					{[0, 1, 2, 3].map((i) => {
						const p = spr(look - 0.04 + i * 0.17, 'bouncy');
						const x = 335 + (i % 2) * 410;
						const y = 640 + Math.floor(i / 2) * 420;
						const hop = Math.max(0, 1 - Math.abs(t - c('L2', 'four') - 0.12 - i * 0.09) / 0.16);
						const calm = 1 - zoom;
						return (
							<At key={i} x={mix(540, x, p)} y={mix(880, y, p) + Math.sin(t * 3 + i * 1.6) * 7 * calm} s={p * (1 + 0.09 * hop)} r={((1 - p) * (i % 2 ? 40 : -40) + Math.sin(t * 2.2 + i) * 1.6) * calm} o={i ? 1 - zoom * 1.6 : 1} z={i ? 1 : 2}>
								<Card w={370} h={(370 * 690) / 620} label="?" size={210} on={0.8 + hop} shine={((t * 0.7 + i * 0.2) % 1.4)} />
							</At>
						);
					})}
				</div>
			</Cam>

			{/* pinned hook header, readable from frame 0 */}
			{headOut > 0 && (
				<At y={430} o={headOut} s={(1 + 0.02 * Math.sin(t * 5)) * (0.85 + 0.15 * headOut)} z={30}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
						<div style={{background: '#fff', borderRadius: 40, padding: '20px 40px', boxShadow: '0 20px 50px rgba(0,0,0,.55)'}}><T size={76} color="#0B0D0F">ONLY 4 ETFs YOU NEED</T></div>
						<div style={{display: 'flex', gap: 28, alignItems: 'baseline'}}>
							<T size={116}>FOR</T>
							<T size={132} color={G} style={{textShadow: `0 0 ${34 + 18 * Math.sin(t * 7)}px ${g(0.75)}`}}>2027</T>
						</div>
					</div>
				</At>
			)}
			<Flash at={guess + 0.1} color={RED} k={0.28} />
			<Flash at={zero + 0.03} color={G} k={0.2} />

			<S at={0.16} n="slash" v={0.4} /><S at={guess + 0.02} n="slash" v={0.5} /><S at={fall - 0.05} n="poof" v={0.3} />
			{[0, 1, 2, 3, 4].map((i) => <S key={i} at={fall + 0.12 + i * 0.1} n="tick" v={0.3} />)}
			<S at={buy} n="slash" v={0.55} /><S at={y27} n="thud" v={0.5} /><S at={l2 - 0.1} n="whoosh-soft" v={0.35} />
			<S at={zero + 0.02} n="impact" v={0.35} /><S at={look - 0.3} n="whoosh" v={0.35} />
			{[0, 1, 2, 3].map((i) => <S key={i} at={look + i * 0.17} n="pop" v={0.42} />)}
			<S at={zoomAt - 0.35} n="riser" v={0.3} />
		</AbsoluteFill>
	);
};
