import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {NumberCounter} from '../../../story/components/NumberCounter';
import {Sfx} from '../../../story/components/Chrome';
import {useCues} from '../../../story/lib/cues';
import {E, kf, prog, sp} from '../../../story/lib/motion';
import {story} from '../../../story/theme';
import {ALLOCS, pct} from '../facts';
import {Bullet, C, cardRect, Donut, EmeraldBg, G, glass, hexA, lerpRect, Slot, trackerRect, WarnIcon, type Rect} from '../kit';

/** Card spring: fast + crisp, small overshoot (no sluggish ease-outs). */
const CARD = {damping: 15, stiffness: 170, mass: 0.8};
const FLIP = {damping: 14, stiffness: 130, mass: 0.85};

export type CardCfg = {
	i: number;
	firstLine: string;
	lastLine: string;
	/** [line, word] where the card flips face-up (default: scene start) */
	flipCue?: [string, string];
	/** [line, word] where the amount is spoken → counter + donut */
	amountCue: [string, string];
	bullets: {text: string; cue: [string, string]}[];
	Illus: React.FC<{w: number; h: number; tFlip: number}>;
	/** the "one most skip" tease: amber banner, locked back */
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
		const {fps} = useVideoConfig();
		const {cue} = useCues();
		const a = ALLOCS[cfg.i];
		const P = pct(a);
		const amber = cfg.tease ? 1 : 0;
		const accent = cfg.tease ? C.amber : C.mint;

		const tIn = 2;
		const tFlip = cfg.flipCue ? cue(cfg.flipCue[0], cfg.flipCue[1], -0.12) : tIn + 6;
		const tAmt = cue(cfg.amountCue[0], cfg.amountCue[1]);
		const tOut = cue(cfg.lastLine, undefined, 0.04, 'end');
		const outDur = Math.round(0.36 * fps);

		const e = sp(frame, fps, tIn, CARD);
		const f = sp(frame, fps, tFlip, FLIP);
		const x = prog(frame, tOut, outDur, E.inOut);
		const slot = trackerRect(cfg.i);
		const r: Rect = lerpRect(lerpRect(slot, cardRect, e), slot, x);
		const scale = r.w / cardRect.w;
		const cx = r.x + r.w / 2;
		const cy = r.y + r.h / 2;
		const cardO = Math.min(1, e * 4) * (1 - Math.pow(x, 4));
		const rotY = (1 - f) * 180 + x * 0; // back → front
		const tCount = Math.min(tAmt, tFlip + Math.round(0.12 * fps));
		const count = prog(frame, tCount, Math.round(0.7 * fps), E.out);
		const push = kf(frame, [tAmt, tAmt + 0.25 * fps, tAmt + 1.2 * fps], [1, 1.025, 1], E.soft);
		const doneP = prog(frame, tOut + outDur - 4, Math.round(0.3 * fps));
		const flipLand = tFlip + Math.round(0.18 * fps);

		// tease: amber banner + locked back shakes on "skip"
		const tSkip = cfg.tease ? cue(cfg.firstLine, 'skip') : 0;
		const banner = cfg.tease ? sp(frame, fps, cue(cfg.firstLine, 'one', -0.1), 'bouncy') : 0;
		const shakeX = cfg.tease ? Math.sin((frame - tSkip) * 1.9) * 10 * Math.max(0, 1 - (frame - tSkip) / (0.45 * fps)) * (frame >= tSkip ? 1 : 0) : 0;

		return (
			<AbsoluteFill style={{fontFamily: story.font}}>
				<EmeraldBg glowY={900} glow={0.9 + 0.3 * count} amber={amber * (1 - f * 0.5)} />
				<Header step={cfg.i} done={cfg.i + (x > 0.9 ? 1 : 0)} />
				{ALLOCS.map((s, j) => (
					<Slot
						key={s.key}
						a={s}
						i={j}
						pctVal={pct(s)}
						rect={trackerRect(j)}
						s={{
							flip: 1,
							active: j === cfg.i ? Math.max(0, 1 - x) * 0.7 + doneP * 0.3 : 0,
							done: j < cfg.i ? 1 : j === cfg.i ? doneP : 0,
							locked: j === 3 && (cfg.i < 3 || f < 0.5) ? 1 : 0,
							amber: j === 3 ? (cfg.i === 3 ? 1 : 0.35) : 0,
						}}
					/>
				))}

				{/* the card */}
				<div
					style={{
						position: 'absolute',
						left: cx - cardRect.w / 2,
						top: cy - cardRect.h / 2,
						width: cardRect.w,
						height: cardRect.h,
						transform: `translateX(${shakeX}px) scale(${scale * push})`,
						opacity: cardO,
						perspective: 2200,
					}}
				>
					<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${rotY}deg)`}}>
						{/* BACK */}
						<div
							style={{
								position: 'absolute',
								inset: 0,
								borderRadius: 44,
								backfaceVisibility: 'hidden',
								transform: 'rotateY(180deg)',
								background: cfg.tease
									? `linear-gradient(150deg, #2A2210 0%, #14110A 60%, #0E0C08 100%)`
									: `linear-gradient(150deg, #0F3A2C 0%, #0B1F18 60%, #09120F 100%)`,
								border: `2px solid ${hexA(accent, 0.55)}`,
								boxShadow: `0 40px 100px rgba(0,0,0,0.6), 0 0 80px ${hexA(accent, 0.18)}`,
								overflow: 'hidden',
								display: 'grid',
								placeItems: 'center',
							}}
						>
							<div style={{position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${hexA(accent, 0.07)} 0 2px, transparent 2px 26px)`}} />
							<div style={{textAlign: 'center'}}>
								<div style={{fontSize: 300, fontWeight: 900, color: 'transparent', WebkitTextStroke: `4px ${hexA(accent, 0.9)}`, lineHeight: 1}}>{cfg.tease ? '?' : `#${cfg.i + 1}`}</div>
								{cfg.tease && <div style={{fontSize: 56, fontWeight: 900, color: C.amber, letterSpacing: 6, marginTop: 10}}>#4</div>}
							</div>
						</div>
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
							{/* row 2: ticker + donut */}
							<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14}}>
								<div>
									<div style={{fontSize: a.ticker.length > 3 ? 160 : 180, fontWeight: 900, color: C.white, letterSpacing: -6, lineHeight: 1}}>{a.ticker}</div>
									<div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 8}}>
										<NumberCounter value={a.amount * count} fontSize={100} color={accent} fixedDigits={3} roll />
										<div style={{fontSize: 44, fontWeight: 800, color: C.body}}>({Math.round(P * count)}%)</div>
									</div>
								</div>
								<Donut size={200} pct={P} fill={count} color={accent} />
							</div>
							{/* row 3: illustration */}
							<div style={{marginTop: 24, height: 210, borderRadius: 24, background: 'rgba(255,255,255,0.03)', border: `1.5px solid ${C.line}`, overflow: 'hidden', position: 'relative'}}>
								<cfg.Illus w={716} h={210} tFlip={tFlip} />
							</div>
							{/* row 4: bullets */}
							<div style={{display: 'flex', flexDirection: 'column', gap: 24, marginTop: 28}}>
								{cfg.bullets.map((b) => (
									<Bullet key={b.text} text={b.text} p={sp(frame, fps, cue(b.cue[0], b.cue[1], -0.08), 'snappy')} color={accent} />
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
							opacity: Math.min(1, banner * 1.5) * (1 - x),
							transform: `translateY(${(1 - banner) * -30}px) scale(${0.7 + 0.3 * banner})`,
						}}
					>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, background: C.amber, color: C.bg, borderRadius: 99, padding: '14px 30px', fontSize: 36, fontWeight: 900, letterSpacing: 2, boxShadow: `0 10px 40px ${hexA(C.amber, 0.45)}`}}>
							<WarnIcon size={34} color={C.bg} />
							THE ONE MOST SKIP
						</div>
					</div>
				)}

				<Sfx at={tIn} name="whoosh-soft" volume={0.28} />
				<Sfx at={flipLand} name="card" volume={0.34} />
				<Sfx at={tAmt + Math.round(0.6 * fps)} name="tick" volume={0.25} />
				{cfg.bullets.map((b, k) => (
					<Sfx key={k} at={cue(b.cue[0], b.cue[1], -0.05)} name="click" volume={0.2} />
				))}
				{cfg.tease && <Sfx at={tSkip} name="stamp" volume={0.32} />}
				<Sfx at={tOut} name="whoosh" volume={0.22} />
			</AbsoluteFill>
		);
	};
	return Scene;
};
