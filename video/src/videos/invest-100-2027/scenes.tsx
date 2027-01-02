import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AmazonLogo, AppleLogo, BookmarkSimple, ChartLineUp, Check, Cpu, Drop, Globe as GlobeIcon, HandPointing, Lightning, PaperPlaneTilt, WindowsLogo, type Icon} from '@phosphor-icons/react';
import {arc, E, kf, mix, shake} from '../../story/lib/motion';
import {FACTS, pct, SLICES, TOTAL} from './facts';
import {Globe} from './Globe';
import {At, Bar, C, FONT, glass, GrowthLine, MotionBlur, Pill, SAFE, Sfx, Ticker, Txt, useT} from './kit';

const CARD = {x: SAFE.left, y: 290, w: SAFE.w, h: 1010};
const PAD = 56;

/** Scene boundaries in seconds, all derived from the narration. */
export const useMarks = () => {
	const {cue, end} = useT();
	return {
		slice: cue('L1', 'have', 0.02),
		voo: cue('L2', undefined, -0.45),
		schd: cue('L3', undefined, -0.34),
		vgt: cue('L4', undefined, -0.34),
		vxus: cue('L5', undefined, -0.3),
		frac: cue('L6', undefined, -0.3),
		bento: cue('L7', undefined, -0.14),
		outro: cue('L8', undefined, -0.24),
		end: end('L9'),
	};
};

/* ---------- the $100 note (a stylised chip, not real currency) ---------- */
const NOTE = {w: 840, h: 400};
const Note: React.FC = () => (
	<div style={{position: 'absolute', width: NOTE.w, height: NOTE.h, borderRadius: 40, background: `linear-gradient(135deg, ${C.emHi} 0%, ${C.em} 40%, ${C.emDeep} 100%)`, boxSizing: 'border-box', fontFamily: FONT}}>
		<div style={{position: 'absolute', inset: 22, borderRadius: 26, border: '3px solid rgba(255,255,255,.45)'}} />
		<div style={{position: 'absolute', left: NOTE.w / 2 - 165, top: NOTE.h / 2 - 165, width: 330, height: 330, borderRadius: 999, background: 'rgba(3,20,13,.16)'}} />
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Txt size={210} weight={900}>$100</Txt></div>
	</div>
);
const CUTS = SLICES.reduce<number[]>((a, x) => [...a, a[a.length - 1] + x.amount / TOTAL], [0]);

