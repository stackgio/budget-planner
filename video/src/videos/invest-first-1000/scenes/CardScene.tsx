import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, prog, sp} from '../../../story/lib/motion';
import {story} from '../../../story/theme';
import {ALLOCS, pct} from '../facts';
import {Bullet, C, cardRect, Donut, EmeraldBg, G, glass, hexA, Slot, trackerRect, WarnIcon} from '../kit';

/** Smooth, critically-damped motion: no bounce, no sluggish tail. */
export const GLIDE = {damping: 26, stiffness: 120, mass: 0.9};
const REVEAL = {damping: 22, stiffness: 140, mass: 0.8};
const FLIP = {damping: 20, stiffness: 110, mass: 0.9};
/** frames for the outgoing card; matches the crossfade overlap in script.ts */
export const EXIT_FRAMES = 30;
/** the incoming card waits until the outgoing one has mostly cleared (no ghosting) */
const ENTER_DELAY = 14;

export type CardCfg = {
	i: number;
	firstLine: string;
	lastLine: string;
	/** [line, word] where the amount is spoken → counter + donut */
	amountCue: [string, string];
	/** [line, word] where the ETF is NAMED → ticker revealed (never before) */
	tickerCue: [string, string];
	bullets: {text: string; cue: [string, string]}[];
	Illus: React.FC<{w: number; h: number; tFlip: number}>;
	/** the "one most skip" tease: amber banner, card arrives face-down and flips on the ticker word */
	tease?: boolean;
};

/** Header row: brief label + step counter (sits just under the top 14% UI zone). */
export const Header: React.FC<{step: number; done: number; o?: number}> = ({step, done, o = 1}) => (
	<div style={{position: 'absolute', left: G.x, top: G.headerY, width: G.w, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: o, fontFamily: story.font}}>
		<div style={{fontSize: 28, fontWeight: 800, letterSpacing: 4, color: C.muted}}>
			YOUR FIRST <span style={{color: C.mint}}>$1,000</span>
		</div>
		<div style={{display: 'flex', gap: 8}}>
			{[0, 1, 2, 3].map((j) => (
				<div key={j} style={{width: j === step ? 40 : 14, height: 14, borderRadius: 99, background: j < done || j === step ? C.mint : 'rgba(255,255,255,0.15)'}} />
			))}
		</div>
	</div>
);

