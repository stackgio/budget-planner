import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useCues} from '../../story/lib/cues';
import {E, kf, wobble} from '../../story/lib/motion';
import type {Narration} from '../../story/lib/narration';
import {cinematic, type Palette} from '../../story/theme';
import {Burst as BaseBurst, FONT} from '../credit-over-debit/kit';

export {At, FONT, S, Stamp, T, useT} from '../credit-over-debit/kit';

export const P: Palette = {...cinematic, bg: '#0B0D0F', bg2: '#101417', paper: '#15191C', ink: '#FFFFFF', body: '#C9CED4', muted: '#8E959E', line: '#2A3035', accent: '#00C805', accentDeep: '#067A0B', accentSoft: 'rgba(0,200,5,0.15)', danger: '#FF4B2B', dangerSoft: 'rgba(255,75,43,0.15)'};
export const Burst: typeof BaseBurst = (p) => <BaseBurst color={P.accent} {...p} />;
export const GLOW = '0 0 44px rgba(0,200,5,.55)';
/** Creator's safe zone: top 12%, bottom 18%, right 12% clear → x 130–950 when centred, y 230–1574. */
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Matte black with drifting emerald motes and faint snow; frame-continuous across scenes. */
export const Snow: React.FC<{glowY?: number; strength?: number; greenSnow?: boolean}> = ({glowY = 850, strength = 1, greenSnow}) => {
	const {sceneStartFrame} = useCues();
	const f = useCurrentFrame() + sceneStartFrame;
	return (
		<AbsoluteFill style={{background: P.bg}}>
			<AbsoluteFill style={{background: `radial-gradient(720px 720px at ${540 + wobble(f, 2, 0.6, 110)}px ${glowY}px, ${P.accent}, transparent 70%)`, opacity: 0.12 * strength}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="mote"><stop offset="0" stopColor="#5CFF60" /><stop offset=".3" stopColor={P.accent} stopOpacity={0.6} /><stop offset="1" stopColor={P.accent} stopOpacity={0} /></radialGradient>
					<g id="flake" fill="none" strokeWidth={2.4} strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0,0V-20M0,-11L-6,-17M0,-11L6,-17" />)}</g>
				</defs>
				{Array.from({length: 22}).map((_, i) => {
					const y = 1980 - ((rnd(i, 1) * 2040 + f * (0.7 + rnd(i, 2))) % 2040);
					return <circle key={i} cx={rnd(i, 3) * 1080 + wobble(f, i, 0.8, 26)} cy={y} r={9 + rnd(i, 4) * 15} fill="url(#mote)" opacity={0.3 + 0.25 * Math.sin(f / 18 + i)} />;
				})}
				{Array.from({length: 26}).map((_, i) => {
					const y = ((rnd(i, 5) * 2040 + f * (1.4 + rnd(i, 6) * 1.6)) % 2040) - 60;
					return <use key={i} href="#flake" transform={`translate(${rnd(i, 7) * 1080 + wobble(f, i + 40, 0.7, 34)},${y}) rotate(${f * (rnd(i, 8) - 0.5) * 1.6}) scale(${0.6 + rnd(i, 9) * 1.1})`} stroke={greenSnow ? P.accent : '#fff'} opacity={(greenSnow ? 0.26 : 0.1) + rnd(i, 10) * 0.05} />;
				})}
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(120% 75% at 50% 46%, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
		</AbsoluteFill>
	);
};

/** Emerald gift box. split 0→1 tears it in half; lid 0→1 lifts the lid. */
export const Gift: React.FC<{w?: number; split?: number; lid?: number}> = ({w = 460, split = 0, lid = 0}) => {
	const lidG = (
		<g transform={`translate(${-lid * 205},${-Math.sin(Math.min(1, Math.max(0, lid)) * 2.2) * 130 - Math.min(0, lid) * 120}) rotate(${-lid * 34} 200 120)`}>
			<path d="M200,84C150,10 70,14 84,58C94,88 160,88 200,84Z" fill="none" stroke="#fff" strokeWidth={20} strokeLinejoin="round" />
			<path d="M200,84C250,10 330,14 316,58C306,88 240,88 200,84Z" fill="none" stroke="#fff" strokeWidth={20} strokeLinejoin="round" />
			<rect x={18} y={88} width={364} height={78} rx={16} fill="#12D918" />
			<rect x={172} y={88} width={56} height={78} fill="#fff" />
			<rect x={176} y={68} width={48} height={34} rx={12} fill="#E9F7EA" />
		</g>
	);
	const box = (
		<>
			<rect x={40} y={158} width={320} height={232} rx={18} fill="#049A08" />
			<rect x={40} y={158} width={320} height={30} fill="#036E06" />
			<rect x={172} y={158} width={56} height={232} fill="#E9F7EA" />
			{lidG}
		</>
	);
	return (
		<svg width={w} height={w * 1.02} viewBox="0 0 400 408" style={{overflow: 'visible', filter: 'drop-shadow(0 0 46px rgba(0,200,5,.45))'}}>
			{split <= 0 ? box : [-1, 1].map((d) => (
				<g key={d} transform={`translate(${d * split * 420},${split * split * 260}) rotate(${d * split * 55} 200 270)`} opacity={1 - split ** 3}>
					<clipPath id={`h${d}`}><path d={d < 0 ? 'M-200,-300H200L186,60L212,150L188,240L210,320L200,500H-200Z' : 'M600,-300H200L186,60L212,150L188,240L210,320L200,500H600Z'} /></clipPath>
					<g clipPath={`url(#h${d})`}>{box}</g>
				</g>
			))}
		</svg>
	);
};

type R = {x: number; y: number; w: number; h: number};
/** Real dividend screen (status bar and nav cropped) in a phone-style frame; `boxes` are in image pixels. */
export const DividendPhone: React.FC<{w?: number; k?: number; fx?: number; fy?: number; boxes: {r: R; o: number; pulse: number}[]; glow?: number}> = ({w = 590, k = 1, fx = 0, fy = 0, boxes, glow = 1}) => {
	const s = w / 1206;
	const h = 1900 * s;
	const dim = Math.max(0, ...boxes.map((b) => b.o));
	return (
		<div style={{padding: 16, borderRadius: 74, background: '#060708', border: `3px solid ${P.accent}`, boxShadow: `0 40px 90px rgba(0,0,0,.6), 0 0 ${60 * glow}px rgba(0,200,5,.38)`}}>
			<div style={{position: 'relative', width: w, height: h + 30, borderRadius: 56, overflow: 'hidden', background: '#000'}}>
				<div style={{position: 'absolute', left: 0, top: 24, width: w, height: h, transformOrigin: `${fx * 100}% ${fy * 100}%`, transform: `scale(${k})`}}>
					<Img src={staticFile('motion/ryld-christmas-dividend/assets/dividend-card.png')} style={{width: w, height: h, display: 'block'}} />
					{boxes.map((b, i) => b.o > 0.01 && (
						<div key={i} style={{position: 'absolute', left: b.r.x * s, top: b.r.y * s, width: b.r.w * s, height: b.r.h * s, borderRadius: 12, border: `${5 / k}px solid ${P.accent}`, opacity: b.o, transform: `scale(${b.pulse})`, boxShadow: `0 0 26px rgba(0,200,5,.7), 0 0 0 2000px rgba(0,0,0,${b.o >= dim ? 0.36 * b.o : 0})`}} />
					))}
				</div>
			</div>
		</div>
	);
};

/** Minimal flat chicken sandwich. */
export const Sandwich: React.FC<{w?: number}> = ({w = 440}) => (
	<svg width={w} height={w * 0.72} viewBox="0 0 440 316" style={{overflow: 'visible', filter: 'drop-shadow(0 24px 34px rgba(0,0,0,.6))'}}>
		<path d="M40,150C40,54 130,14 220,14S400,54 400,150Q400,162 388,162H52Q40,162 40,150Z" fill="#E9A44C" />
		<path d="M74,112C92,62 150,40 210,38" fill="none" stroke="#F8CB85" strokeWidth={14} strokeLinecap="round" />
		{[[160, 84], [220, 66], [282, 84], [330, 116], [250, 112], [120, 122], [190, 124]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={9} ry={5.5} fill="#FFF0D0" transform={`rotate(${i * 37} ${x} ${y})`} />)}
		<path d="M26,168Q50,150 74,168T122,168T170,168T218,168T266,168T314,168T362,168T414,168V184Q396,204 376,186T330,188T282,188T236,188T190,188T142,188T94,188T48,188Q26,196 26,180Z" fill="#6FCB55" />
		{[110, 210, 312].map((x) => <rect key={x} x={x - 38} y={184} width={76} height={15} rx={7} fill="#8FA83A" />)}
		<path d="M10,218Q4,196 30,198Q40,184 62,194Q82,184 104,195Q128,185 150,196Q176,186 200,196Q226,186 250,195Q278,185 300,196Q326,186 348,195Q374,185 392,197Q424,194 430,214Q440,232 422,242Q418,258 394,250Q378,264 354,252Q334,264 312,252Q288,264 266,252Q240,265 218,252Q194,264 172,252Q148,265 124,252Q100,263 82,251Q56,262 42,248Q14,246 10,218Z" fill="#E08A1E" />
		{[[46, 214], [92, 230], [138, 212], [186, 232], [232, 213], [280, 231], [328, 213], [376, 230], [404, 214]].map(([x, y], i) => <path key={i} d={`M${x - 13},${y + 4}Q${x},${y - 9} ${x + 13},${y + 3}`} fill="none" stroke={i % 2 ? '#B9640F' : '#FFC565'} strokeWidth={7} strokeLinecap="round" />)}
		<path d="M44,248H396V262Q396,304 352,304H88Q44,304 44,262Z" fill="#D98F38" />
	</svg>
);

export const SantaHat: React.FC<{w?: number}> = ({w = 260}) => (
	<svg width={w} height={w * 0.86} viewBox="0 0 260 224" style={{overflow: 'visible', filter: 'drop-shadow(0 18px 28px rgba(0,0,0,.6))'}}>
		<path d="M38,164C52,70 104,14 172,20C214,24 232,62 232,104C212,80 194,78 184,84C206,112 212,138 214,164Z" fill="#E2352B" />
		<circle cx={232} cy={114} r={24} fill="#fff" />
		<rect x={18} y={154} width={214} height={54} rx={27} fill="#fff" />
	</svg>
);

export const RedX: React.FC<{size?: number; p?: number}> = ({size = 300, p = 1}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.7))'}}>
		{['M14,14L86,86', 'M86,14L14,86'].map((d, i) => <path key={i} d={d} pathLength={1} stroke={P.danger} strokeWidth={15} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, p * 2 - i))} opacity={p * 2 > i ? 1 : 0} />)}
	</svg>
);