/* ---------- 1. hook ---------- */
export const Hook: React.FC = () => {
	const {t, cue, p, s, bump} = useT();
	const m = useMarks();
	if (t > m.voo + 0.75) return null;
	// readable on frame 1: the card is already in place and lands from a small over-scale
	const land = kf(t, [0, 0.26], [0, 1], E.out);
	const sh = shake(t * 30, 3, 9, 12);
	const counted = kf(t, [0.12, cue('L1', '$100', 0.12)], [0, 1], E.soft);
	const n = Math.round(counted * FACTS.total.value);
	const hit = cue('L1', '$100', 0.12);
	const out = p(cue('L1', 'even', -0.14), 0.42, E.inOut);
	const sub = p(cue('L1', 'in', 0.05), 0.4);
	const noteIn = s(cue('L1', 'even', -0.06), 'snappy');
	const open = p(m.slice + 0.5, 0.5, E.inOut);
	const exit = p(m.voo, 0.42, E.in);
	const labels = [cue('L1', 'single', -0.05), cue('L1', 'single', 0.2), cue('L1', 'full', -0.02), cue('L1', 'share.', -0.02)];
	return (
		<AbsoluteFill>
			{out < 1 && (
				<div style={{position: 'absolute', left: CARD.x + sh.x, top: 360 + sh.y, width: CARD.w, height: 850, transform: `scale(${mix(1.14, 1, land) * (1 + out * 0.12)})`, opacity: 1 - out, ...glass(0.85 + 0.15 * Math.sin(t * 5))}}>
					<At x={420} y={98} s={bump(cue('L1', '2027,'), 0.1)}><Pill solid size={38} glow={0.8}>2027 STARTER PORTFOLIO</Pill></At>
					<At x={420} y={226}><Txt size={90} weight={900}>HOW TO INVEST</Txt></At>
					<At x={420} y={328}><Txt size={90} weight={900}>$100 IN 2027</Txt></At>
					<At x={420} y={536} s={(0.94 + 0.06 * counted) * bump(hit, 0.12)}><Txt size={264} weight={900} color={C.em} glow={0.6 + 0.9 * Math.max(0, 1 - Math.abs(t - hit) * 2)}>${n}</Txt></At>
					<div style={{position: 'absolute', left: 130, top: 690}}><Bar w={580} h={16} p={counted} max={100} /></div>
				</div>
			)}
			{/* subtitle fades in under the counter, then rises to become the heading of the slice beat */}
			<At y={mix(1134, 420, out)} o={sub * (1 - p(m.voo - 0.12, 0.2))} s={mix(1, 1.42, out)}><Txt size={48} color={out > 0.5 ? C.ink : C.body} weight={800}>No full shares needed</Txt></At>

			{t > cue('L1', 'even', -0.06) && t < m.slice - 0.04 && <div style={{position: 'absolute', left: SAFE.left, top: 600, width: NOTE.w, height: NOTE.h, transform: `scale(${mix(0.5, 1, noteIn)})`, opacity: Math.min(1, noteIn * 2)}}><Note /></div>}
			{t >= m.slice - 0.04 && SLICES.map((sl, i) => {
				const a = CUTS[i];
				const b = CUTS[i + 1];
				const gap = 16;
				const inner = SAFE.w - gap * 3;
				const x0 = SAFE.left + a * NOTE.w;
				const w0 = (b - a) * NOTE.w;
				const x1 = SAFE.left + a * inner + i * gap;
				const w1 = (b - a) * inner;
				const cutI = p(m.slice + Math.min(i, 2) * 0.13, 0.16);
				const spread = (i - 1.35) * 9 * cutI * (1 - open);
				const x = mix(x0, x1, open) + spread;
				const w = mix(w0, w1, open);
				const h = mix(NOTE.h, 560, open);
				const y = 800 - h / 2;
				const lb = s(labels[i], 'bouncy');
				if (i === 0 && t >= m.voo) return null; // slot #1 becomes the VOO card
				return (
					<div key={i} style={{position: 'absolute', left: x + exit * 900, top: y, width: w, height: h, transform: `scale(${mix(0.5, 1, noteIn)})`, transformOrigin: `${540 - x}px ${800 - y}px`, opacity: Math.min(1, noteIn * 2) * (1 - exit)}}>
						<div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: 1 - open, borderRadius: open > 0 ? 40 * open : 0}}><div style={{position: 'absolute', left: -a * NOTE.w, top: (h - NOTE.h) / 2}}><Note /></div></div>
						<div style={{position: 'absolute', inset: 0, opacity: open, ...glass(0.55 + 0.45 * Math.max(0, 1 - Math.abs(t - labels[i] - 0.1) * 3), 36)}}>
							<div style={{position: 'absolute', left: 18, right: 18, bottom: 18, height: `${lb * 34}%`, borderRadius: 22, background: 'linear-gradient(180deg, rgba(52,227,166,.55), rgba(16,185,129,.12))'}} />
							<At x={w / 2} y={h * 0.4} s={lb}><Txt size={i ? 68 : 124} weight={900} glow={0.5}>${sl.amount}</Txt></At>
						</div>
					</div>
				);
			})}
			{/* the three blade strokes */}
			{[1, 2, 3].map((i) => {
				const at = m.slice + (i - 1) * 0.13;
				const k = p(at - 0.1, 0.2, E.inOut);
				const fade = 1 - p(at + 0.1, 0.3);
				if (k <= 0 || fade <= 0) return null;
				return <div key={i} style={{position: 'absolute', left: SAFE.left + CUTS[i] * NOTE.w - 4, top: 510, width: 8, height: 580 * k, borderRadius: 8, background: '#fff', opacity: fade, boxShadow: `0 0 34px 8px ${C.emHi}`}} />;
			})}

			<Sfx at={0} n="impact" v={0.3} />
			<Sfx at={hit - 0.08} n="register" v={0.26} />
			<Sfx at={cue('L1', 'even', -0.1)} n="whoosh-soft" />
			{[0, 1, 2].map((i) => <Sfx key={i} at={m.slice + i * 0.13 - 0.03} n="card" v={0.4} />)}
			{labels.map((l, i) => <Sfx key={i} at={l} n="tick" v={0.25} />)}
		</AbsoluteFill>
	);
};