export const makeCardScene = (cfg: CardCfg): React.FC => {
	const Scene: React.FC = () => {
		const frame = useCurrentFrame();
		const {fps, durationInFrames} = useVideoConfig();
		const {cue} = useCues();
		const a = ALLOCS[cfg.i];
		const P = pct(a);
		const accent = cfg.tease ? C.amber : C.mint;

		const tTick = cue(cfg.tickerCue[0], cfg.tickerCue[1], -0.1);
		const tAmt = cue(cfg.amountCue[0], cfg.amountCue[1], -0.05);
		const tOut = durationInFrames - EXIT_FRAMES;

		// enter: glide in from the right while the scene crossfades in
		const e = sp(frame, fps, ENTER_DELAY, GLIDE);
		// exit: glide out to the left during the crossfade into the next scene
		const x = prog(frame, tOut, EXIT_FRAMES, E.inOut);
		const flip = cfg.tease ? sp(frame, fps, tTick, FLIP) : 1;
		const reveal = sp(frame, fps, tTick, REVEAL);
		const count = prog(frame, tAmt, Math.round(0.7 * fps), E.out);
		const amtOn = frame >= tAmt;
		const push = kf(frame, [tTick, tTick + 0.35 * fps, tTick + 1.6 * fps], [1, 1.02, 1], E.soft);

		const tx = (1 - e) * 260 - x * 260;
		const rotY = (1 - e) * -16 + x * 12 + (1 - flip) * 180;
		const cardO = Math.min(1, e * 1.6) * Math.max(0, 1 - x * 1.7);

		// tease: banner glides in on "one", gentle amber pulse on "skip"
		const banner = cfg.tease ? sp(frame, fps, cue(cfg.firstLine, 'one', -0.1), GLIDE) : 0;
		const tSkip = cfg.tease ? cue(cfg.firstLine, 'skip') : 0;
		const pulse = cfg.tease ? 1 + 0.025 * Math.max(0, 1 - Math.abs(frame - tSkip) / (0.35 * fps)) : 1;

		return (
			<AbsoluteFill style={{fontFamily: story.font}}>
				<EmeraldBg glowY={900} glow={0.9 + 0.3 * count} amber={cfg.tease ? 1 - flip * 0.5 : 0} />
				<Header step={cfg.i} done={cfg.i + (x > 0.5 ? 1 : 0)} />
				{ALLOCS.map((s, j) => (
					<Slot
						key={s.key}
						a={s}
						i={j}
						pctVal={pct(s)}
						rect={trackerRect(j)}
						s={{
							flip: 1,
							active: j === cfg.i ? 0.7 * (1 - x) + 0.3 * x : 0,
							done: j < cfg.i ? 1 : j === cfg.i ? x : 0,
							locked: j > cfg.i || (j === cfg.i && reveal < 0.5) ? 1 : 0,
							amber: j === 3 ? (cfg.i === 3 ? 1 : 0.35) : 0,
						}}
					/>
				))}

				{/* the card */}
				<div
					style={{
						position: 'absolute',
						left: cardRect.x,
						top: cardRect.y,
						width: cardRect.w,
						height: cardRect.h,
						transform: `translateX(${tx}px) scale(${push * pulse * (1 - 0.05 * x)})`,
						opacity: cardO,
						perspective: 2400,
					}}
				>
					<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${rotY}deg)`}}>
						{/* BACK (tease card only) */}
						{cfg.tease && (
							<div
								style={{
									position: 'absolute',
									inset: 0,
									borderRadius: 44,
									backfaceVisibility: 'hidden',
									transform: 'rotateY(180deg)',
									background: `linear-gradient(150deg, #2A2210 0%, #14110A 60%, #0E0C08 100%)`,
									border: `2px solid ${hexA(accent, 0.55)}`,
									boxShadow: `0 40px 100px rgba(0,0,0,0.6), 0 0 80px ${hexA(accent, 0.18)}`,
									overflow: 'hidden',
									display: 'grid',
									placeItems: 'center',
								}}
							>
								<div style={{position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${hexA(accent, 0.07)} 0 2px, transparent 2px 26px)`}} />
								<div style={{textAlign: 'center'}}>
									<div style={{fontSize: 300, fontWeight: 900, color: 'transparent', WebkitTextStroke: `4px ${hexA(accent, 0.9)}`, lineHeight: 1}}>?</div>
									<div style={{fontSize: 56, fontWeight: 900, color: C.amber, letterSpacing: 6, marginTop: 10}}>#4</div>
								</div>
							</div>
						)}
						{/* FRONT */}
						<div
							style={{
								position: 'absolute',
								inset: 0,
								borderRadius: 44,
								backfaceVisibility: 'hidden',
								...glass(0.35 + 0.4 * count, accent),
								background: `linear-gradient(160deg, rgba(255,255,255,0.07) 0%, rgba(14,22,18,0.92) 35%, rgba(9,14,12,0.96) 70%, ${hexA(accent, 0.1)} 100%)`,
								padding: '48px 52px',
								display: 'flex',
								flexDirection: 'column',
								overflow: 'hidden',
							}}
						>
							{/* row 1: index chip + tag */}
							<div style={{display: 'flex', alignItems: 'center', gap: 16, height: 56}}>
								<div style={{width: 56, height: 56, borderRadius: 14, background: accent, color: C.bg, fontSize: 30, fontWeight: 900, display: 'grid', placeItems: 'center'}}>
									{cfg.i + 1}
								</div>
								<div style={{fontSize: 28, fontWeight: 800, letterSpacing: 4, color: C.muted}}>FUND {cfg.i + 1} OF 4</div>
							</div>
							{/* row 2: ticker (hidden until named) + amount + donut */}
							<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14}}>
								<div>
									<div style={{position: 'relative', height: 186, width: 470, overflow: 'hidden'}}>
										{/* mystery placeholder */}
										<div
											style={{
												position: 'absolute',
												left: 0,
												top: 14,
												height: 158,
												width: 300,
												borderRadius: 22,
												border: `3px dashed ${hexA(accent, 0.45)}`,
												background: hexA(accent, 0.06),
												display: 'grid',
												placeItems: 'center',
												fontSize: 120,
												fontWeight: 900,
												color: hexA(accent, 0.75),
												opacity: 1 - reveal,
												transform: `translateY(${-reveal * 60}px)`,
											}}
										>
											?
										</div>
										{/* the ticker rises in on the word that names it */}
										<div
											style={{
												position: 'absolute',
												left: 0,
												top: 0,
												fontSize: a.ticker.length > 3 ? 160 : 180,
												fontWeight: 900,
												color: C.white,
												letterSpacing: -6,
												lineHeight: '186px',
												opacity: reveal,
												transform: `translateY(${(1 - reveal) * 120}px)`,
											}}
										>
											{a.ticker}
										</div>
									</div>
									<div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 8, height: 108}}>
										{amtOn ? (
											<>
												<NumberCounter value={a.amount * count} fontSize={100} color={accent} fixedDigits={3} roll />
												<div style={{fontSize: 44, fontWeight: 800, color: C.body}}>({Math.round(P * count)}%)</div>
											</>
										) : (
											<div style={{fontSize: 100, fontWeight: 900, color: hexA(accent, 0.3), lineHeight: '108px'}}>$???</div>
										)}
									</div>
								</div>
								<Donut size={200} pct={P} fill={count} color={accent} />
							</div>
							{/* row 3: illustration */}
							<div style={{marginTop: 24, height: 210, borderRadius: 24, background: 'rgba(255,255,255,0.03)', border: `1.5px solid ${C.line}`, overflow: 'hidden', position: 'relative'}}>
								<cfg.Illus w={716} h={210} tFlip={tTick} />
							</div>
							{/* row 4: bullets */}
							<div style={{display: 'flex', flexDirection: 'column', gap: 24, marginTop: 28}}>
								{cfg.bullets.map((b) => (
									<Bullet key={b.text} text={b.text} p={sp(frame, fps, cue(b.cue[0], b.cue[1], -0.1), REVEAL)} color={accent} />
								))}
							</div>
						</div>
					</div>
				</div>

				{/* tease banner (card 4 only) */}
				{cfg.tease && (
					<div
						style={{
							position: 'absolute',
							left: G.x,
							width: G.w,
							top: G.card.y - 38,
							display: 'flex',
							justifyContent: 'center',
							opacity: Math.min(1, banner * 1.4) * (1 - x),
							transform: `translateY(${(1 - banner) * -24}px) scale(${(0.9 + 0.1 * banner) * pulse})`,
						}}
					>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, background: C.amber, color: C.bg, borderRadius: 99, padding: '14px 30px', fontSize: 36, fontWeight: 900, letterSpacing: 2, boxShadow: `0 10px 40px ${hexA(C.amber, 0.45)}`}}>
							<WarnIcon size={34} color={C.bg} />
							THE ONE MOST SKIP
						</div>
					</div>
				)}

				{/* soft, sparse SFX — kept well under the voice */}
				{/* swooshes: every move gets its own air */}
				<Sfx at={ENTER_DELAY - 4} name="whoosh" volume={0.3} />
				<Sfx at={tTick - 4} name={cfg.tease ? 'whoosh' : 'whoosh-soft'} volume={cfg.tease ? 0.34 : 0.26} />
				{cfg.tease && <Sfx at={cue(cfg.firstLine, 'one', -0.15)} name="whoosh-soft" volume={0.24} />}
				{cfg.bullets.map((b, k) => (
					<Sfx key={k} at={cue(b.cue[0], b.cue[1], -0.16)} name="whoosh-soft" volume={0.16} />
				))}
				<Sfx at={tOut - 2} name="whoosh" volume={0.26} />
			</AbsoluteFill>
		);
	};
	return Scene;
};