export const Badge: React.FC<{children: React.ReactNode; size?: number; solid?: boolean}> = ({children, size = 40, solid}) => (
	<div style={{padding: `${size * 0.48}px ${size * 0.8}px`, borderRadius: size * 1.2, border: `3px solid ${P.accent}`, background: solid ? P.accent : '#0E1A10', color: solid ? '#041205' : '#fff', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: '0 0 34px rgba(0,200,5,.3), 0 14px 34px rgba(0,0,0,.5)'}}>{children}</div>
);

/* ---------- captions: 1–3 words, spoken word in emerald ---------- */
type W = {text: string; start: number; end: number};
const pages = (n: Narration) => {
	const out: {words: W[]; start: number; end: number}[] = [];
	for (const l of n.lines) {
		let cur: W[] = [];
		const flush = () => { if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end}); cur = []; };
		for (const w of l.words) {
			if (cur.length && (cur.length >= 3 || cur.map((c) => c.text).join(' ').length + w.text.length > 14 || /[.,?]$/.test(cur[cur.length - 1].text))) flush();
			cur.push(w);
		}
		flush();
	}
	return out;
};
export const SnowCaptions: React.FC<{narration: Narration}> = ({narration}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const ps = React.useMemo(() => pages(narration), [narration]);
	const i = ps.findIndex((p, k) => t >= p.start - 0.04 && t < Math.min((ps[k + 1]?.start ?? 1e9) - 0.04, p.end + 0.45));
	if (i < 0) return null;
	return (
		<div style={{position: 'absolute', left: 130, width: 820, top: 1440, height: 110, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontFamily: FONT, fontWeight: 900, fontSize: 76, letterSpacing: -2, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
			{ps[i].words.map((w, k) => {
				const next = ps[i].words[k + 1];
				const said = t >= w.start - 0.04;
				const now = said && t < (next ? next.start - 0.04 : w.end + 0.12);
				const f0 = Math.round((w.start - 0.04) * fps);
				const p = kf(frame, [f0, f0 + 4], [0, 1], E.back);
				return <span key={k} style={{display: 'inline-block', color: now ? P.accent : '#fff', opacity: said ? 1 : 0.35, transform: `translateY(${(1 - p) * 10}px) scale(${0.92 + 0.08 * p})`, textShadow: '0 5px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.8)'}}>{w.text.replace(/[.,]$/, '')}</span>;
			})}
		</div>
	);
};
