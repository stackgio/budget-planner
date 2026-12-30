// v2 pipeline self-test (not an episode): DMM-019's cached narration, played from voice_norm.wav.
import voice from '../../../../public/daily/voice/DMM-019/words.json';
import {v2Frames} from '../../components/V2';

export const FPS = 30;
export const VO_OFFSET = 6;
export const WORDS = voice.words as {text: string; start: number; end: number}[];
export const FRAMES = v2Frames(WORDS, VO_OFFSET);
export const QC_BEATS: [string, number][] = [
	['a_frame0', 0],
	['b_2s', 60],
	['c_mid', Math.round(FRAMES / 2)],
	['z_last', FRAMES - 1],
];
