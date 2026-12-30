import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {arc, E, kf, mix, prog, shake} from '../../../story/lib/motion';
import {At, Burst, FONT, P, S, T, useT} from '../../credit-over-debit/kit';
import {FACTS, STOCK_PCT} from '../facts';
import {BIN, cell, CX, FOOTER_Y, HEAD, HOVER, KEYS, mid, type Key, type R} from '../layout';

const BLUE = '#6FB7FF';
const TAU = Math.PI * 2;

/** Same look as the kit's Bg, but every motion completes whole cycles so the last frame meets frame 0. */
const LoopBg: React.FC<{f: number; total: number}> = ({f, total}) => {
	const o = (f / total) * 90 * 4 % 90;
	const a = (f / total) * TAU;
	return (
		<AbsoluteFill style={{background: P.bg}}>
			<div style={{position: 'absolute', inset: -90, transform: `translate(${o}px,${o}px)`, backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.045) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
			<AbsoluteFill style={{background: `radial-gradient(760px 760px at ${CX + Math.sin(a) * 120}px ${800 + Math.sin(a * 2) * 70}px, ${P.accent}, transparent 70%)`, opacity: 0.13}} />
			<AbsoluteFill style={{background: 'radial-gradient(120% 75% at 50% 46%, transparent 50%, rgba(0,0,0,0.65) 100%)'}} />
		</AbsoluteFill>
	);
};

/** VOO is the only solid emerald chip; every other fund is an outline. */
const Chip: React.FC<{at: [number, number]; size?: number; s?: number; o?: number; solid?: boolean; children: React.ReactNode}> = ({at: [x, y], size = 64, s = 1, o = 1, solid, children}) => (
	<At x={x} y={y} s={s} o={o} z={10}>
		<div style={{padding: `${size * 0.2}px ${size * 0.5}px`, borderRadius: 999, background: solid ? P.accent : '#0E1012', border: `4px solid ${solid ? P.accent : '#C9CED4'}`, boxShadow: '0 16px 40px rgba(0,0,0,.6)'}}>
			<T size={size} color={solid ? '#06150D' : P.ink} ls={1}>{children}</T>
		</div>
	</At>
);

const G: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{color: P.accent}}>{children}</span>;

