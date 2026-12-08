import '../../fonts';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, H, lerp, sec, spr, W} from './kit';
import {CUE, Scene1, Scene2, Scene3, Scene4, Scene5, Scene6} from './scenes';
import transcript from './words.json';

export const INDEX_FUND_FRAMES = 1080; // 36 s @ 30 fps

// ---- Font guard: never render a frame with fallback glyphs ----------------
const useFonts = () => {
	const [handle] = useState(() => delayRender('Loading Inter'));
	useEffect(() => {
		Promise.all(['600', '700', '800', '900'].map((w) => document.fonts.load(`${w} 64px Inter`)))
			.then(() => continueRender(handle))
			.catch(() => continueRender(handle));
	}, [handle]);
};

// ---- Background ------------------------------------------------------------
const GLOWS: {rgb: string; a: number; b: number}[] = [
	{rgb: '245,158,11', a: CUE.s1, b: CUE.s2},
	{rgb: '239,68,68', a: CUE.s2, b: CUE.s3},
	{rgb: '16,185,129', a: CUE.s3, b: CUE.s6},
	{rgb: '245,158,11', a: CUE.s6, b: INDEX_FUND_FRAMES + 30},
];

const Background: React.FC = () => {
	const f = useCurrentFrame();
	const drift = (f * 0.4) % 72;
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 50% 42%, rgba(59,130,246,0.10), transparent 70%)'}} />
			{GLOWS.map((g, i) => {
				const o = lerp(f, g.a - 10, g.a + 15, 0, 1) * lerp(f, g.b - 5, g.b + 15, 1, 0);
				const pulse = 0.85 + 0.15 * Math.sin(f / 20 + i);
				return o > 0 ? (
					<AbsoluteFill key={i} style={{opacity: o * pulse, background: `radial-gradient(circle at 50% 44%, rgba(${g.rgb},0.20), transparent 55%)`}} />
				) : null;
			})}
			<svg width={W} height={H} style={{position: 'absolute', opacity: 0.5}}>
				<g transform={`translate(0 ${drift})`} stroke="rgba(255,255,255,0.045)" strokeWidth={1.5}>
					{Array.from({length: 16}, (_, i) => <line key={`v${i}`} x1={i * 72} y1={-80} x2={i * 72} y2={H + 80} />)}
					{Array.from({length: 30}, (_, i) => <line key={`h${i}`} x1={0} y1={i * 72 - 72} x2={W} y2={i * 72 - 72} />)}
				</g>
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---- Scene wrapper: enter/exit + slow camera push ----------------------------
const SceneWrap: React.FC<{start: number; end: number; children: React.ReactNode}> = ({start, end, children}) => {
	const f = useCurrentFrame();
	if (f < start - 1 || f > end + 14) return null;
	const enter = lerp(f, start, start + 10, 0, 1);
	const exit = lerp(f, end, end + 12, 1, 0);
	const push = 1 + lerp(f, start, end, 0, 0.04);
	const scale = push * (0.96 + 0.04 * enter) * (1 + (1 - exit) * 0.06);
	return (
		<AbsoluteFill style={{opacity: enter * exit, transform: `scale(${scale})`, transformOrigin: '50% 45%', filter: exit < 1 ? `blur(${(1 - exit) * 8}px)` : undefined}}>
			{children}
		</AbsoluteFill>
	);
};

// ---- Captions (word-timed from the voiceover) ------------------------------
type Word = {t: string; s: number; e: number};
const WORDS = (transcript as {words: Word[]}).words;
const CHUNK_SIZES = [4, 4, 3, 3, 3, 3, 3, 3, 2, 3, 4, 3, 2, 3, 3, 4, 4, 2, 4, 4, 1, 1, 3, 3, 4, 2, 3, 4, 2, 2, 4, 2, 5];
if (CHUNK_SIZES.reduce((a, b) => a + b, 0) !== WORDS.length) throw new Error('caption chunks do not cover the transcript');
const CHUNKS: Word[][] = [];
CHUNK_SIZES.reduce((i, n) => (CHUNKS.push(WORDS.slice(i, i + n)), i + n), 0);

const KEY_GREEN = /^(index|fund|S&P|500|hundreds|bundling|investment|carry|weight|instead)/i;
const KEY_RED = /^(scandal|crash|hit|struggle|single|basket|eggs)/i;

