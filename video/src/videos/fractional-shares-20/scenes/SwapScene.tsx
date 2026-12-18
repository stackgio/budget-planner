import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoirBg} from '../../../story/components/NoirBg';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, sp} from '../../../story/lib/motion';
import {noir as P} from '../../../story/theme';
import {FACTS} from '../facts';
import {ArrowUp, BagIcon, Chip, ExampleTag, font, glow, L, Rise, useSec} from '../kit';

export const COIN = {cx: L.cx, cy: 960, r: 185};

/**
 * "Imagine taking 20 dollars, basically the cost of one takeout order, and
 * auto-investing it every single week." A takeout bag with a $20 tag morphs
 * into an emerald coin inside a spinning AUTO-INVEST loop.
 */
export const SwapScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sec = useSec();
	const {cue} = useCues();
	const t20 = cue('L8', '20', -0.05);
	const tTake = cue('L8', 'takeout', -0.05);
	const tAuto = cue('L8', 'auto-investing', -0.1);
	const tWeek = cue('L8', 'week', -0.1);

	const bagIn = sp(frame, fps, sec(0.15), 'bouncy');
	const tag = sp(frame, fps, t20, 'bouncy');
	const takeChip = sp(frame, fps, tTake, 'snappy');
	const morph = kf(frame, [tAuto, tAuto + sec(0.35)], [0, 1], E.in);
	const coin = sp(frame, fps, tAuto + sec(0.15), 'bouncy');
	const ring = sp(frame, fps, tAuto + sec(0.3), 'smooth');
	const spin = Math.max(0, (frame - tAuto) / fps) * 70;
	const week = sp(frame, fps, tWeek, 'bouncy');
	const sway = Math.sin((frame / fps) * 2.4) * 3;

	return (
		<AbsoluteFill style={{fontFamily: font}}>
			<NoirBg glowY={COIN.cy} glow={0.4 + coin * 0.9} />
			<div style={{position: 'absolute', left: L.left, width: L.width, top: L.headTop + 70, textAlign: 'center', fontSize: 112, fontWeight: 900, letterSpacing: -3, lineHeight: 1}}>
				<div style={{position: 'absolute', left: 0, right: 0}}>
					<Rise at={sec(0.05)} exitAt={tAuto - sec(0.05)}>
						<span style={{color: P.ink}}>SKIP </span>
						<span style={{color: P.muted}}>1 TAKEOUT</span>
					</Rise>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0}}>
					<Rise at={tAuto + sec(0.05)} spring="bouncy">
						<span style={{color: P.accent, textShadow: glow(0.4, 30)}}>AUTO</span>
						<span style={{color: P.ink}}>-INVEST IT</span>
					</Rise>
				</div>
			</div>

			{/* takeout bag + $20 tag */}
			{morph < 1 && (
				<div
					style={{
						position: 'absolute',
						left: COIN.cx - 175,
						top: 760,
						transform: `translateY(${(1 - bagIn) * 300}px) rotate(${sway + morph * 25}deg) scale(${1 - morph * 0.55})`,
						transformOrigin: '50% 60%',
						opacity: Math.min(1, bagIn * 1.5) * (1 - morph),
						filter: morph > 0 ? `blur(${morph * 10}px)` : undefined,
					}}
				>
					<BagIcon w={350} />
					<div
						style={{
							position: 'absolute',
							right: -70,
							top: 30,
							padding: '14px 26px',
							borderRadius: 18,
							background: P.ink,
							color: P.bg,
							fontSize: 64,
							fontWeight: 900,
							letterSpacing: -1,
							transform: `rotate(${12 - tag * 4}deg) scale(${tag})`,
							boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
						}}
					>
						${FACTS.weekly.value}
					</div>
				</div>
			)}
			<div style={{position: 'absolute', left: L.left, width: L.width, top: 1250, display: 'flex', justifyContent: 'center', opacity: Math.min(1, takeChip * 1.5) * (1 - morph), transform: `translateY(${(1 - takeChip) * 20}px)`}}>
				<Chip size={30}>= 1 takeout order</Chip>
			</div>

			{/* auto-invest loop */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: ring}}>
				<defs>
					<path id="loopText" d={`M ${COIN.cx - 258} ${COIN.cy} a 258 258 0 1 1 516 0 a 258 258 0 1 1 -516 0`} />
				</defs>
				<g transform={`rotate(${spin} ${COIN.cx} ${COIN.cy}) scale(1)`} style={{transformOrigin: `${COIN.cx}px ${COIN.cy}px`}}>
					<g transform={`translate(${COIN.cx} ${COIN.cy}) scale(${0.7 + 0.3 * ring}) translate(${-COIN.cx} ${-COIN.cy})`}>
						<circle cx={COIN.cx} cy={COIN.cy} r={224} fill="none" stroke="rgba(0,230,118,0.75)" strokeWidth={7} strokeDasharray="584 120" strokeLinecap="round" />
						{[0, 1].map((k) => {
							const a = (k * Math.PI) + 0.35;
							const x = COIN.cx + Math.cos(a) * 224;
							const y = COIN.cy + Math.sin(a) * 224;
							const deg = (a * 180) / Math.PI + 90;
							return <path key={k} d="M -18 -14 L 4 0 L -18 14" transform={`translate(${x} ${y}) rotate(${deg})`} fill="none" stroke={P.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
						})}
						<text fill={P.muted} fontFamily={font} fontSize={30} fontWeight={800} letterSpacing={7}>
							<textPath href="#loopText">AUTO-INVEST • EVERY WEEK • AUTO-INVEST • EVERY WEEK •</textPath>
						</text>
					</g>
				</g>
			</svg>
			{/* coin */}
			<div
				style={{
					position: 'absolute',
					left: COIN.cx - COIN.r,
					top: COIN.cy - COIN.r,
					width: COIN.r * 2,
					height: COIN.r * 2,
					borderRadius: '50%',
					background: 'radial-gradient(circle at 38% 30%, #5CFFAE 0%, #00E676 45%, #00A85A 100%)',
					boxShadow: `${glow(0.6, 70)}, inset 0 -10px 24px rgba(0,0,0,0.25)`,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					opacity: frame < tAuto ? 0 : Math.min(1, coin * 2),
					transform: `scale(${0.3 + 0.7 * coin})`,
				}}
			>
				<div style={{position: 'absolute', inset: 14, borderRadius: '50%', border: '4px solid rgba(11,13,15,0.25)'}} />
				<ArrowUp size={54} color={P.bg} />
				<div style={{fontSize: 116, fontWeight: 900, color: P.bg, letterSpacing: -3, lineHeight: 1}}>${FACTS.weekly.value}</div>
			</div>
			<div style={{position: 'absolute', left: L.left, width: L.width, top: 1250, textAlign: 'center', fontSize: 88, fontWeight: 900, letterSpacing: -2, opacity: frame < tWeek ? 0 : Math.min(1, week * 2), transform: `scale(${0.6 + 0.4 * week})`}}>
				<span style={{color: P.accent, textShadow: glow(0.4, 24)}}>${FACTS.weekly.value}</span>
				<span style={{color: P.ink}}> / WEEK</span>
			</div>
			<ExampleTag at={t20 + sec(0.3)} style={{left: L.left, top: L.headTop - 10}} />
			<Sfx at={t20} name="paper" volume={0.4} />
			<Sfx at={tAuto} name="whoosh" volume={0.35} />
			<Sfx at={tAuto + sec(0.15)} name="coin" volume={0.45} />
			<Sfx at={tWeek} name="pop" volume={0.35} />
		</AbsoluteFill>
	);
};