/* ---------- shared fund card ---------- */
const Fund: React.FC<{i: number; line: string; after: string; ring?: boolean; children: React.ReactNode; glow?: number}> = ({i, line, after, ring, children, glow = 0.3}) => {
	const {cue, s, p, t, bump} = useT();
	const {ticker, amount} = SLICES[i];
	const money = cue(line, '$' + amount, -0.05);
	const tick = cue(line, ticker, -0.1);
	const go = p(tick - 0.1, 0.34, E.inOut); // the amount lands big, then flies into the badge as the ticker is spoken
	const fill = p(tick + 0.1, 0.9, E.inOut);
	const b = t < tick + 0.2 ? 0 : bump(tick + 0.2, 0.14);
	const chip = s(money, 'bouncy');
	const r = 92;
	const len = 2 * Math.PI * r;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...glass(glow)}}>
			{children}
			<div style={{position: 'absolute', left: PAD - 6, top: 62}}><Ticker text={ticker} from={cue(line, ticker)} to={cue(line, after) - 0.1} size={166} /></div>
			{ring ? (
				<div style={{position: 'absolute', right: 44, top: 44, width: 212, height: 212, transform: `scale(${b})`}}>
					<svg width={212} height={212} style={{position: 'absolute', transform: 'rotate(-90deg)', overflow: 'visible', filter: 'drop-shadow(0 0 14px rgba(16,185,129,.6))'}}>
						<circle cx={106} cy={106} r={r} fill="none" stroke={C.track} strokeWidth={22} />
						<circle cx={106} cy={106} r={r} fill="none" stroke={C.em} strokeWidth={22} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - (pct(amount) / 100) * fill)} opacity={fill > 0.01 ? 1 : 0} />
					</svg>
					<At x={106} y={94}><Txt size={62} weight={900} color={C.emHi}>${amount}</Txt></At>
					<At x={106} y={142}><Txt size={27} weight={700} color={C.body} ls={0}>{pct(amount)}%</Txt></At>
				</div>
			) : (
				<>
					<div style={{position: 'absolute', right: PAD, top: 84, transform: `scale(${b})`}}><Pill solid size={70} glow={0.8} style={{padding: '24px 34px', fontWeight: 900}}>${amount}</Pill></div>
					<div style={{position: 'absolute', left: PAD, top: 262, opacity: p(tick, 0.3)}}><Bar w={CARD.w - PAD * 2} p={fill} max={pct(amount)} /></div>
					<div style={{position: 'absolute', left: PAD, top: 304, opacity: p(tick + 0.1, 0.3)}}><Txt size={30} weight={700} color={C.body} ls={0}>{Math.round(pct(amount) * fill)}% of your ${TOTAL}</Txt></div>
				</>
			)}
			{t >= money && t < tick + 0.22 && (
				<At x={mix(420, ring ? 690 : 680, go)} y={mix(620, ring ? 150 : 138, go)} s={chip * mix(1, 0.36, go)} z={6}>
					<div style={{width: 500, height: 300, borderRadius: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${C.emHi}, ${C.em} 45%, ${C.emDeep})`, boxShadow: '0 30px 70px rgba(0,0,0,.5), 0 0 90px rgba(16,185,129,.5)', position: 'relative'}}>
						<div style={{position: 'absolute', inset: 16, borderRadius: 46, border: '3px solid rgba(255,255,255,.45)'}} />
						<Txt size={190} weight={900}>${amount}</Txt>
					</div>
				</At>
			)}
		</div>
	);
};
const Place: React.FC<{children: React.ReactNode; dx?: number; dy?: number; scale?: number; o?: number; rot?: number}> = ({children, dx = 0, dy = 0, scale = 1, o = 1, rot = 0}) => (
	<div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: `translate(${dx}px,${dy}px) scale(${scale}) rotate(${rot}deg)`, opacity: o}}>{children}</div>
);
const bez = (f: (x: number) => number, n = 48): [number, number][] => Array.from({length: n}, (_, i) => [i / (n - 1), f(i / (n - 1))]);
const TREND = bez((x) => 0.08 + 0.62 * x + 0.05 * Math.sin(x * 21) + 0.035 * Math.sin(x * 47 + 1));
const STEEP = bez((x) => 0.03 + 0.93 * Math.pow(x, 3.1) + 0.012 * Math.sin(x * 30));
/** Swipe offset between two cards: eased position plus its velocity, for motion blur. */
const swipe = (t: number, at: number, dur: number, dist: number) => {
	const f = (x: number) => kf(x, [at, at + dur], [0, dist], E.inOut);
	return {d: f(t), v: (f(t + 0.008) - f(t - 0.008)) / 0.016};
};
const SWIPE = 0.42;

/* ---------- 2. VOO ---------- */
const COMPANIES: [string, Icon, string][] = [['Apple', AppleLogo, 'Apple,'], ['Microsoft', WindowsLogo, 'Microsoft,'], ['Amazon', AmazonLogo, 'Amazon.']];
export const Voo: React.FC = () => {
	const {t, cue, p, s} = useT();
	const m = useMarks();
	if (t < m.voo || t > m.schd + SWIPE) return null;
	const k = p(m.voo, 0.58, E.inOut);
	const ang = k * 180;
	const inner = SAFE.w - 48;
	const w0 = inner * 0.4;
	const w = mix(w0, CARD.w, k);
	const h = mix(560, CARD.h, k);
	const cx = mix(SAFE.left + w0 / 2, 540, k);
	const cy = mix(800, CARD.y + CARD.h / 2, k);
	const sw = swipe(t, m.schd, SWIPE, -1080);
	const five = cue('L2', '500', -0.04);
	const like = cue('L2', 'like', -0.06);
	const dim = p(like, 0.35, E.inOut);
	const pill = s(five, 'bouncy');
	const drift = 1 + 0.018 * p(m.voo + 0.6, 6, (x) => x);
	return (
		<MotionBlur id="mb-voo" vx={sw.v}>
			<div style={{position: 'absolute', left: cx - w / 2 + sw.d, top: cy - h / 2, width: w, height: h, transform: `perspective(1700px) rotateY(${ang < 90 ? ang : ang - 180}deg) scale(${drift})`}}>
				{ang < 90 ? (
					<div style={{position: 'absolute', inset: 0, ...glass(1, 36)}}><div style={{position: 'absolute', left: 18, right: 18, bottom: 18, height: '34%', borderRadius: 22, background: 'linear-gradient(180deg, rgba(52,227,166,.55), rgba(16,185,129,.12))'}} /><At x={w / 2} y={h * 0.4}><Txt size={124} weight={900} glow={0.5}>${SLICES[0].amount}</Txt></At></div>
				) : (
					<div style={{position: 'absolute', left: 0, top: 0, width: CARD.w, height: CARD.h, transformOrigin: '0 0', transform: `scale(${w / CARD.w},${h / CARD.h})`}}>
						<Fund i={0} line="L2" after="gives" glow={0.35}>
							<div style={{position: 'absolute', left: 0, top: 430}}><GrowthLine id="g-voo" pts={TREND} p={p(cue('L2', 'VOO'), 5, E.inOut)} w={CARD.w} h={580} o={0.2} /></div>
							<svg width={CARD.w} height={CARD.h} style={{position: 'absolute', inset: 0}}>
								{Array.from({length: FACTS.vooCompanies.value}).map((_, n) => {
									const c = n % 25;
									const r = Math.floor(n / 25);
									const seen = p(cue('L2', 'VOO', 0.15) + c * 0.02, 0.3);
									const lit = p(five + 0.05 + (Math.hypot(c - 12, (r - 9.5) * 0.8) / 15) * 0.8, 0.18);
									return <circle key={n} cx={PAD + 9 + c * 29.6} cy={532 + r * 21.5} r={6.2 + 1.6 * Math.sin(lit * Math.PI)} fill={lit > 0.5 ? C.em : '#fff'} opacity={seen * mix(0.13, 0.95, lit) * mix(1, 0.1, dim)} />;
								})}
							</svg>
							<At x={420} y={428} s={pill}><Pill size={40} glow={0.6}>{FACTS.vooCompanies.value} Major U.S. Companies</Pill></At>
							{COMPANIES.map(([name, I, w_], n) => {
								const inn = s(like + n * 0.07, 'snappy');
								const at = cue('L2', w_, -0.04);
								const lit = p(at, 0.18);
								const pop = 1 + 0.14 * Math.sin(Math.min(1, Math.max(0, (t - at) / 0.32)) * Math.PI);
								return (
									<At key={name} x={168 + n * 252} y={730 + (1 - inn) * 60} s={pop} o={inn}>
										<div style={{width: 222, height: 262, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, ...glass(lit, 40)}}>
											<I size={120} weight="fill" color={lit > 0.5 ? C.emHi : 'rgba(255,255,255,.35)'} />
											<Txt size={34} weight={800} color={lit > 0.5 ? '#fff' : C.muted} ls={-0.5}>{name}</Txt>
										</div>
									</At>
								);
							})}
						</Fund>
					</div>
				)}
			</div>
			<Sfx at={m.voo + 0.05} n="whoosh" v={0.4} />
			<Sfx at={cue('L2', 'VOO')} n="pop" v={0.3} />
			<Sfx at={five} n="chime" v={0.22} />
			{COMPANIES.map(([n, , w_]) => <Sfx key={n} at={cue('L2', w_, -0.03)} n="click" v={0.35} />)}
		</MotionBlur>
	);
};

/* ---------- 3. SCHD ---------- */
export const Schd: React.FC = () => {
	const {t, cue, end, p, s} = useT();
	const m = useMarks();
	if (t < m.schd || t > m.vgt + SWIPE) return null;
	const a = swipe(t, m.schd, SWIPE, -1080);
	const b = swipe(t, m.vgt, SWIPE, -1700);
	const drops = cue('L3', 'targets', 0.1);
	const auto = cue('L3', 'auto-reinvest', -0.05);
	const pay = cue('L3', 'payouts', -0.05);
	const on = p(auto, 0.25);
	const ringIn = s(cue('L3', 'SCHD', 0.15), 'snappy');
	const cx = 420;
	const cy = 640;
	const R = 172;
	const spin = 46 * Math.max(0, t - drops) + 210 * Math.max(0, t - auto) * 1;
	const arcPath = (from: number, to: number) => {
		const q = (d: number) => [cx + R * Math.cos((d * Math.PI) / 180), cy + R * Math.sin((d * Math.PI) / 180)];
		const [x0, y0] = q(from);
		const [x1, y1] = q(to);
		return `M${x0},${y0}A${R},${R} 0 0 1 ${x1},${y1}`;
	};
	const stop = end('L3') + 0.1;
	const nDrops = Math.floor((stop - drops) / 0.2);
	const extra = cue('L3', 'extra', -0.05);
	const tiles = [pay, pay + 0.24, pay + 0.48, extra + 0.02, extra + 0.26];
	return (
		<MotionBlur id="mb-schd" vx={a.v} vy={b.v}>
			<Place dx={1080 + a.d} dy={b.d}>
				<Fund i={1} line="L3" after="targets" ring glow={0.3 + 0.3 * on}>
					{/* dividend pill */}
					<At x={222} y={318} s={s(cue('L3', 'dividend', -0.05))}><Pill size={34} icon={Drop}>Dividend payers</Pill></At>
					{/* the loop */}
					<svg width={CARD.w} height={CARD.h} style={{position: 'absolute', inset: 0, opacity: ringIn}}>
						<circle cx={cx} cy={cy} r={R} fill="rgba(16,185,129,0.05)" stroke={C.track} strokeWidth={22} />
						<circle cx={cx} cy={cy} r={R + 40} fill="none" stroke={C.em} strokeWidth={2} opacity={0.35 * on} strokeDasharray="4 14" transform={`rotate(${-spin * 0.4} ${cx} ${cy})`} />
						<g transform={`rotate(${spin} ${cx} ${cy})`}>
							{[0, 180].map((o) => (
								<g key={o} transform={`rotate(${o} ${cx} ${cy})`} opacity={mix(0.35, 1, on)}>
									<path d={arcPath(18, 150)} fill="none" stroke={C.em} strokeWidth={22} strokeLinecap="round" />
									<path d={`M${cx - 34},${cy + R - 0}L${cx + 20},${cy + R - 40}L${cx + 20},${cy + R + 40}Z`} fill={C.emHi} transform={`rotate(70 ${cx} ${cy})`} />
								</g>
							))}
						</g>
					</svg>
					{/* droplets fall from the ticker into the loop */}
					{Array.from({length: nDrops}).map((_, i) => {
						const at = drops + i * 0.2;
						const k = (t - at) / 0.55;
						if (k < 0 || k > 1) return null;
						const x0 = 440 + [40, 90, 10, 120, 60, 0, 100][i % 7];
						const y = mix(250, cy - R + 4, k * k);
						return <At key={i} x={mix(x0, cx, k * k)} y={y} s={0.5 + 0.5 * Math.min(1, k * 4)} o={k > 0.9 ? (1 - k) * 10 : 1}><Drop size={54} weight="fill" color={C.emHi} style={{filter: 'drop-shadow(0 0 10px rgba(16,185,129,.9))'}} /></At>;
					})}
					<At x={cx} y={cy} s={0.86 * ringIn + 0.14 * s(auto)} o={mix(0.45, 1, on) * ringIn}>
						<Txt size={45} weight={900} ls={-1}>AUTO-</Txt>
						<Txt size={45} weight={900} ls={-1}>REINVEST</Txt>
						<Txt size={34} weight={800} color={C.emHi} ls={3} style={{marginTop: 10}}>DRIP</Txt>
					</At>
					{/* bonus shares thrown off by the loop */}
					{tiles.map((at, i) => {
						const k = s(at, 'snappy');
						if (t < at) return null;
						const [x, y] = arc(Math.min(1, k), [cx, cy + R], [420 + (i - 2) * 132, 898], -20);
						return (
							<At key={i} x={x} y={y} s={0.3 + 0.7 * k}>
								<div style={{width: 110, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', ...glass(0.8, 26)}}>
									<ChartLineUp size={54} weight="bold" color={C.emHi} />
									<div style={{position: 'absolute', right: -10, top: -12, width: 38, height: 38, borderRadius: 99, background: C.em, color: C.onEm, fontWeight: 900, fontSize: 32, lineHeight: '36px', textAlign: 'center'}}>+</div>
								</div>
							</At>
						);
					})}
				</Fund>
				<At x={420} y={CARD.h + 12} s={s(extra)} z={5}><Pill solid size={42} glow={1}>+ Extra Shares</Pill></At>
			</Place>
			<Sfx at={m.schd} n="whoosh" v={0.42} />
			<Sfx at={cue('L3', 'SCHD')} n="pop" v={0.3} />
			<Sfx at={auto} n="lock" v={0.22} />
			{tiles.map((x, i) => <Sfx key={i} at={x} n="coin" v={0.2} />)}
		</MotionBlur>
	);
};

/* ---------- 4. VGT ---------- */
const TRACES = [
	'M0,420H60L90,450V620H120', 'M0,760H50L120,830', 'M0,1120H40L80,1080H120', 'M1080,380H1020L990,410V560H960', 'M1080,720H1010L960,770', 'M1080,1000H1030L1000,1030V1180H960',
	'M300,0V100L80,320V500L120,540', 'M780,0V100L1000,320V470L960,510',
	'M260,1920V1720L80,1540V1290L120,1250', 'M820,1920V1720L1000,1540V1290L960,1250',
];
export const Vgt: React.FC = () => {
	const {t, cue, p, s} = useT();
	const m = useMarks();
	const leave = m.vxus + 0.5;
	if (t < m.vgt || t > leave) return null;
	const a = swipe(t, m.vgt, SWIPE, -1700);
	const tech = cue('L4', 'tech', -0.06);
	const z = p(m.vxus, 0.45, E.inOut);
	const glow = p(cue('L4', 'VGT'), 0.6) * (1 - z);
	const lit = p(tech, 0.2);
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: glow}}>
				{TRACES.map((d, i) => (
					<g key={i} fill="none" strokeLinejoin="round">
						<path d={d} stroke={C.em} strokeWidth={3} opacity={0.28 + 0.25 * lit} />
						<path d={d} pathLength={100} stroke={C.emHi} strokeWidth={7} strokeLinecap="round" strokeDasharray="14 120" strokeDashoffset={20 - ((t * 150 + i * 31) % 134)} opacity={0.95} />
					</g>
				))}
			</svg>
			<MotionBlur id="mb-vgt" vy={a.v}>
				<Place dy={1700 + a.d + z * 60} scale={mix(1, 0.16, z)} o={1 - p(m.vxus + 0.1, 0.2)}>
					<Fund i={2} line="L4" after="adds" glow={0.35 + 0.5 * lit}>
						<svg width={CARD.w} height={CARD.h} style={{position: 'absolute', inset: 0, opacity: 0.5 * glow}}>
							{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${60 + i * 46},1010V${900 - i * 34}L${110 + i * 46},${850 - i * 34}H${330 + i * 30}`} fill="none" stroke={C.em} strokeWidth={2.5} opacity={0.5} />)}
						</svg>
						<div style={{position: 'absolute', left: PAD, top: 450}}><GrowthLine id="g-vgt" pts={STEEP} p={p(cue('L4', 'VGT'), 1.95, E.soft)} w={CARD.w - PAD * 2 - 20} h={480} stroke={10} tip /></div>
						<At x={176} y={610} s={s(cue('L4', 'VGT', 0.25))}><div style={{width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', ...glass(lit, 44)}}><Cpu size={126} weight="duotone" color={lit > 0.5 ? C.emHi : '#fff'} /></div></At>
						<At x={270} y={790} s={s(tech)} r={-2}><Pill solid size={46} icon={Lightning} glow={1}>Tech Firepower</Pill></At>
						<At x={CARD.w - 120} y={970} o={p(cue('L4', 'VGT', 0.3), 0.4)}><Txt size={24} weight={600} color={C.muted} ls={0}>Illustrative</Txt></At>
					</Fund>
				</Place>
			</MotionBlur>
			<Sfx at={m.vgt} n="whoosh" v={0.45} />
			<Sfx at={cue('L4', 'VGT')} n="pop" v={0.3} />
			<Sfx at={tech} n="thud" v={0.35} />
		</>
	);
};

