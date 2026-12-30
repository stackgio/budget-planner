// Daily Money Motion v2 building blocks (creator brief 2026-12-30: Trial Reels, smooth voice, high retention).
import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile} from 'remotion';
import {dmm} from '../theme';

/** 0.4 s lead-out after the last spoken word (v2: natural length, no fixed 450 frames). */
export const LEAD_OUT_FRAMES = 12;

/** Total frames for a v2 episode: last word end (s) → frames at 30 fps + VO offset + lead-out. */
export const v2Frames = (words: {end: number}[], offset: number, fps = 30) => Math.round(words[words.length - 1].end * fps) + offset + LEAD_OUT_FRAMES;

/** v2 narration: the loudness-normalised copy (voice_norm.wav, -14 LUFS, TP <= -1 dBTP) played unchanged. */
export const Narration: React.FC<{ep: string; offset: number; sfx?: string}> = ({ep, offset, sfx}) => (
	<>
		{sfx && <Html5Audio src={staticFile(sfx)} />}
		<Sequence from={offset} layout="none" name="voice: Stack voice (normalised)">
			<Html5Audio src={staticFile(`daily/voice/${ep}/voice_norm.wav`)} />
		</Sequence>
	</>
);

/** v2 matte charcoal stage: flat dark charcoal, a faint emerald key light, soft floor falloff. */
export const CharcoalStage: React.FC<{lightX?: number; lightY?: number; light?: number}> = ({lightX = 540, lightY = 900, light = 1}) => (
	<AbsoluteFill style={{background: dmm.v2.bg}}>
		<AbsoluteFill style={{background: `radial-gradient(1000px 900px at ${lightX}px ${lightY}px, rgba(54,217,121,${0.05 * light}) 0%, rgba(0,0,0,0) 65%)`}} />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.3) 100%)'}} />
	</AbsoluteFill>
);