const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const idx = CHUNKS.findIndex((c, i) => t >= c[0].s - 0.08 && t < (CHUNKS[i + 1] ? CHUNKS[i + 1][0].s - 0.08 : c[c.length - 1].e + 0.7));
	if (idx < 0) return null;
	const chunk = CHUNKS[idx];
	const start = sec(chunk[0].s - 0.08);
	const s = spr(f, start, {damping: 13, stiffness: 220});
	return (
		<div style={{position: 'absolute', left: 90, width: 900, top: 1330, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div
				style={{
					display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 30, rowGap: 0, padding: '14px 30px', borderRadius: 26,
					background: 'rgba(7,11,20,0.55)', transform: `scale(${0.85 + 0.15 * s}) translateY(${(1 - s) * 16}px)`, opacity: Math.min(1, s * 2),
					fontFamily: FONT, fontWeight: 900, fontSize: 66, lineHeight: 1.18, textTransform: 'uppercase', textAlign: 'center',
				}}
			>
				{chunk.map((w, i) => {
					const active = t >= w.s - 0.05 && (i === chunk.length - 1 || t < chunk[i + 1].s - 0.05);
					const base = KEY_RED.test(w.t) ? C.red : KEY_GREEN.test(w.t) ? C.emerald : C.white;
					return (
						<span
							key={i}
							style={{
								color: active && base === C.white ? C.amber : base, display: 'inline-block',
								transform: `scale(${active ? 1.05 : 1})`, textShadow: '0 4px 18px rgba(0,0,0,0.8)',
							}}
						>
							{w.t}
						</span>
					);
				})}
			</div>
		</div>
	);
};

// ---- Sound design ------------------------------------------------------------
const SFX: [number, string, number][] = [
	[2, 'whoosh-soft', 0.35], [6, 'pop', 0.3], [12, 'pop', 0.3], [18, 'pop', 0.3],
	[CUE.stock - 6, 'stamp', 0.45], [CUE.doThis, 'chime', 0.4],
	[CUE.s2, 'whoosh', 0.35], [CUE.eggs - 12, 'pop', 0.3], [CUE.eggs - 3, 'pop', 0.3], [CUE.eggs + 6, 'pop', 0.3],
	[CUE.scandal, 'thud', 0.6], [CUE.crash, 'thud', 0.5],
	[CUE.s3, 'whoosh-soft', 0.35], [CUE.flips, 'whoosh', 0.4], [CUE.bundling + 8, 'card', 0.3], [CUE.bundling + 22, 'card', 0.3], [CUE.single, 'chime', 0.4],
	[CUE.s4, 'whoosh-soft', 0.3], [CUE.click, 'click', 0.7], [CUE.apple, 'pop', 0.35], [CUE.msft, 'pop', 0.35], [CUE.amzn, 'pop', 0.35],
	[CUE.five, 'tick', 0.3], [CUE.five + 12, 'tick', 0.3], [CUE.five + 24, 'tick', 0.3], [CUE.five + 36, 'tick', 0.3], [CUE.biz, 'coin', 0.35],
	[CUE.s5, 'whoosh-soft', 0.3], [CUE.struggle, 'thud', 0.3], [CUE.hundreds, 'whoosh', 0.3],
	[CUE.s6, 'whoosh', 0.4], [CUE.save, 'stamp', 0.45], [CUE.save + 24, 'chime', 0.35],
];

// ---- Composition -----------------------------------------------------------
const SCENES: [number, number, React.FC][] = [
	[CUE.s1, CUE.s2, Scene1],
	[CUE.s2, CUE.s3, Scene2],
	[CUE.s3, CUE.s4, Scene3],
	[CUE.s4, CUE.s5, Scene4],
	[CUE.s5, CUE.s6, Scene5],
	[CUE.s6, INDEX_FUND_FRAMES + 20, Scene6],
];

export const IndexFundVideo: React.FC = () => {
	useFonts();
	return (
		<AbsoluteFill style={{background: C.bg, fontFamily: FONT, overflow: 'hidden'}}>
			<Background />
			{SCENES.map(([a, b, S], i) => (
				<SceneWrap key={i} start={a} end={b}>
					<S />
				</SceneWrap>
			))}
			<Captions />
			<Html5Audio src={staticFile('voice/index-fund/voice.mp3')} volume={1} />
			{SFX.map(([at, name, vol], i) => (
				<Sequence key={i} from={Math.max(0, at)} durationInFrames={30} layout="none">
					<Html5Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