/* ---------- 5. VXUS ---------- */
export const Vxus: React.FC = () => {
	const {t, cue, p, s} = useT();
	const m = useMarks();
	if (t < m.vxus || t > m.frac + 0.45) return null;
	const inn = p(m.vxus + 0.16, 0.75, E.out);
	const out = p(m.frac, 0.36, E.in);
	const head = s(m.vxus + 0.2, 'snappy');
	const money = cue('L5', '$20', -0.05);
	const fill = p(money + 0.2, 0.9, E.inOut);
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `scale(${1 - out * 0.12})`}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${mix(2.1, 1, inn)})`, transformOrigin: '540px 860px', opacity: Math.min(1, inn * 1.6)}}>
				<Globe cx={540} cy={868} r={330} lon={kf(t, [m.vxus, cue('L5', 'US.')], [104, -52], (x) => Math.pow(x, 1.5))} lat={20} pinsFrom={cue('L5', 'last', 0.2)} usTag={p(cue('L5', 'thousands'), 0.3)} />
			</div>
			<div style={{position: 'absolute', left: CARD.x, top: CARD.y - (1 - head) * 60, width: CARD.w, height: 204, opacity: head, ...glass(0.35)}}>
				<div style={{position: 'absolute', left: 40, top: 26}}><Ticker text="VXUS" from={cue('L5', 'VXUS')} to={cue('L5', 'takes') - 0.1} size={150} /></div>
				<div style={{position: 'absolute', right: 40, top: 36, transform: `scale(${s(money)})`}}><Pill solid size={62} glow={0.8} style={{padding: '18px 28px', fontWeight: 900}}>$20</Pill></div>
				<div style={{position: 'absolute', right: 40, top: 144, opacity: fill > 0 ? 1 : 0}}><Bar w={188} h={14} p={fill} max={pct(20)} /></div>
				<div style={{position: 'absolute', right: 40, top: 164, width: 188, opacity: p(money + 0.2, 0.3)}}><Txt size={24} weight={700} color={C.body} ls={0}>{pct(20)}%</Txt></div>
			</div>
			<At y={1228} s={s(cue('L5', 'thousands', -0.06))}><Pill size={40} icon={GlobeIcon} glow={0.5}>Thousands of Global Companies</Pill></At>
			<At y={1326} s={s(cue('L5', 'outside', -0.06))}><Pill solid size={40} glow={1}>Outside the U.S.</Pill></At>
			<Sfx at={m.vxus} n="whoosh-soft" v={0.5} />
			<Sfx at={cue('L5', 'VXUS')} n="pop" v={0.3} />
			<Sfx at={cue('L5', 'global')} n="chime" v={0.2} />
			<Sfx at={cue('L5', 'outside')} n="click" v={0.35} />
		</AbsoluteFill>
	);
};

/* ---------- 6. fractional shares ---------- */
const ROW = {h: 156, gap: 16, y: 352};
export const Fractional: React.FC = () => {
	const {t, cue, p, s, bump} = useT();
	const m = useMarks();
	if (t < m.frac || t > m.outro + 0.5) return null;
	const ask = s(cue('L6', undefined, -0.12), 'bouncy');
	const tag = s(cue('L6', 'VOO', 0.05), 'bouncy');
	const strike = p(cue('L6', 'hundreds?', 0.1), 0.26, E.inOut);
	const snap = p(m.bento, 0.24, E.in);
	const rowAt = (i: number) => m.bento + 0.14 + i * 0.15;
	const total = p(rowAt(0), 1.05, E.inOut) * FACTS.total.value;
	const buy = cue('L7', 'buy', 0.02);
	const press = p(buy - 0.08, 0.1) * (1 - p(buy + 0.08, 0.2));
	const done = t > buy + 0.14;
	const exact = cue('L7', 'exact', -0.05);
	const out = p(m.outro, 0.42, E.inOut);
	const hand = p(buy - 0.62, 0.52, E.inOut);
	const handOut = p(buy + 0.45, 0.35, E.in);
	return (
		<AbsoluteFill style={{opacity: 1 - out, filter: out > 0.01 ? `blur(${out * 26}px)` : undefined, transform: `scale(${1 - out * 0.1})`}}>
			{snap < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - snap, transform: `scale(${1 - snap * 0.35})`, transformOrigin: '540px 760px'}}>
					<At y={650} s={ask}>
						<div style={{width: 800, height: 370, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, ...glass(0.4)}}>
							<div style={{transform: `scale(${bump(cue('L6', 'VOO'), 0.07)})`}}><Txt size={84} weight={900}>1 Share of VOO</Txt></div>
							<div style={{opacity: p(cue('L6', 'one'), 0.2)}}><Txt size={104} weight={900} color={C.emHi} glow={0.6}>= Hundreds?</Txt></div>
						</div>
					</At>
					<At y={1010} s={tag} r={-3}>
						<div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 26, padding: '30px 48px', borderRadius: 34, background: strike > 0.5 ? '#1A1F23' : '#fff', boxShadow: '0 30px 70px rgba(0,0,0,.55)'}}>
							<Txt size={92} weight={900} color={strike > 0.5 ? C.muted : C.bg}>$500+</Txt>
							<Txt size={46} weight={800} color={strike > 0.5 ? C.muted : C.bg} ls={-1}>Full Share</Txt>
							<div style={{position: 'absolute', left: -14, top: '50%', marginTop: -8, height: 16, borderRadius: 16, width: `calc(${strike * 100}% + ${28 * strike}px)`, background: C.em, boxShadow: `0 0 26px ${C.em}`}} />
						</div>
					</At>
				</div>
			)}
			{t > m.bento && (
				<>
					<At y={262} s={s(cue('L7', undefined, 0.02)) * bump(exact, 0.05)}><Pill solid size={35} glow={0.8} style={{fontWeight: 800}}>FRACTIONAL SHARES = Exact $ Amounts</Pill></At>
					{SLICES.map((x, i) => {
						const k = s(rowAt(i), 'snappy');
						const hot = i === 0 ? p(buy, 0.15) * (1 - p(buy + 0.7, 0.4)) : 0;
						const wave = Math.max(0, 1 - Math.abs(t - exact - 0.12 - i * 0.14) * 5);
						return (
							<div key={x.ticker} style={{position: 'absolute', left: SAFE.left, top: ROW.y + i * (ROW.h + ROW.gap), width: SAFE.w, height: ROW.h, transform: `translateX(${(1 - k) * (i % 2 ? 560 : -560)}px) scale(${1 + 0.03 * (hot + wave)})`, opacity: Math.min(1, k * 1.5), ...glass(Math.max(0.12, hot, wave), 36)}}>
								<div style={{position: 'absolute', left: 40, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><Txt size={70} weight={900}>{x.ticker}</Txt></div>
								<div style={{position: 'absolute', left: 288, top: ROW.h / 2 - 12}}><Bar w={200} p={p(rowAt(i) + 0.15, 0.6, E.inOut)} max={pct(x.amount)} /></div>
								<div style={{position: 'absolute', right: 168, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><Txt size={72} weight={900} color={C.emHi} glow={0.35}>${x.amount}</Txt></div>
								<div style={{position: 'absolute', right: 34, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><Txt size={38} weight={700} color={C.body} ls={-0.5}>({pct(x.amount)}%)</Txt></div>
							</div>
						);
					})}
					<div style={{position: 'absolute', left: SAFE.left + 40, right: 1080 - SAFE.right + 34, top: 1052, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: p(rowAt(1), 0.3)}}>
						<Txt size={46} weight={800} color={C.body}>Total</Txt>
						<div style={{transform: `scale(${bump(rowAt(0) + 1.05, 0.1)})`, transformOrigin: '100% 50%'}}><Txt size={88} weight={900} glow={0.5}>${total.toFixed(2)}</Txt></div>
					</div>
					<At y={1258} s={s(rowAt(3) + 0.1) * (1 - 0.08 * press)}>
						<div style={{width: 440, height: 128, borderRadius: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: done ? '#fff' : C.em, boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 ${done ? 70 : 36}px rgba(16,185,129,.6)`}}>
							{done && <Check size={54} weight="bold" color={C.emDeep} />}
							<Txt size={54} weight={900} color={C.onEm}>{done ? '$40 of VOO' : 'Buy $40'}</Txt>
						</div>
					</At>
					{t > buy && t < buy + 0.6 && <div style={{position: 'absolute', left: 650 - 200 * p(buy, 0.55), top: 1268 - 200 * p(buy, 0.55), width: 400 * p(buy, 0.55), height: 400 * p(buy, 0.55), borderRadius: 999, border: `5px solid ${C.emHi}`, opacity: 1 - p(buy, 0.55)}} />}
					{hand > 0 && handOut < 1 && <At x={mix(1040, 728, hand) + handOut * 260} y={mix(1330, 1312, hand)} s={1 - 0.12 * press} o={Math.min(1, hand * 3) * (1 - handOut)} z={9}><HandPointing size={124} weight="fill" color="#fff" style={{filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.7))'}} /></At>}
				</>
			)}
			<Sfx at={cue('L6', undefined, -0.1)} n="pop" v={0.35} />
			<Sfx at={cue('L6', 'VOO', 0.05)} n="paper" v={0.35} />
			<Sfx at={cue('L6', 'hundreds?', 0.1)} n="whoosh-soft" v={0.4} />
			{SLICES.map((x, i) => <Sfx key={x.ticker} at={rowAt(i)} n="card" v={0.3} />)}
			<Sfx at={buy - 0.02} n="click" v={0.55} />
			<Sfx at={buy + 0.14} n="register" v={0.2} />
		</AbsoluteFill>
	);
};

