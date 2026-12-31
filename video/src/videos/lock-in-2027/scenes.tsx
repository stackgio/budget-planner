import React from 'react';
import {CARD_Y, CHECK_X, DIAL, STRIKE_Y, yearP} from './anchor';
import {CAP, H, INK, LINE, MONO, MUTE, PANEL, SAFE, SANS, Scene, Svg, Txt, W, clamp, ease, fit, hit, inCubic, inOut, lerp, lin, lockup, outExpo, rnd, slam, snap, useT} from './kit';
import {ARROW, CUT, cue, word} from './timeline';

// ── 1 · HOOK (also plays the last second of the loop, at negative time) ──
const hookLines = (text: string) =>
	(text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((s) => {
		const rows: string[] = [];
		for (const w of s.trim().split(/\s+/)) {
			const last = rows[rows.length - 1];
			if (last && (last + w).length <= 7) rows[rows.length - 1] = `${last} ${w}`;
			else rows.push(w);
		}
		return rows;
	});
export const Hook: React.FC = () => {
	const {t, L, c} = useT();
	const u = t > L / 2 ? t - L : t;
	if (u >= CUT.noise || u < cue('L20', 'lock') - L - 0.1) return null;
	const groups = hookLines(c.hookText.toUpperCase());
	const lines = groups.flat();
	const first = groups.length > 1 ? lines.length - groups[groups.length - 1].length : 0;
	const lk = lockup(lines, DIAL.y - 62, 28, 700, 330);
	const tIn = cue('L20', 'lock') - L;
	const its = cue('L1', 'its');
	const lock = cue('L1', 'lock');
	// first sentence accelerates into its landing exactly on the loop point
	const fall = u < 0 ? clamp(1 + u / 0.22) ** 3 : 1;
	const recoil = u >= 0 ? -0.075 * Math.sin(u * 34) * Math.exp(-u * 11) : 0;
	const chroma = 15 * (u < 0 ? fall : Math.exp(-u * 10));
	const out = inCubic(lin(u, its - 0.06, 0.16));
	const hrs = cue('L1', 'hours');
	const big = lockup(['LOCK', 'IN.'], DIAL.y - 50, 34, 640, 400);
	return (
		<Scene from={t > L / 2 ? 0 : -1} to={t > L / 2 ? 1e9 : CUT.noise} exit={t > L / 2 ? 'cut' : 'left'} push={0}>
			{out < 1 && lk.rows.map((r, i) => {
				const a = i < first;
				const s = a ? lerp(2.5, 1, fall) + recoil : slam(u, tIn, 1.7).s + recoil * 0.6;
				const o = a ? fall : slam(u, tIn).o;
				const hot = i === 0 && u > 0 ? ease(u, hrs, 0.12) : 0;
				return (
					<Txt key={i} y={r.y} size={r.size} s={s} o={o * (1 - out)} dy={-out * 260} chroma={a ? chroma : Math.max(slam(u, tIn).chroma, chroma * 0.8)} color={!a ? c.accentColor : INK} mark={hot} markColor={c.accentColor}>
						{r.text}
					</Txt>
				);
			})}
			{u > its - 0.05 && (
				<>
					<Txt y={DIAL.y - 330} size={58} weight={800} ls={-0.01} mask={ease(u, its, 0.22)} color={INK}>{"IT'S TIME TO"}</Txt>
					{big.rows.map((r, i) => {
						const m = slam(u, i ? cue('L1', 'in') : lock, 1.6);
						return <Txt key={i} y={r.y + 20} size={r.size} s={m.s} o={m.o} chroma={m.chroma} mark={i === 0 ? ease(u, lock + 0.02, 0.2) : undefined} markColor={c.accentColor}>{r.text}</Txt>;
					})}
				</>
			)}
		</Scene>
	);
};

// ── 2 · NOISE ──────────────────────────────────────────────────
const Chatter: React.FC<{clip: string; dx: number; dy: number; o: number; rot: number; amp: number}> = ({clip, dx, dy, o, rot, amp}) => {
	const {t} = useT();
	return (
		<div style={{position: 'absolute', inset: 0, clipPath: clip, transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: o}}>
			<Svg>
				{[0, 1, 2, 3].map((row) => {
					const y = 930 + row * 130;
					const dir = row % 2 ? 1 : -1;
					return (
						<g key={row}>
							{Array.from({length: 50}, (_, i) => {
								const speech = Math.max(0, Math.sin(i * 0.33 + dir * t * 5 + row * 2.1)) ** 0.7;
								const h = 8 + 88 * amp * speech * (0.35 + 0.65 * Math.abs(Math.sin(t * (9 + rnd(i + row * 60) * 9) + i * 1.7)));
								return <rect key={i} x={i * 22 - 6} y={y - h / 2} width={10} height={h} rx={5} fill={row % 2 ? '#5B606E' : '#454A57'} />;
							})}
						</g>
					);
				})}
			</Svg>
		</div>
	);
};
export const Noise: React.FC = () => {
	const {t, c} = useT();
	const what = cue('L2', 'what');
	const let_ = cue('L3', 'let');
	const cut = cue('L4', 'opinions');
	const drop = inCubic(lin(t, cut + 0.1, 0.42));
	const slide = ease(t, cut, 0.3);
	const amp = 0.75 + 0.55 * snap(t, let_, 24, 0.5);
	const a = lockup(['STOP', 'WORRYING'], 620, 34, SAFE.w, 290);
	const b = lockup(['WHAT OTHER', 'PEOPLE THINK', 'ABOUT YOU'], 620, 40, SAFE.w);
	const d = lockup(['LET THEM', 'TALK.'], 620, 36, SAFE.w, 290);
	const f = lockup(['OPINIONS', "DON'T PAY YOUR", 'BILLS.'], 850, 52, SAFE.w);
	const g = (t0: number, t1: number) => t >= t0 && t < t1;
	const bills = slam(t, cue('L4', 'bills'), 2.1);
	return (
		<Scene from={CUT.noise} to={CUT.reality} enter="left">
			<Chatter amp={amp} clip="polygon(-20% -20%, 120% -20%, 120% 46%, -20% 67.5%)" dx={-slide * 46 - drop * 200} dy={-slide * 30 - drop * 260} rot={-drop * 5} o={1 - drop} />
			<Chatter amp={amp} clip="polygon(-20% 67.5%, 120% 46%, 120% 120%, -20% 120%)" dx={slide * 46 + drop * 160} dy={slide * 30 + drop * 620} rot={drop * 7} o={1 - drop} />
			{g(0, what) && a.rows.map((r, i) => { const m = slam(t, cue('L2', i ? 'worrying' : 'stop'), 1.5); return <Txt key={i} y={r.y} size={r.size} {...m} color={i ? c.accentColor : INK}>{r.text}</Txt>; })}
			{g(what, let_) && b.rows.map((r, i) => <Txt key={i} y={r.y} size={r.size} color="#A3A8B4" mask={ease(t, cue('L2', ['what', 'people', 'about'][i], i === 2 ? 1 : 0), 0.24)}>{r.text}</Txt>)}
			{g(let_, cut) && d.rows.map((r, i) => { const m = slam(t, cue('L3', i ? 'talk' : 'let'), 1.5); return <Txt key={i} y={r.y} size={r.size} {...m}>{r.text}</Txt>; })}
			{t >= cut && (
				<>
					<Txt y={f.rows[0].y} size={f.rows[0].size} mask={ease(t, cut, 0.22)} color="#6D7280">{f.rows[0].text}</Txt>
					<Txt y={f.rows[1].y} size={f.rows[1].size} mask={ease(t, cue('L4', 'dont'), 0.22)}>{f.rows[1].text}</Txt>
					<Txt y={f.rows[2].y} size={f.rows[2].size} {...bills} mark={ease(t, cue('L4', 'bills') + 0.05, 0.22)} markColor={c.accentColor}>{f.rows[2].text}</Txt>
				</>
			)}
			{/* razor */}
			{t > cut - 0.08 && t < cut + 0.4 && (
				<Svg>
					<line x1={lerp(-20, 1100, ease(t, cut + 0.08, 0.25))} y1={lerp(1257, 922, ease(t, cut + 0.08, 0.25))} x2={lerp(-20, 1100, ease(t, cut - 0.06, 0.16))} y2={lerp(1257, 922, ease(t, cut - 0.06, 0.16))} stroke="#FFF3D6" strokeWidth={6} />
				</Svg>
			)}
		</Scene>
	);
};

// ── 3 · REALITY ────────────────────────────────────────────────
export const Reality: React.FC = () => {
	const {t, c} = useT();
	const you = cue('L6', 'you');
	const a = lockup(['NOBODY', 'IS COMING', 'TO SAVE YOU.'], 860, 40);
	const b = lockup(['YOU GOTTA', 'SAVE', 'YOURSELF.'], 860, 36, SAFE.w, 300);
	const half = (top: boolean) => {
		const sd = top ? -1 : 1;
		const off = 34 * snap(t, CUT.reality + 0.12, 22, 0.55);
		const leave = inCubic(lin(t, you - 0.16, 0.16));
		const join = 1 - snap(t, you, 20, 0.86);
		return (
			<div key={String(top)} style={{position: 'absolute', inset: 0, clipPath: top ? `inset(0 -400px ${H - 860}px -400px)` : 'inset(859px -400px 0 -400px)'}}>
				{t < you ? (
					<div style={{position: 'absolute', inset: 0, transform: `translateX(${sd * (off + leave * 1000)}px)`}}>
						{a.rows.map((r, i) => {
							const t0 = i === 0 ? CUT.reality + 0.04 : cue('L5', i === 1 ? 'is' : 'to');
							const m = slam(t, t0, i ? 1.3 : 1.8);
							return <Txt key={i} y={r.y} size={r.size} {...m} color={i ? '#A3A8B4' : INK}>{r.text}</Txt>;
						})}
					</div>
				) : (
					<div style={{position: 'absolute', inset: 0, transform: `translateX(${sd * join * 1000}px)`}}>
						{b.rows.map((r, i) => {
							const t0 = [you, cue('L6', 'save'), cue('L6', 'yourself')][i];
							const m = i ? slam(t, t0, 1.45) : {s: 1, o: 1, chroma: 0};
							return <Txt key={i} y={r.y} size={r.size} {...m} mark={i === 2 ? ease(t, t0 + 0.04, 0.24) : undefined} markColor={c.accentColor}>{r.text}</Txt>;
						})}
					</div>
				)}
			</div>
		);
	};
	const lineO = t < you ? 1 : 1 - ease(t, you, 0.35);
	const lw = 540 * ease(t, CUT.reality, 0.2);
	return (
		<Scene from={CUT.reality} to={CUT.stack} exit="up">
			{half(true)}{half(false)}
			<Svg><line x1={540 - lw} x2={540 + lw} y1={860} y2={860} stroke={c.accentColor} strokeWidth={4} opacity={lineO} /></Svg>
		</Scene>
	);
};

// ── 4 · STACK ──────────────────────────────────────────────────
export const Check: React.FC<{x: number; y: number; s?: number; p: number; color: string; ink?: string}> = ({x, y, s = 1, p, color, ink = '#07080C'}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle r={43 * clamp(p * 1.3, 0, 1.1)} fill={color} />
		<path d="M-20,1L-6,16L21,-15" fill="none" stroke={ink} strokeWidth={10} strokeLinecap="square" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp((p - 0.3) / 0.6)} opacity={p > 0.3 ? 1 : 0} />
	</g>
);
export const Stack: React.FC = () => {
	const {t, c} = useT();
	const cards = [
		{t0: CUT.stack, done: word('L7', 'down'), lines: ['WRITE YOUR', 'GOALS DOWN'], size: 66, hot: 0},
		{t0: cue('L8', 'start'), done: word('L8', 'months'), lines: ['START THAT', 'PROJECT'], size: 66, hot: 0},
		{t0: cue('L9', 'do'), done: word('L9', 'do', 1), lines: ['DO SOMETHING', 'YOU NEVER THOUGHT', 'YOU COULD DO'], size: 43, hot: 1},
	];
	return (
		<Scene from={CUT.stack} to={CUT.friction} enter="up" exit="cut" push={0.02}>
			{/* empty slots waiting */}
			<Svg>{cards.map((k, i) => t < k.t0 + 0.2 && <g key={i} opacity={ease(t, CUT.stack + 0.08 * i, 0.3)}><rect x={SAFE.x0 + 1.5} y={CARD_Y[i] - 143.5} width={SAFE.w - 3} height={287} fill="none" stroke="#2C313D" strokeWidth={3} strokeDasharray="14 12" /><text x={220} y={CARD_Y[i] + 21} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={62} fill="#2C313D">{`0${i + 1}`}</text></g>)}</Svg>
			{cards.map((k, i) => {
				if (t < k.t0) return null;
				const p = i === 0 ? 1 : snap(t, k.t0, 22, 0.66);
				const active = t < (cards[i + 1]?.t0 ?? 1e9);
				const dn = snap(t, k.done - 0.03, 26, 0.55);
				const h = 290;
				const step = k.size * CAP + 22;
				const cy0 = CARD_Y[i] - (i === 1 ? 34 : i === 0 ? 34 : 0);
				return (
					<div key={i} style={{position: 'absolute', inset: 0, opacity: lin(t, k.t0, 0.05), transform: `translateY(${(1 - p) * 420}px) scale(${lerp(1.12, 1, clamp(p, 0, 1.2))})`, transformOrigin: `540px ${CARD_Y[i]}px`}}>
						<div style={{position: 'absolute', left: SAFE.x0, top: CARD_Y[i] - h / 2, width: SAFE.w, height: h, boxSizing: 'border-box', background: PANEL, border: `3px solid ${active ? c.accentColor : LINE}`}}>
							<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 116, borderRight: `3px solid ${active ? c.accentColor : LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 62, color: active ? c.accentColor : INK}}>{`0${i + 1}`}</div>
						</div>
						{k.lines.map((l, j) => {
							const y = cy0 + (j - (k.lines.length - 1) / 2) * step;
							const [head, ...rest] = l.split(' ');
							const isHot = i < 2 && j === k.hot;
							return isHot ? (
								<React.Fragment key={j}>
									<Txt x={310} align="l" y={y} size={k.size} mark={ease(t, k.t0 + 0.12, 0.25)} markColor={c.accentColor}>{head}</Txt>
									<Txt x={310 + fitW(head, k.size) + k.size * 0.36} align="l" y={y} size={k.size}>{rest.join(' ')}</Txt>
								</React.Fragment>
							) : <Txt key={j} x={310} align="l" y={y} size={k.size} mask={ease(t, i === 2 ? cue('L9', ['do', 'you', 'you'][j], j === 2 ? 1 : 0) : k.t0 + 0.1, 0.24)} color={i === 2 && j === 1 ? c.accentColor : INK}>{l}</Txt>;
						})}
						<Svg>
							{i === 0 && [0, 1].map((n) => { const q = ease(t, cue('L7', 'your') + n * 0.24, 0.32, inOut); const y = CARD_Y[0] + 66 + n * 30; return <line key={n} x1={312} x2={312 + (n ? 300 : 430) * q} y1={y} y2={y} stroke={n ? '#4B5060' : INK} strokeWidth={6} />; })}
							{i === 1 && Array.from({length: 12}, (_, n) => { const q = ease(t, cue('L8', 'been') + n * 0.07, 0.12); return <g key={n}><rect x={312 + n * 37} y={CARD_Y[1] + 60} width={28} height={36} fill={q > 0.5 ? '#3A3F4D' : 'none'} stroke="#4B5060" strokeWidth={2.5} />{q > 0 && <line x1={312 + n * 37} y1={CARD_Y[1] + 96} x2={312 + n * 37 + 28 * q} y2={CARD_Y[1] + 96 - 36 * q} stroke={c.accentColor} strokeWidth={4} />}</g>; })}
							{dn > 0 && <Check x={CHECK_X} y={CARD_Y[i]} p={dn} color={c.accentColor2} />}
							{dn === 0 && <circle cx={CHECK_X} cy={CARD_Y[i]} r={43} fill="none" stroke="#3A3F4D" strokeWidth={3} />}
						</Svg>
					</div>
				);
			})}
		</Scene>
	);
};
const fitW = (s: string, size: number) => (size * SAFE.w) / fit(s, SAFE.w, 1e9);

// ── 5 · FRICTION ───────────────────────────────────────────────
const TW = SAFE.w;
const TH = 940;
const QuadIcon: React.FC<{i: number; t: number; t0: number; ink: string; hot: string}> = ({i, t, t0, ink, hot}) => {
	const p = ease(t, t0 + 0.06, 0.4, inOut);
	const st = {fill: 'none', stroke: ink, strokeWidth: 14, strokeLinecap: 'square' as const, pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p};
	const wob = Math.sin((t - t0) * 40) * 9 * Math.exp(-(t - t0) * 3);
	return (
		<g transform="translate(378 260)">
			{i === 0 && <g transform={`rotate(${14 + wob})`}><rect x={-62} y={-62} width={124} height={124} fill="none" stroke={ink} strokeWidth={14} /><line x1={-110} x2={110} y1={96} y2={96} stroke={hot} strokeWidth={12} transform="rotate(-14)" /></g>}
			{i === 1 && <><path d="M-105,70H-25V-10" {...st} /><path d="M-25,-10L78,-78" {...st} stroke={hot} /><path d="M22,-88H86V-24" {...st} stroke={hot} /></>}
			{i === 2 && <><path d="M-70,-70L70,70" {...st} stroke={hot} /><path d="M70,-70L-70,70" {...st} stroke={hot} strokeDashoffset={1 - clamp(p * 2 - 1)} /></>}
			{i === 3 && <><path d="M-92,40L-40,-14L4,26L86,-66" {...st} /><path d="M32,-72H92V-12" {...st} strokeDashoffset={1 - clamp(p * 2 - 1)} /></>}
		</g>
	);
};
export const Friction: React.FC = () => {
	const {t, c} = useT();
	const lockT = word('L13', 'them') - 0.04;
	const T0 = [CUT.friction, cue('L11', 'take'), cue('L12', 'make'), cue('L13', 'learn')];
	const T1 = [T0[1], T0[2], T0[3], lockT];
	const pos = [[346, 659], [734, 659], [346, 1141], [734, 1141]];
	const text = [['GET', 'UNCOMFORTABLE.'], ['TAKE', 'RISKS.'], ['MAKE', 'MISTAKES.'], ['LEARN', 'FROM THEM.']];
	const small = 368 / TW;
	return (
		<Scene from={CUT.friction} to={CUT.integrity} exit="right" push={0}>
			{[0, 1, 2, 3].map((i) => {
				if (t < T0[i]) return null;
				const land = lerp(1.35, 1, snap(t, T0[i], 28, 0.58));
				const q = snap(t, T1[i], 22, 0.72);
				const last = i === 3;
				const bg = last ? c.accentColor2 : PANEL;
				const ink = last ? '#07080C' : INK;
				const lk = lockup(text[i], 700, 30, 640, 250);
				const jolt = i === 0 ? -5 * Math.exp(-(t - T0[0]) * 2.2) * Math.cos((t - T0[0]) * 16) : 0;
				return (
					<div key={i} style={{position: 'absolute', left: lerp(540, pos[i][0], q) - TW / 2, top: lerp(900, pos[i][1], q) - TH / 2, width: TW, height: TH, boxSizing: 'border-box', background: bg, border: last ? 'none' : `5px solid ${t < T1[i] ? c.accentColor : '#343946'}`, transform: `scale(${land * lerp(1, small, q)}) rotate(${jolt * (1 - clamp(q))}deg)`, opacity: lin(t, T0[i], 0.04), zIndex: t < T1[i] + 0.25 ? 5 + i : 1}}>
						<div style={{position: 'absolute', left: 36, top: 30, fontFamily: MONO, fontWeight: 800, fontSize: 56, color: last ? ink : MUTE}}>{i + 1}/4</div>
						<svg width={TW} height={TH} style={{position: 'absolute', left: last ? 0 : -5, top: last ? 0 : -5}}><QuadIcon i={i} t={t} t0={T0[i]} ink={ink} hot={last ? ink : c.accentColor} /></svg>
						{lk.rows.map((r, j) => <Txt key={j} x={TW / 2 - (last ? 0 : 5)} y={r.y} size={r.size} color={ink} {...slam(t, T0[i] + (j ? 0.14 : 0), 1.3)}>{r.text}</Txt>)}
					</div>
				);
			})}
		</Scene>
	);
};

// ── 6 · INTEGRITY ──────────────────────────────────────────────
export const Integrity: React.FC = () => {
	const {t, c} = useT();
	const ex = cue('L14', 'excuses');
	const st = cue('L14', 'start');
	const pr = cue('L14', 'promises');
	const a = lockup(['STOP', 'MAKING', 'EXCUSES'], 0, 40, SAFE.w, 200);
	const lift = STRIKE_Y - a.rows[2].y;
	a.rows.forEach((r) => (r.y += lift));
	const strikeY = STRIKE_Y;
	const strike = ease(t, ex + 0.12, 0.2, outExpo);
	const gone = inCubic(lin(t, st - 0.24, 0.22));
	const shut = snap(t, pr + 0.1, 34, 0.5);
	const b = lockup(['START KEEPING', 'THE PROMISES'], 1040, 36);
	const lockIn = snap(t, st, 22, 0.66);
	const ly = 660;
	const full = (top: boolean) => (
		<div key={String(top)} style={{position: 'absolute', inset: 0, clipPath: top ? `inset(0 0 ${H - strikeY}px 0)` : `inset(${strikeY}px 0 0 0)`, transform: `translate(${(top ? -1 : 1) * gone * 90}px, ${top ? -gone * 90 : gone * 900}px) rotate(${(top ? -1 : 1) * gone * 8}deg)`, opacity: 1 - gone}}>
			{a.rows.map((r, i) => { const m = slam(t, [CUT.integrity + 0.05, cue('L14', 'making'), ex][i], 1.4); return <Txt key={i} y={r.y} size={r.size} {...m} color={i === 2 && strike > 0.5 ? '#6D7280' : INK}>{r.text}</Txt>; })}
		</div>
	);
	return (
		<Scene from={CUT.integrity} to={CUT.year} enter="right" exit="cut">
			{t < st && <>{full(true)}{full(false)}
				<Svg style={{opacity: 1 - gone}}><rect x={130} y={strikeY - 9} width={820 * strike} height={18} fill={c.accentColor} /></Svg></>}
			{t >= st && (
				<>
					<Svg>
						<g transform={`translate(540 ${ly}) scale(${lockIn * (1 + 0.1 * hit(t, pr + 0.16, 10))})`}>
							<path d="M-52,-14V-58A52,52 0 0 1 52,-58V-14" fill="none" stroke={shut > 0.5 ? c.accentColor2 : INK} strokeWidth={24} transform={`translate(0 ${lerp(-44, 0, clamp(shut, 0, 1.15))})`} />
							<rect x={-94} y={-20} width={188} height={146} fill={shut > 0.5 ? c.accentColor2 : INK} />
							<path d="M0,34a16,16 0 0 1 10,28l5,34h-30l5,-34a16,16 0 0 1 10,-28Z" fill="#07080C" />
						</g>
						{t > pr + 0.12 && <circle cx={540} cy={ly} r={220 + 330 * ease(t, pr + 0.12, 0.6)} fill="none" stroke={c.accentColor2} strokeWidth={5} opacity={0.8 * hit(t, pr + 0.12, 6)} />}
					</Svg>
					<Txt y={b.rows[0].y} size={b.rows[0].size} mask={ease(t, st, 0.24)}>{b.rows[0].text}</Txt>
					<Txt y={b.rows[1].y} size={b.rows[1].size} {...slam(t, cue('L14', 'the'), 1.3)} mark={ease(t, pr, 0.26)} markColor={c.accentColor2}>{b.rows[1].text}</Txt>
					<Txt y={1218} size={fit('YOU MADE TO YOURSELF', SAFE.w)} mask={ease(t, cue('L14', 'you'), 0.26)}>YOU MADE TO YOURSELF</Txt>
				</>
			)}
		</Scene>
	);
};

// ── 7 · ONE YEAR ───────────────────────────────────────────────
const cellPath = (n: number) => {
	let d = '';
	const px = SAFE.w / 73;
	for (let i = 0; i < n; i++) d += `M${(SAFE.x0 + Math.floor(i / 5) * px).toFixed(1)},${1208 + (i % 5) * 15}h7.4v11.4h-7.4Z`;
	return d;
};
export const Year: React.FC = () => {
	const {t, c} = useT();
	const two = cue('L15', 'one', 1);
	const got = word('L15', 'got');
	const fly = cue('L15', 'just');
	const how = cue('L15', 'how');
	const p = yearP(t);
	const n = Math.round(p * 365);
	const full = n >= 365;
	const z = inCubic(lin(t, fly, 0.26));
	const col = full ? c.accentColor2 : c.accentColor;
	const intro = lockup(['ONE', 'YEAR.'], 830, 30, 390, 210);
	const far = lockup(['HOW FAR', 'YOU CAN', 'GO.'], 860, 44, SAFE.w, 330);
	return (
		<Scene from={CUT.year} to={CUT.identity} push={0.02}>
			{z < 1 && (
				<div style={{position: 'absolute', inset: 0, transform: `scale(${1 + z * 4})`, transformOrigin: '540px 830px', opacity: 1 - z}}>
					<Txt y={448} size={72} mask={ease(t, cue('L15', 'give'), 0.26)}>GIVE YOURSELF</Txt>
					{t < two ? intro.rows.map((r, i) => <Txt key={i} y={r.y} size={r.size} {...slam(t, cue('L15', i ? 'year' : 'one'), 1.7)} color={i ? c.accentColor : INK}>{r.text}</Txt>) : (
						<>
							<Txt y={722} size={40} mono weight={700} ls={0.2} color={MUTE}>DAY</Txt>
							<Txt y={836} size={200} mono weight={800} ls={-0.05} color={full ? c.accentColor2 : INK} s={1 + 0.16 * hit(t, got, 9) + 0.05 * hit(t, two, 10)} chroma={14 * hit(t, got, 12)}>{String(Math.max(1, n)).padStart(3, '0')}</Txt>
							<Txt y={950} size={40} mono weight={700} ls={0.06} color={MUTE}>OF 365</Txt>
						</>
					)}
					<Svg>
						<path d={cellPath(Math.round(365 * ease(t, cue('L15', 'yourself'), 0.7, inOut)))} fill="#242935" />
						<path d={cellPath(n)} fill={col} />
					</Svg>
					{t > two && (
						<>
							<Txt x={SAFE.x0} align="l" y={1330} size={40} weight={800} ls={-0.01} color={full ? c.accentColor2 : INK}>{full ? "EVERYTHING YOU'VE GOT" : 'GIVING IT EVERYTHING'}</Txt>
							<Txt x={SAFE.x1} align="r" y={1330} size={52} mono weight={800} color={col}>{Math.round(p * 100)}%</Txt>
						</>
					)}
				</div>
			)}
			{t >= fly && (
				<>
					<Svg>
						{Array.from({length: 26}, (_, i) => {
							const a = (i / 26) * Math.PI * 2 + rnd(i) * 0.2;
							const q = (rnd(i + 40) + (t - fly) * 2.6) % 1;
							const r0 = 380 + q * q * 900;
							return <line key={i} x1={540 + Math.cos(a) * r0} y1={860 + Math.sin(a) * r0} x2={540 + Math.cos(a) * (r0 + 60 + q * 260)} y2={860 + Math.sin(a) * (r0 + 60 + q * 260)} stroke={i % 4 ? '#5B606E' : c.accentColor} strokeWidth={3} opacity={q * ease(t, fly, 0.2)} />;
						})}
					</Svg>
					{t < how && <Txt y={860} size={fit('JUST TO SEE', 560)} s={lerp(0.3, 1, snap(t, fly + 0.04, 20, 0.75))} o={lin(t, fly + 0.04, 0.08)}>JUST TO SEE</Txt>}
					{far.rows.map((r, i) => <Txt key={i} y={r.y} size={r.size} s={lerp(0.35, 1, snap(t, cue('L15', ['how', 'you', 'go'][i]), 24, 0.6))} o={lin(t, cue('L15', ['how', 'you', 'go'][i]), 0.05)} mark={i === 2 ? ease(t, cue('L15', 'go') + 0.03, 0.2) : undefined} markColor={c.accentColor}>{r.text}</Txt>)}
				</>
			)}
		</Scene>
	);
};

// ── 8 · IDENTITY ───────────────────────────────────────────────
export const Identity: React.FC = () => {
	const {t, c} = useT();
	const pr = cue('L16', 'proud');
	const sub = {weight: 600, ls: -0.03, color: '#C9CBD2'};
	return (
		<Scene from={CUT.identity} to={CUT.comment} exit="down" push={0.035}>
			<Txt y={640} size={58} {...sub} mask={ease(t, cue('L16', 'a'), 0.4)}>And a year from now,</Txt>
			<Txt y={722} size={58} {...sub} mask={ease(t, cue('L16', 'make'), 0.35)}>{"make sure you're"}</Txt>
			<Txt y={868} size={fit('PROUD', 640)} mask={ease(t, pr, 0.35)}>PROUD</Txt>
			<Svg><rect x={220} y={966} width={640 * ease(t, pr + 0.1, 0.5, inOut)} height={8} fill={c.accentColor} /></Svg>
			<Txt y={1034} size={58} {...sub} mask={ease(t, cue('L16', 'of'), 0.35)}>of the person</Txt>
			<Txt y={1116} size={58} {...sub} color={INK} weight={800} mask={ease(t, cue('L16', 'youve'), 0.35)}>{"you've become."}</Txt>
		</Scene>
	);
};

// ── 9 · COMMENT + SAVE ─────────────────────────────────────────
export const Comment: React.FC = () => {
	const {t, c} = useT();
	const goal = cue('L17', 'goal');
	const com = cue('L17', 'comments');
	const back = cue('L18', 'a');
	const come = cue('L18', 'come');
	const did = cue('L18', 'did');
	const a = lockup(['DROP', 'ONE GOAL'], 600, 34, SAFE.w, 230);
	const inThe = cue('L17', 'in', 1);
	const a2 = lockup(['IN THE', 'COMMENTS'], 600, 34, SAFE.w, 230);
	const typed = '2027 GOAL:'.slice(0, Math.floor(clamp((t - goal) / 0.42) * 10));
	const card = snap(t, CUT.comment + 0.03, 20, 0.7);
	const caret = Math.floor((t - goal) * 2.6) % 2 === 0;
	const yr = snap(t, back + 0.22, 16, 0.75);
	const dn = snap(t, did, 26, 0.55);
	const save = snap(t, come, 24, 0.55);
	const pulse = 1 + 0.07 * (hit(t, come + 0.16, 7) + hit(t, come + 0.6, 7) + hit(t, did, 7));
	const cw = 1 + 0.03 * hit(t, com, 8);
	return (
		<Scene from={CUT.comment} to={CUT.share} enter="up" exit="left" push={0.015}>
			{t >= inThe && t < back && a2.rows.map((r, i) => <Txt key={`c${i}`} y={r.y} size={r.size} {...slam(t, i ? com : inThe, 1.35)} color={i ? c.accentColor : INK}>{r.text}</Txt>)}
			{t < back ? t < inThe && a.rows.map((r, i) => <Txt key={i} y={r.y} size={r.size} {...slam(t, cue('L17', i ? 'one' : 'drop'), 1.4)} color={i ? c.accentColor : INK}>{r.text}</Txt>) : (
				<>
					<Txt y={500} size={fit('A YEAR FROM NOW', SAFE.w)} mask={ease(t, back, 0.24)}>A YEAR FROM NOW</Txt>
					<Txt x={SAFE.x0} align="l" y={660} size={124} mono weight={800} ls={-0.05} o={lin(t, back + 0.05, 0.08)}>DEC 31</Txt>
					<div style={{position: 'absolute', left: 645, top: 602, width: 290, height: 116, overflow: 'hidden', opacity: lin(t, back + 0.05, 0.08)}}>
						{['2026', '2027'].map((y, i) => <div key={y} style={{position: 'absolute', right: 17, top: 0, height: 116, lineHeight: '116px', fontFamily: MONO, fontWeight: 800, fontSize: 104, letterSpacing: '-.05em', color: i ? c.accentColor : MUTE, transform: `translateY(${(i - yr) * 125}px)`}}>{y}</div>)}
					</div>
				</>
			)}
			{/* pinned comment */}
			<div style={{position: 'absolute', left: SAFE.x0, top: 836, width: SAFE.w, height: 274, boxSizing: 'border-box', background: PANEL, border: `3px solid ${dn > 0.3 ? c.accentColor2 : '#3A3F4D'}`, transform: `translateY(${(1 - card) * 500}px) scale(${cw})`}}>
				<div style={{position: 'absolute', left: 122, top: 46, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK}}>You</div>
				<div style={{position: 'absolute', right: 30, top: 46, display: 'flex', gap: 10, alignItems: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 27, color: MUTE}}>
					<svg width={26} height={26} viewBox="0 0 24 24"><path d="M9 3h6l-1 6 4 4v2h-5v6l-1 1-1-1v-6H6v-2l4-4Z" fill={c.accentColor} /></svg>Pinned
				</div>
				<div style={{position: 'absolute', left: 36, top: 148, fontFamily: MONO, fontWeight: 800, fontSize: 60, letterSpacing: '-.04em', lineHeight: 1, color: INK, whiteSpace: 'pre'}}>{typed}</div>
				<div style={{position: 'absolute', left: 402, top: 206, width: 296 * ease(t, goal + 0.42, 0.35), height: 6, background: dn > 0.3 ? c.accentColor2 : c.accentColor}} />
				{t > goal + 0.42 && caret && dn < 0.1 && <div style={{position: 'absolute', left: 404, top: 142, width: 6, height: 56, background: INK}} />}
				{dn > 0 && <Txt x={545} y={172} size={66} {...slam(t, did, 2.2)} color={c.accentColor2}>DID IT.</Txt>}
			</div>
			{/* action chip: comments, then save */}
			<Svg>
				{t < come ? (
					<g transform={`translate(540 1236) scale(${snap(t, com, 24, 0.55) * (1 + 0.08 * hit(t, com + 0.3, 6))})`}>
						<path d="M-58,-50H58V34H-8L-34,62V34H-58Z" fill={c.accentColor} />
						{[-26, 0, 26].map((x, i) => <circle key={i} cx={x} cy={-8 - 7 * Math.max(0, Math.sin((t - com) * 11 - i * 0.9))} r={8} fill="#07080C" />)}
					</g>
				) : (
					<g transform={`translate(540 1236) scale(${save * pulse})`}>
						<circle r={84 + 90 * ease(t, come + 0.16, 0.6)} fill="none" stroke={c.accentColor} strokeWidth={4} opacity={0.7 * hit(t, come + 0.16, 5)} />
						<rect x={-190} y={-60} width={380} height={120} fill={c.accentColor} />
						<path d="M-160,-32H-114V34L-137,14L-160,34Z" fill="#07080C" />
					</g>
				)}
			</Svg>
			{t >= come && <Txt x={572} y={1236} size={48} color="#07080C" s={save * pulse}>SAVE THIS</Txt>}
		</Scene>
	);
};

// ── 10 · SHARE ─────────────────────────────────────────────────
export const Share: React.FC = () => {
	const {t, c} = useT();
	const win = cue('L19', 'win');
	const one = cue('L19', 'that');
	const link = snap(t, win, 24, 0.72);
	const a = lockup(['SEND THIS'], 500, 0);
	const them = snap(t, cue('L19', 'person'), 22, 0.6);
	const b = lockup(['WIN WITH YOU'], 1240, 0);
	const end = ARROW.go + 0.62;
	const plane = snap(t, cue('L19', 'send'), 18, 0.7);
	const nx = lerp(740, 635, link);
	return (
		<Scene from={CUT.share} to={end} enter="left" exit="right" push={0.02}>
			<Txt y={a.rows[0].y} size={a.rows[0].size} {...slam(t, cue('L19', 'send'), 1.5)}>SEND THIS</Txt>
			<Txt y={614} size={fit('TO THAT ONE PERSON', SAFE.w)} mask={ease(t, one, 0.26)} color={c.accentColor}>TO THAT ONE PERSON</Txt>
			<Svg>
				<circle cx={nx} cy={900} r={165 * them} fill="none" stroke={INK} strokeWidth={3} />
				{link > 0 && (
					<>
						<clipPath id="lens"><circle cx={lerp(340, 445, link)} cy={900} r={165} /></clipPath>
						<circle cx={nx} cy={900} r={165} fill={c.accentColor2} clipPath="url(#lens)" opacity={clamp(link)} />
					</>
				)}
				{t < cue('L19', 'person') && (
					<g transform={`translate(${lerp(-200, 740, ease(t, cue('L19', 'this'), 0.75, inOut))} 900) rotate(-14) scale(${plane})`}>
						<path d="M92,0L-58,-66L-26,0L-58,66Z" fill={INK} /><path d="M92,0L-26,0" stroke="#07080C" strokeWidth={6} />
					</g>
				)}
			</Svg>
			<Txt x={lerp(340, 370, link)} y={900} size={46} o={lin(t, CUT.share + 0.1, 0.1)}>YOU</Txt>
			<Txt x={lerp(740, 710, link)} y={900} size={46} o={them}>THEM</Txt>
			<Txt y={b.rows[0].y} size={b.rows[0].size} {...slam(t, win, 1.6)}>WIN WITH YOU</Txt>
			<Txt y={1356} size={104} mono weight={800} ls={-0.04} mask={ease(t, cue('L19', 'in'), 0.24)} color={c.accentColor}>IN 2027</Txt>
		</Scene>
	);
};
export {W};
