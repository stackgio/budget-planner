import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../components/Chrome';
import {NumberCounter} from '../../components/NumberCounter';
import {useCues} from '../../lib/cues';
import {sp} from '../../lib/motion';
import {story} from '../../theme';
import {itemColor} from './CardsScene';
import {type AllocationContent, type Anchor, money, percents} from './types';
import {AP, Bg, COL_W, glass, Label, SAFE} from './ui';

const GAP = 22;
const GRID_Y = 430;
const GRID_H = 620; // grid area height (rows share it)

/** SUMMARY — all items in a 2-column grid, colour-coded bar, closing line, disclaimer. */
export const AllocationRecap: React.FC<{content: AllocationContent}> = ({content: c}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const s = (sec: number) => Math.round(sec * fps);
	const at = (a: Anchor) => cue(a.line, a.word, a.offset ?? 0, a.edge ?? 'start');
	const N = c.items.length;
	const pct = percents(c);
	const rows = Math.ceil(N / 2);
	const cellH = (GRID_H - GAP * (rows - 1)) / rows;
	const cellW = (COL_W - GAP) / 2;
	const scale = Math.min(1, cellH / 300);
	const t1 = at(c.recap.closingAt[0]);
	const t2 = c.recap.closingAt[1] ? at(c.recap.closingAt[1]) : t1 + s(0.5);
	const badge = sp(frame, fps, s(0.05), 'bouncy');
	const total = c.total * Math.min(1, sp(frame, fps, s(0.15), 'heavy'));
	const l1 = sp(frame, fps, t1, 'snappy');
	const l2 = sp(frame, fps, t2, 'snappy');
	const foot = sp(frame, fps, t1 + s(0.6), 'smooth');
	const barY = GRID_Y + GRID_H + 34;
	return (
		<AbsoluteFill style={{fontFamily: story.font, color: AP.ink}}>
			<Bg glowY={760} />
			{/* total badge */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: SAFE.top + 20, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: Math.min(1, badge * 2), transform: `scale(${0.7 + 0.3 * badge})`}}>
				<div style={{display: 'flex', alignItems: 'center', padding: '18px 44px', borderRadius: 999, background: AP.accentDeep, boxShadow: '0 0 60px rgba(16,185,129,0.45)', color: '#04140D', fontSize: 62, fontWeight: 900, letterSpacing: 1}}>
					{c.recap.badge ?? (
						<>
							<NumberCounter value={total} prefix={c.currency ?? '$'} fontSize={62} color="#04140D" roll={false} />
							<span style={{marginLeft: 16}}>SPLIT</span>
						</>
					)}
				</div>
				{c.recap.example && <Label size={24} color={AP.gold} style={{border: `2px solid ${AP.gold}`, borderRadius: 10, padding: '6px 12px'}}>example</Label>}
			</div>

			{/* grid */}
			<div style={{position: 'absolute', inset: 0, perspective: 2000}}>
				{c.items.map((it, i) => {
					const a = sp(frame, fps, s(0.08) + i * s(0.09), {damping: 14, stiffness: 140, mass: 0.85});
					const lastOdd = N % 2 === 1 && i === N - 1;
					const x = SAFE.left + (lastOdd ? 0 : (i % 2) * (cellW + GAP));
					const y = GRID_Y + Math.floor(i / 2) * (cellH + GAP);
					const tease = Boolean(it.tease);
					return (
						<div key={i} style={{position: 'absolute', left: x, top: y, width: lastOdd ? COL_W : cellW, height: cellH, ...glass(tease ? 0.5 : 0.15, tease), padding: `${30 * scale}px 34px`,
							display: 'flex', flexDirection: 'column', overflow: 'hidden', opacity: Math.min(1, a * 2), transform: `rotateY(${(1 - a) * 90}deg) scale(${0.9 + 0.1 * a})`}}>
							<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
								<Label size={24} color={tease ? AP.gold : AP.muted}>{tease ? `⚠️ #${i + 1}` : `#${i + 1}`}</Label>
								<span style={{fontSize: 28, fontWeight: 900, color: AP.accent}}>{pct[i]}%</span>
							</div>
							<div style={{fontSize: Math.min(92 * scale, 560 / Math.max(3, it.ticker.length)), fontWeight: 900, letterSpacing: -3, lineHeight: 1, marginTop: 20 * scale, whiteSpace: 'nowrap'}}>{it.ticker}</div>
							<div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 'auto'}}>
								<span style={{fontSize: 74 * scale, fontWeight: 900, color: AP.accent, letterSpacing: -2}}>{money(c, it.amount)}</span>
								<span style={{fontSize: 38 * scale, fontWeight: 800, color: AP.muted}}>({pct[i]}%)</span>
							</div>
							<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, background: itemColor(c, i), opacity: 0.9}} />
						</div>
					);
				})}
			</div>

			{/* colour-coded split bar */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: barY, display: 'flex', gap: 8, height: 16}}>
				{c.items.map((it, i) => {
					const g = sp(frame, fps, s(0.4) + i * s(0.1), 'smooth');
					return (
						<div key={i} style={{flex: it.amount, borderRadius: 8, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${100 * g}%`, background: itemColor(c, i)}} />
						</div>
					);
				})}
			</div>

			{/* closing line */}
			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: barY + 70, textAlign: 'center', fontSize: 80, fontWeight: 900, letterSpacing: -2, lineHeight: 1.1, textWrap: 'balance'} as React.CSSProperties}>
				<div style={{opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`}}>{c.recap.closing[0]}</div>
				{c.recap.closing[1] && <div style={{opacity: l2, transform: `translateY(${(1 - l2) * 30}px)`, color: AP.accent}}>{c.recap.closing[1]}</div>}
			</div>

			<div style={{position: 'absolute', left: SAFE.left, width: COL_W, top: 1408, textAlign: 'center', fontSize: 26, fontWeight: 600, color: AP.muted, opacity: 0.85 * foot}}>
				{c.recap.disclaimer ?? 'My plan, not financial advice.'}
			</div>

			<Sfx at={s(0.05)} name="chime" volume={0.25} />
			<Sfx at={t1} name="whoosh-soft" volume={0.2} />
		</AbsoluteFill>
	);
};