/* ---------- 7. outro ---------- */
const Cta: React.FC<{x: number; w: number; at: number; icon: Icon; lines: [string, string]; em?: boolean; iconStyle?: React.CSSProperties; press: number}> = ({x, w, at, icon: I, lines, em, iconStyle, press}) => {
	const {s, t} = useT();
	const k = s(at, 'bouncy');
	return (
		<At x={x} y={1020 + Math.sin(t * 2.4 + x) * 5} s={k * (1 - 0.06 * press)}>
			<div style={{width: w, height: 168, borderRadius: 84, display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 32, boxSizing: 'border-box', background: em ? C.em : '#fff', boxShadow: em ? '0 24px 60px rgba(0,0,0,.5), 0 0 70px rgba(16,185,129,.55)' : '0 24px 60px rgba(0,0,0,.5), 0 0 40px rgba(255,255,255,.16)'}}>
				<div style={{width: 76, height: 76, ...iconStyle}}><I size={76} weight="fill" color={C.onEm} /></div>
				<div>{lines.map((l) => <Txt key={l} size={38} weight={900} color={C.onEm} ls={-1.2} style={{textAlign: 'left', lineHeight: 1.12}}>{l}</Txt>)}</div>
			</div>
		</At>
	);
};
export const Outro: React.FC = () => {
	const {t, cue, p, s, bump} = useT();
	const m = useMarks();
	if (t < m.outro) return null;
	const join = p(cue('L8', 'next', -0.2), 0.45, E.inOut);
	const inn = p(m.outro + 0.1, 0.45, E.out);
	const save = cue('L8', undefined, -0.04);
	const send = cue('L8', 'send', -0.06);
	const fly = p(cue('L8', 'friend', -0.05), 0.9, E.inOut);
	const k = 0.86;
	const pulse = bump(cue('L8', 'paycheck', 0), 0.06);
	const nudge = (at: number) => Math.max(0, 1 - Math.abs(t - at) * 7); // the buttons tap once more under the disclaimer
	const last = cue('L9');
	return (
		<AbsoluteFill>
			{/* the four slices come back together as one $100 */}
			<div style={{position: 'absolute', left: 540 - (NOTE.w * k) / 2, top: 530, width: NOTE.w, height: NOTE.h, transformOrigin: '0 0', transform: `scale(${k})`, opacity: inn}}>
				<div style={{position: 'absolute', inset: 0, transform: `scale(${pulse}) rotate(${Math.sin(t * 1.1) * 0.8}deg)`}}>
					{join >= 1 ? <Note /> : SLICES.map((x, i) => (
						<div key={i} style={{position: 'absolute', left: CUTS[i] * NOTE.w + (i - 1.35) * 38 * (1 - join), top: (i % 2 ? -1 : 1) * 46 * (1 - join) + (1 - inn) * 120, width: (CUTS[i + 1] - CUTS[i]) * NOTE.w + (i < 3 ? 1 : 0), height: NOTE.h, overflow: 'hidden'}}>
							<div style={{position: 'absolute', left: -CUTS[i] * NOTE.w, top: 0}}><Note /></div>
						</div>
					))}
					{join >= 1 && (() => {
						const g = p(cue('L8', 'next', 0.25), 0.7, E.inOut);
						return g > 0 && g < 1 ? <div style={{position: 'absolute', inset: 0, borderRadius: 40, overflow: 'hidden'}}><div style={{position: 'absolute', top: -100, bottom: -100, width: 170, left: -260 + g * 1300, transform: 'rotate(16deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent)'}} /></div> : null;
					})()}
				</div>
			</div>
			<At y={400} s={s(cue('L8', 'start', -0.06)) * bump(cue('L8', '2027.'), 0.09)}><Txt size={104} weight={900}>START IN <span style={{color: C.emHi, textShadow: '0 0 34px rgba(16,185,129,.7)'}}>2027</span></Txt></At>
			<Cta x={338} w={436} at={save} icon={BookmarkSimple} lines={['Save for', 'next paycheck']} em press={Math.max(nudge(save + 0.5), nudge(last - 0.15), nudge(last + 1.05))} iconStyle={{transform: `scale(${bump(save + 0.45, 0.4)})`}} />
			<Cta x={766} w={388} at={send} icon={PaperPlaneTilt} lines={['Send to', 'a friend']} press={Math.max(nudge(send + 0.35), nudge(last + 0.15), nudge(last + 1.35))} iconStyle={{opacity: fly > 0 && fly < 0.97 ? 0.15 : 1}} />
			{fly > 0 && fly < 1 && (() => {
				const [x, y] = arc(fly, [640, 1020], [1180, 460], 120);
				return <At x={x} y={y} s={1 + fly * 0.5} r={fly * 18} o={1 - p(cue('L8', 'friend', 0.55), 0.25)} z={9}><PaperPlaneTilt size={84} weight="fill" color={C.emHi} style={{filter: 'drop-shadow(0 0 18px rgba(16,185,129,.9))'}} /></At>;
			})()}
			<At y={1212} o={0.6 * p(save + 0.5, 0.5)}><Txt size={34} weight={700} color={C.body} ls={0.3}>@stackwithgio</Txt></At>
			<At y={1448} o={p(cue('L9', undefined, -0.08), 0.28)}>
				<Txt size={42} weight={800} ls={-0.6}>Not financial advice.</Txt>
				<Txt size={34} weight={600} color={C.body} ls={-0.2} style={{marginTop: 14}}>For educational purposes only.</Txt>
			</At>
			<Sfx at={m.outro} n="whoosh-soft" v={0.45} />
			<Sfx at={save} n="pop" v={0.4} />
			<Sfx at={cue('L8', 'next', 0.2)} n="lock" v={0.25} />
			<Sfx at={send} n="pop" v={0.4} />
			<Sfx at={cue('L8', 'friend', -0.02)} n="whoosh" v={0.3} />
			<Sfx at={cue('L8', 'start', -0.05)} n="thud" v={0.3} />
		</AbsoluteFill>
	);
};

/** Slim allocation tracker: fills 40/20/20/20 as each fund is covered. */
export const Tracker: React.FC = () => {
	const {cue, p} = useT();
	const m = useMarks();
	const o = p(m.voo + 0.5, 0.3) * (1 - p(m.frac, 0.3));
	if (o <= 0) return null;
	const starts = [cue('L2', '$40'), cue('L3', '$20'), cue('L4', '$20'), cue('L5', '$20')];
	return (
		<div style={{position: 'absolute', left: 240, top: 222, width: 600, display: 'flex', gap: 10, opacity: o}}>
			{SLICES.map((x, i) => <div key={i} style={{flex: x.amount, height: 10, borderRadius: 10, background: C.track, overflow: 'hidden'}}><div style={{width: `${p(starts[i], 0.8, E.inOut) * 100}%`, height: '100%', background: C.em, borderRadius: 10}} /></div>)}
		</div>
	);
};
