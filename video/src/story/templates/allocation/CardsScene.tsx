import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../components/Chrome';
import {NumberCounter} from '../../components/NumberCounter';
import {useCues} from '../../lib/cues';
import {arc, kf, mix, sp} from '../../lib/motion';
import {story} from '../../theme';
import {type AllocationContent, type Anchor, percents} from './types';
import {Accented, AP, Bg, Check, clamp01, COL_W, CX, glass, GOLD_TEXT, ITEM_COLORS, Label, SAFE} from './ui';

const CARD = {x: SAFE.left, y: 640, w: COL_W, h: 800};
const STRIP = {y: 418, h: 124};

type Timing = {enter: number; flip: number; exit: number; amt: number; bullets: number[]};

/**
 * HOOK → N CARD FLIPS, one continuous scene.
 * Frame 0: title + teaser + hero total over N dashed slots. On `hook.split` the total
 * splits into locked slots; they shrink into the HUD tab row; each item flips in as a card.
 */
export const AllocationCards: React.FC<{content: AllocationContent}> = ({content: c}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const s = (sec: number) => Math.round(sec * fps);
	const at = (a: Anchor) => cue(a.line, a.word, a.offset ?? 0, a.edge ?? 'start');
	const N = c.items.length;
	const pct = percents(c);
	const teaseIdx = c.items.findIndex((x) => x.tease);

	// layout depends on N
	const gap = N <= 4 ? 25 : 16;
	const tileW = (COL_W - gap * (N - 1)) / N;
	const tileX = (i: number) => SAFE.left + i * (tileW + gap);
	const hookTile = {y: 960, h: N <= 4 ? 300 : 250};
	const tickerFs = Math.min(38, tileW / 5);

	// ---- cues ----
	const tSplit = at(c.hook.split);
	const tCount = c.hook.count ? at(c.hook.count) : tSplit + s(0.4);
	const tTease = c.hook.tease ? at(c.hook.tease) : Infinity;
	const flips = c.items.map((it) => at(it.at.flip));
	const cards: Timing[] = c.items.map((it, i) => ({
		enter: flips[i] - s(0.22),
		flip: flips[i],
		exit: i < N - 1 ? flips[i + 1] - s(0.22) : Infinity,
		amt: it.at.amount ? at(it.at.amount) : flips[i] + s(0.15),
		bullets: it.at.bullets.map(at),
	}));

	const toStrip = sp(frame, fps, cards[0].enter - s(0.15), 'smooth');
	const invested = cards.reduce((sum, t, i) => sum + c.items[i].amount * Math.min(1, sp(frame, fps, t.amt, 'heavy')), 0);
	const active = cards.reduce((a, t, i) => (frame >= t.enter ? i : a), -1);

	const titleScale = mix(1, 0.5, toStrip);
	const titlePop = sp(frame, fps, -s(0.25), 'bouncy');
	const badgeIn = sp(frame, fps, -s(0.1), 'snappy');
	const badgeBump = Number.isFinite(tTease) ? Math.sin(clamp01((frame - tTease) / s(0.35)) * Math.PI) * sp(frame, fps, tTease, 'snappy') : 0;
	const badgeOut = sp(frame, fps, cards[0].enter - s(0.2), 'snappy');
	const split = sp(frame, fps, tSplit, 'heavy');
	const totalStr = `${c.currency ?? '$'}${c.total.toLocaleString('en-US')}`;
	const heroFs = Math.min(260, 1500 / Math.max(4, totalStr.length));

	return (
		<AbsoluteFill style={{fontFamily: story.font, color: AP.ink}}>
			<Bg glowY={mix(900, 1040, toStrip)} glow={1 + (teaseIdx >= 0 ? 0.3 * sp(frame, fps, cards[teaseIdx].flip, 'smooth') : 0)} />

			{/* named markers for Remotion Studio */}
			<Sequence name="split" from={Math.max(0, tSplit)} durationInFrames={1} layout="none"><></></Sequence>
			{cards.map((t, i) => (
				<Sequence key={i} name={`CARD ${i + 1} ${c.items[i].ticker}`} from={Math.max(0, t.enter)} durationInFrames={1} layout="none"><></></Sequence>
			))}

			{/* TITLE → compact HUD header */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: SAFE.top + 16, transform: `scale(${titleScale * mix(0.96, 1, titlePop)})`, transformOrigin: `${COL_W / 2}px 0px`,
				textAlign: 'center', fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: -2.5}}>
				{c.title.map((t, i) => (
					<div key={i}><Accented text={t} words={c.titleAccent} color={AP.accent} /></div>
				))}
			</div>

			{/* TEASER BADGE */}
			{c.teaser && (
				<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 510, display: 'flex', justifyContent: 'center', opacity: badgeIn * (1 - badgeOut),
					transform: `translateY(${(1 - badgeIn) * 20 - badgeOut * 40}px) scale(${1 + 0.07 * badgeBump})`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 30px', borderRadius: 999, background: `rgba(245,158,11,${0.1 + 0.12 * badgeBump})`,
						border: `2px solid rgba(245,158,11,${0.55 + 0.4 * badgeBump})`, fontSize: 36, fontWeight: 900, letterSpacing: 1, color: GOLD_TEXT}}>
						<span style={{fontSize: 34}}>⚠️</span>{c.teaser}
					</div>
				</div>
			)}

			{/* HERO TOTAL */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: mix(770, 790, split) - 140, display: 'flex', justifyContent: 'center', opacity: 1 - toStrip,
				transform: `scale(${mix(1, 0.5, split)})`, transformOrigin: '50% 140px'}}>
				<div style={{fontSize: heroFs, fontWeight: 900, letterSpacing: -heroFs * 0.04, lineHeight: 1, textShadow: '0 0 60px rgba(16,185,129,0.35)'}}>
					{c.currency ?? '$'}<span style={{color: AP.accent}}>{c.total.toLocaleString('en-US')}</span>
				</div>
			</div>
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 880, textAlign: 'center', opacity: kf(frame, [tSplit + s(0.25), tSplit + s(0.5)], [0, 1]) * (1 - toStrip)}}>
				<Label size={28}>{c.splitLabel ?? `split ${N} ways`}</Label>
			</div>

			{/* RUNNING TRACKER */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 562, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14, opacity: toStrip}}>
				<Label size={26}>{c.trackerLabel ?? 'invested'}</Label>
				<NumberCounter value={invested} prefix={c.currency ?? '$'} fontSize={40} color={AP.accent} roll={false} />
				<span style={{fontSize: 40, fontWeight: 900, color: AP.muted}}>/ {totalStr}</span>
			</div>

			{/* empty slots (frame 0) */}
			{c.items.map((_, i) => (
				<div key={`g${i}`} style={{position: 'absolute', left: tileX(i), top: hookTile.y, width: tileW, height: hookTile.h, borderRadius: 28, border: '2px dashed rgba(52,211,153,0.28)',
					display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (1 - toStrip) * (1 - sp(frame, fps, tSplit + i * s(0.06) + s(0.2), 'snappy'))}}>
					<span style={{fontSize: 34, fontWeight: 900, color: 'rgba(52,211,153,0.4)'}}>#{i + 1}</span>
				</div>
			))}

			{/* SLOTS → HUD TABS */}
			{c.items.map((it, i) => {
				const appear = sp(frame, fps, tSplit + i * s(0.06), 'bouncy');
				const [ax, ay] = arc(Math.min(1, appear), [CX, 770], [tileX(i) + tileW / 2, hookTile.y + hookTile.h / 2], 120);
				const y = mix(ay - hookTile.h / 2, STRIP.y, toStrip);
				const x = mix(ax - tileW / 2, tileX(i), toStrip);
				const h = mix(hookTile.h, STRIP.h, toStrip);
				const count = Math.min(1, sp(frame, fps, tCount + i * s(0.08), 'heavy'));
				const isTease = i === teaseIdx;
				const flagged = isTease && Number.isFinite(tTease) ? sp(frame, fps, tTease, 'bouncy') : 0;
				const bump = isTease && Number.isFinite(tTease) ? Math.sin(clamp01((frame - tTease) / s(0.4)) * Math.PI) : 0;
				const revealed = frame >= cards[i].flip + s(0.15);
				const isActive = active === i;
				const fill = Math.min(1, sp(frame, fps, cards[i].amt, 'heavy'));
				const hi = toStrip > 0.5 ? (isActive ? 1 : 0) : flagged * 0.8;
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y, width: tileW, height: h, ...glass(hi, isTease && (toStrip < 0.5 || isActive)), borderRadius: mix(28, 22, toStrip), overflow: 'hidden',
						borderColor: isTease && toStrip < 0.5 ? `rgba(245,158,11,${0.25 + 0.7 * flagged})` : undefined,
						opacity: Math.min(1, appear * 2) * (toStrip > 0.5 && !isActive && !revealed ? 0.55 : 1),
						transform: `scale(${(0.4 + 0.6 * Math.min(1, appear)) * (1 + 0.08 * bump)}) rotate(${bump * -3}deg)`}}>
						<div style={{position: 'absolute', inset: 0, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', opacity: 1 - toStrip * 2}}>
							<Label size={26} color={flagged > 0.5 ? AP.gold : AP.muted} style={{letterSpacing: 3}}>{flagged > 0.5 ? `⚠️ #${i + 1}` : `#${i + 1}`}</Label>
							<div style={{fontSize: 64, fontWeight: 900, color: 'rgba(255,255,255,0.22)'}}>?</div>
							<NumberCounter value={it.amount * count} prefix={c.currency ?? '$'} fontSize={Math.min(56, tileW * 0.28)} color={AP.accent} roll={false} />
						</div>
						<div style={{position: 'absolute', inset: 0, padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, opacity: clamp01(toStrip * 2 - 1)}}>
							<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
								<span style={{fontSize: 24, fontWeight: 800, color: isActive ? (isTease ? AP.gold : AP.accent) : AP.muted}}>#{i + 1}</span>
								<span style={{fontSize: 24, fontWeight: 800, color: AP.muted}}>{revealed ? `${pct[i]}%` : ''}</span>
							</div>
							<div style={{fontSize: tickerFs, fontWeight: 900, letterSpacing: -1, color: revealed ? AP.ink : 'rgba(255,255,255,0.25)', whiteSpace: 'nowrap'}}>{revealed ? it.ticker : '????'}</div>
						</div>
						<div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${100 * fill}%`, background: isTease ? AP.gold : AP.accentDeep, opacity: toStrip}} />
					</div>
				);
			})}

			{/* CARDS */}
			<div style={{position: 'absolute', inset: 0, perspective: 2400}}>
				{cards.map((t, i) => (
					<Card key={i} content={c} i={i} t={t} pct={pct} />
				))}
			</div>

			{/* SFX under the voice */}
			<Sfx at={tSplit} name="whoosh" volume={0.35} />
			{Number.isFinite(tTease) && <Sfx at={tTease} name="pop" volume={0.3} />}
			{cards.map((t, i) => (
				<React.Fragment key={i}>
					<Sfx at={t.enter} name="whoosh-soft" volume={0.3} />
					<Sfx at={t.flip} name="card" volume={0.35} />
					{t.bullets.map((b, j) => <Sfx key={j} at={b} name="click" volume={0.22} />)}
				</React.Fragment>
			))}
		</AbsoluteFill>
	);
};

const Card: React.FC<{content: AllocationContent; i: number; t: Timing; pct: number[]}> = ({content: c, i, t, pct}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < t.enter - 1) return null;
	const it = c.items[i];
	const N = c.items.length;
	const tease = Boolean(it.tease);
	const enter = sp(frame, fps, t.enter, 'bouncy');
	const flip = sp(frame, fps, t.flip, {damping: 14, stiffness: 130, mass: 0.9});
	const out = Number.isFinite(t.exit) ? sp(frame, fps, t.exit, {damping: 20, stiffness: 160, mass: 0.8}) : 0;
	if (out > 0.999) return null;
	const amount = it.amount * Math.min(1, sp(frame, fps, Math.min(t.amt, t.flip + Math.round(0.15 * fps)), 'heavy'));
	const amtPulse = Math.sin(clamp01((frame - t.amt) / (0.45 * fps)) * Math.PI);
	const face: React.CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', overflow: 'hidden', ...glass(tease ? 0.6 + 0.4 * flip : 0.25, tease)};
	const tickerFs = Math.min(190, 1400 / Math.max(3, it.ticker.length));
	return (
		<div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transformStyle: 'preserve-3d', opacity: Math.min(1, enter * 2.5),
			transform: `translateX(${-1250 * out}px) translateY(${(1 - enter) * 280}px) rotateZ(${-7 * out}deg) rotateY(${180 * (1 - flip) - 28 * out}deg) scale(${0.88 + 0.12 * enter})`}}>
			{/* back (face-down) */}
			<div style={{...face, transform: 'rotateY(180deg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
				background: `repeating-linear-gradient(135deg, rgba(52,211,153,0.07) 0 2px, transparent 2px 26px), radial-gradient(circle at 50% 45%, rgba(16,185,129,0.28), rgba(9,13,11,0) 65%), ${AP.paper}`}}>
				<div style={{fontSize: 280, fontWeight: 900, letterSpacing: -12, color: tease ? AP.gold : AP.accent}}>#{i + 1}</div>
			</div>
			{/* front */}
			<div style={{...face, padding: '46px 56px', display: 'flex', flexDirection: 'column'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20}}>
					{tease ? (
						<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 2, color: AP.gold}}>⚠️ {it.tease}</div>
					) : (
						<Label size={28}>{it.tag ?? `item ${i + 1} of ${N}`}</Label>
					)}
					<div style={{padding: '8px 22px', borderRadius: 999, background: AP.accentSoft, border: `2px solid ${AP.accentDeep}`, fontSize: 32, fontWeight: 900, color: AP.accent}}>{pct[i]}%</div>
				</div>
				<div style={{fontSize: tickerFs, fontWeight: 900, letterSpacing: -tickerFs * 0.04, lineHeight: 1, marginTop: 34, whiteSpace: 'nowrap'}}>{it.ticker}</div>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14}}>
					<div style={{transform: `scale(${1 + 0.06 * amtPulse})`, transformOrigin: 'left center'}}>
						<NumberCounter value={amount} prefix={c.currency ?? '$'} fontSize={118} color={AP.accent} roll={false} />
					</div>
					<span style={{fontSize: 54, fontWeight: 800, color: AP.muted}}>({pct[i]}%)</span>
				</div>
				<div style={{display: 'flex', gap: 8, marginTop: 26, height: 14}}>
					{c.items.map((g, j) => (
						<div key={j} style={{flex: g.amount, borderRadius: 7, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${100 * (j < i ? 1 : j === i ? clamp01(amount / it.amount) : 0)}%`,
								background: j === i ? (tease ? AP.gold : AP.accent) : 'rgba(52,211,153,0.35)'}} />
						</div>
					))}
				</div>
				<div style={{marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 26}}>
					{it.bullets.map((b, j) => {
						const a = sp(frame, fps, t.bullets[j], 'snappy');
						return (
							<div key={j} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: a, transform: `translateX(${(1 - a) * 50}px)`}}>
								<Check />
								<div style={{fontSize: 44, fontWeight: 700, lineHeight: 1.15, color: AP.body, textWrap: 'balance'} as React.CSSProperties}>{b}</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
};

/** Colour of item i in bars (teased item → gold). */
export const itemColor = (c: AllocationContent, i: number) => (c.items[i].tease ? AP.gold : ITEM_COLORS[i % ITEM_COLORS.length]);