export const Board: React.FC = () => {
	const {frame, cue, s} = useT();
	const {durationInFrames: total} = useVideoConfig();

	const tVoo = cue('L2', 'VOO');
	const tTwo = cue('L2', 'two');
	const tGrid = cue('L3') - 4;
	const tAllDay = cue('L4', 'stock');
	const tRecipe = cue('L5', 'Index');
	const tList = cue('L6', 'list,');
	const tSp = cue('L6', 'S&P');
	const tFly = cue('L7', 'VOO');
	const tLand = cue('L7', 'ETF');
	const tSame = cue('L8');
	const tMutual = cue('L8', 'mutual');
	const tPriced = cue('L9');
	const tTarget = cue('L10', 'target-date');
	const tInside = cue('L11', 'other');
	const tShift = cue('L11', 'shifting');
	const tAsk = cue('L12');
	const tQ1 = cue('L12', 'wrapper,');
	const tQ2 = cue('L12', 'recipe?');
	const tBack = cue('L12', undefined, 0.02, 'end');
	const names: Record<Key, number> = {index: cue('L13', 0), etf: cue('L13', 'ETF.'), mutual: cue('L13', 'Mutual'), target: cue('L13', 'Target-date')};
	const tWhich = cue('L14');

	/** 1 while a..b, eased at both ends */
	const win = (a: number, b: number, d = 6) => Math.min(prog(frame, a, d), 1 - prog(frame, b, d));
	const grid = prog(frame, tGrid, 15, E.inOut) * (1 - prog(frame, tBack, 13, E.inOut));
	const cells = win(tGrid + 9, tBack, 8);
	const askDim = 1 - 0.5 * prog(frame, tAsk, 10);

	const lit: Record<Key, number> = {
		index: Math.max(win(tTwo, tGrid), win(tRecipe, tFly), win(tFly + 12, tSame), win(tQ2, tBack), win(names.index, names.etf - 2)),
		etf: Math.max(win(tTwo, tGrid), win(cue('L3'), tRecipe), win(tLand, tSame), win(tQ1, tBack), win(names.etf, names.mutual - 2)),
		mutual: Math.max(win(tMutual, tTarget), win(tQ1, tBack), win(names.mutual, names.target - 2)),
		target: Math.max(win(tTarget, tAsk), win(tQ2, tBack), win(names.target, tWhich - 2)),
	};
	const dim: Record<Key, number> = {index: 1, etf: 1, mutual: 1 - 0.6 * win(tTwo, tGrid), target: 1 - 0.6 * win(tTwo, tGrid)};
	const LABEL: Record<Key, [string, string, string, number]> = {
		index: ['INDEX\nFUND', 'INDEX\nFUND', 'copies a list', tList],
		etf: ['ETF', 'ETF', 'trades all day', tAllDay],
		mutual: ['MUTUAL\nFUND', 'MUTUAL FUND', 'priced once a day', tPriced],
		target: ['TARGET-\nDATE FUND', 'TARGET-\nDATE', 'funds in a fund', tInside],
	};

	const box = (k: Key) => {
		const [a, b] = [BIN[k], HEAD[k]];
		const r: R = {x: mix(a.x, b.x, grid), y: mix(a.y, b.y, grid), w: mix(a.w, b.w, grid), h: mix(a.h, b.h, grid)};
		const on = lit[k];
		const small = grid > 0.5;
		const sub = prog(frame, LABEL[k][3], 8) * (grid > 0.95 ? 1 : 0);
		const lift = k === 'index' || k === 'etf' ? win(tTwo, tGrid) * 60 : 0; // room for the chip that lands here
		return (
			<div key={k} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', borderRadius: mix(34, 22, grid), border: `4px solid ${on > 0.5 ? P.accent : '#3A4149'}`, background: on > 0.02 ? `rgba(23,213,130,${0.05 + 0.13 * on})` : '#15191C', boxShadow: `0 0 ${60 * on}px rgba(23,213,130,.28)`, opacity: dim[k], transform: `scale(${1 + 0.025 * on * (1 - grid)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{transform: `translateY(${-lift}px)`}}>
					<T size={small ? mix(48, k === 'mutual' || k === 'target' ? 36 : 40, grid) : mix(58, 48, grid)} color={on > 0.5 ? P.accent : P.ink} ls={-1} style={{whiteSpace: 'pre-line'}}>{small ? LABEL[k][1] : LABEL[k][0]}</T>
				</div>
				{sub > 0 && <div style={{marginTop: 8, fontFamily: FONT, fontWeight: 700, fontSize: 26, color: P.body, opacity: sub, textAlign: 'center', whiteSpace: 'nowrap'}}>{LABEL[k][3] === tInside ? <>funds in<br />a fund</> : LABEL[k][2]}</div>}
			</div>
		);
	};

	const cellBox = (r: 0 | 1, c: 0 | 1, on: number, children?: React.ReactNode) => {
		const b = cell(r, c);
		return <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: 'border-box', borderRadius: 22, background: '#14181B', border: `3px solid ${on > 0.5 ? P.accent : '#23282D'}`, opacity: cells, fontFamily: FONT}}>{children}</div>;
	};

	/* ---- VOO chip(s) ---- */
	const bob = Math.sin((frame / total) * TAU * 14) * 6;
	const hover: [number, number] = [HOVER[0], HOVER[1] + bob];
	const split = prog(frame, tTwo - 11, 11, E.inOut);
	const landing = (k: Key): [number, number] => [mid(BIN[k])[0], mid(BIN[k])[1] + 82];
	const vooPulse = 1 + 0.28 * win(tVoo, tVoo + 7, 5);
	const vooCell: [number, number] = [mid(cell(0, 0))[0], cell(0, 0).y + 112];
	const fly = prog(frame, tFly, tLand - tFly, E.inOut);
	const home = prog(frame, tBack, 14, E.inOut);
	const qIn = s(tWhich);

	/* ---- the S&P 500 recipe copied into the other wrapper ---- */
	const copy = prog(frame, tSame + 4, tMutual - tSame + 4, E.inOut);
	const spFrom: [number, number] = [mid(cell(0, 0))[0], cell(0, 0).y + 205];
	const spTo: [number, number] = [mid(cell(0, 1))[0], cell(0, 1).y + 112];

	/* ---- target-date ---- */
	const td = cell(1, 1);
	const tdIn = s(tTarget + 3);
	const shift = prog(frame, tShift, 55, E.inOut);
	const stock = mix(STOCK_PCT, 60, shift);

	const hit = shake(frame, 0, 20, 12);
	const land = shake(frame, tTwo, 12, 10);

	const titles: [number, number, React.ReactNode][] = [
		[tGrid, tRecipe - 3, <>ETF = <G>wrapper</G></>],
		[tRecipe - 3, cue('L7') - 3, <>Index fund = <G>recipe</G></>],
		[cue('L7') - 3, tSame - 3, <><G>VOO</G> = both</>],
		[tSame - 3, cue('L10') - 3, <span style={{fontSize: 64}}>Same recipe, <G>new wrapper</G></span>],
		[cue('L10') - 3, tAsk - 3, <>Funds <G>inside a fund</G></>],
		[tAsk - 3, tBack, <>Ask <G>2 questions</G></>],
	];
	const slam = kf(frame, [0, 5], [1.1, 1], E.out);
	const hookOut = prog(frame, tGrid, 6);

	return (
		<AbsoluteFill>
			<LoopBg f={frame} total={total} />
			<AbsoluteFill style={{transform: `translate(${hit.x + land.x}px,${hit.y + land.y}px)`}}>
				<At x={CX} y={172}><T size={28} color={P.muted} weight={800} ls={6}>STACK <G>WITH</G> GIO</T></At>

				{/* hook: complete on frame 0, still settling from the slam */}
				<At x={CX} y={268} s={slam} r={-2} o={1 - hookOut} z={20}>
					<div style={{background: P.accent, borderRadius: 24, padding: '16px 34px', boxShadow: '0 18px 60px rgba(23,213,130,.4)'}}><T size={82} color="#06150D" ls={-1}>TRICK QUESTION</T></div>
				</At>
				<At x={CX} y={384} o={1 - hookOut}><T size={70}><G>VOO</G> is <span style={{display: 'inline-block', color: frame >= tTwo ? P.accent : P.ink, transform: `scale(${1 + 0.22 * win(tTwo, tTwo + 8, 5)})`}}>two</span> of them</T></At>
				<Burst at={-3} x={CX} y={268} n={22} r={520} dur={16} />

				{titles.map(([a, b, el], i) => {
					const o = win(a, b, 4);
					return <At key={i} x={CX} y={296 + (1 - prog(frame, a, 7)) * 26} o={o}><T size={76}>{el}</T></At>;
				})}
				<At x={CX} y={330} s={0.85 + 0.15 * s(tBack + 5)} o={prog(frame, tBack + 3, 5)}><T size={88}>Which one is <G>VOO</G>?</T></At>

				{/* axes */}
				<At x={mid(HEAD.etf)[0] + 160} y={420} o={win(cue('L3', 'wrapper.'), tBack)}><T size={32} weight={800} ls={7} color={lit.etf > 0.5 && frame > tQ1 ? P.accent : P.muted}>{frame >= tQ1 ? '1. WRAPPER?' : 'WRAPPER'}</T></At>
				<At x={mid(HEAD.index)[0]} y={518} o={win(cue('L5', 'recipe.'), tBack)}><T size={30} weight={800} ls={frame >= tQ2 ? 1 : 5} color={frame >= tQ2 ? P.accent : P.muted}>{frame >= tQ2 ? '2. RECIPE?' : 'RECIPE'}</T></At>

				{/* cells */}
				<AbsoluteFill style={{opacity: askDim}}>
					{cellBox(0, 0, win(tLand, tSame))}
					{cellBox(0, 1, win(tMutual + 6, tTarget))}
					{cellBox(1, 0, 0, <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 26, fontWeight: 700, lineHeight: 1.25, color: P.muted, opacity: prog(frame, tInside, 10)}}>ETF versions<br />exist too</div>)}
					{cellBox(1, 1, win(tTarget + 6, tAsk))}
				</AbsoluteFill>

				{KEYS.map(box)}

				{/* ETF: price moving all day */}
				{win(tAllDay, tRecipe) > 0 && (
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: win(tAllDay, tRecipe)}}>
						<polyline fill="none" stroke={P.accent} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" points={Array.from({length: 45}, (_, i) => i).filter((i) => i / 44 <= prog(frame, tAllDay, 26, (x) => x)).map((i) => `${cell(0, 0).x + 22 + i * 5.9},${cell(0, 0).y + 150 - i * 0.9 + Math.sin(i * 0.8) * 20 + Math.sin(i * 0.33) * 26}`).join(' ')} />
					</svg>
				)}

				{/* index fund: the list it copies */}
				<At x={(cell(0, 0).x + cell(0, 1).x + 304) / 2} y={mid(cell(0, 0))[1]} s={0.9 + 0.1 * s(tList)} o={win(tList, tFly - 3)} z={5}>
					<div style={{width: 590, height: 240, boxSizing: 'border-box', borderRadius: 22, background: P.paper, border: `3px solid ${P.accent}`, padding: '22px 32px', display: 'flex', alignItems: 'center', gap: 34}}>
						<T size={66} color={P.accent} style={{opacity: prog(frame, tSp, 5), textAlign: 'left'}}>S&amp;P<br />500</T>
						<div>{['Apple', 'Nvidia', 'Microsoft', '+ hundreds more'].map((n, i) => <T key={n} size={i === 3 ? 28 : 36} weight={800} ls={0} color={i === 3 ? P.muted : P.ink} style={{textAlign: 'left', marginTop: i ? 10 : 0, opacity: prog(frame, tSp + i * 3, 5)}}>{i < 3 && <G>✓ </G>}{n}</T>)}</div>
					</div>
				</At>

				{/* target-date: funds inside a fund, sliding toward bonds */}
				<Chip at={[mid(td)[0], td.y + 46]} size={36} s={tdIn} o={cells * askDim}>VLXVX</Chip>
				<At x={mid(td)[0]} y={td.y + 103} s={0.8 + 0.2 * s(tTarget + 7)} o={prog(frame, tTarget + 7, 5) * cells * Math.min(1, askDim + 0.2)}><T size={29} weight={900} ls={-0.5}>{FACTS.targetYear.value} Target-Date</T></At>
				<div style={{position: 'absolute', left: td.x + 24, top: td.y + 134, width: td.w - 48, opacity: cells * askDim, fontFamily: FONT}}>
					<div style={{display: 'flex', gap: 10}}>
						{[0, 1, 2, 3].map((i) => <div key={i} style={{flex: 1, height: 50, borderRadius: 12, border: `4px solid ${i < 2 ? P.accent : BLUE}`, boxSizing: 'border-box', background: i < 2 ? 'rgba(23,213,130,.2)' : 'rgba(111,183,255,.2)', transform: `scale(${s(tInside + i * 3)})`}} />)}
					</div>
					<div style={{marginTop: 14, opacity: prog(frame, tShift - 3, 6)}}>
						<div style={{height: 20, borderRadius: 10, overflow: 'hidden', display: 'flex'}}><div style={{width: `${stock}%`, background: P.accent}} /><div style={{flex: 1, background: BLUE}} /></div>
						<div style={{marginTop: 4, display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 800}}><span style={{color: P.accent}}>stocks</span><span style={{color: BLUE}}>bonds →</span></div>
					</div>
				</div>

				{/* S&P 500 recipe: under VOO, then copied across */}
				{frame >= tLand && <Chip at={spFrom} size={30} s={s(tLand + 4)} o={cells * askDim}>S&amp;P 500</Chip>}
				{copy > 0 && <Chip at={arc(copy, spFrom, spTo, -130)} size={mix(30, 42, copy)} o={cells * askDim}>S&amp;P 500</Chip>}
				<At x={spTo[0]} y={spTo[1] + 78} o={prog(frame, tMutual + 8, 6) * cells * askDim}><T size={28} weight={700} color={P.body} ls={0}>same recipe</T></At>

				{/* VOO */}
				{frame < tGrid + 6 && (['index', 'etf'] as Key[]).map((k) => (
					<Chip key={k} solid at={arc(split, hover, landing(k), 70)} s={mix(vooPulse, 0.92, split) + 0.2 * win(tTwo, tTwo + 4, 4)} o={1 - prog(frame, tGrid, 6)}>VOO</Chip>
				))}
				{frame >= tFly && <Chip solid at={frame < tBack ? arc(fly, [CX, 1120], vooCell, 60) : arc(home, vooCell, hover, 20)} size={72 - 8 * home} s={mix(0.5, 1, Math.min(1, fly * 2)) + 0.16 * win(tLand, tLand + 5, 4)} o={fly * 5}>VOO</Chip>}
				{frame >= tWhich && <At x={CX + 155} y={hover[1]} s={qIn}><T size={96} color={P.accent}>?</T></At>}
				{frame < 6 && <At x={CX + 155} y={hover[1]} s={1 - frame / 6}><T size={96} color={P.accent}>?</T></At>}
				<Burst at={tTwo} x={landing('index')[0]} y={landing('index')[1]} r={170} />
				<Burst at={tTwo} x={landing('etf')[0]} y={landing('etf')[1]} r={170} />
				<Burst at={tLand} x={vooCell[0]} y={vooCell[1]} r={150} />

				<At x={CX} y={FOOTER_Y + 12}><T size={24} weight={600} color={P.muted} ls={0}>Not advice · Sources: SEC Investor.gov, Vanguard (11/2026)</T></At>
			</AbsoluteFill>

			<S at={0} n="impact" v={0.4} />
			<S at={tTwo - 11} n="whoosh" v={0.35} />
			<S at={tTwo} n="pop" v={0.5} />
			<S at={tGrid} n="whoosh-soft" v={0.4} />
			<S at={tList} n="paper" v={0.4} />
			<S at={tFly} n="whoosh-soft" v={0.35} />
			<S at={tLand} n="lock" v={0.4} />
			<S at={tMutual + 3} n="pop" v={0.4} />
			<S at={tTarget + 3} n="pop" v={0.4} />
			<S at={tShift} n="whoosh-soft" v={0.3} />
			<S at={tQ1} n="click" v={0.4} />
			<S at={tQ2} n="click" v={0.4} />
			<S at={tBack} n="whoosh" v={0.35} />
			{KEYS.map((k) => <S key={k} at={names[k]} n="tick" v={0.4} />)}
			<S at={tWhich} n="pop" v={0.35} />
		</AbsoluteFill>
	);
};
