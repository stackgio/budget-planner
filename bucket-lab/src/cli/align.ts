// Voiceover -> word timestamps. Tries, in order: saved words, ElevenLabs Scribe, OpenAI Whisper,
// a local `whisper` command. With none of those, returns the audio's length and the render uses approximate timing.
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename, join} from 'node:path';
import {EnvHttpProxyAgent, FormData, fetch, setGlobalDispatcher} from 'undici';
import type {Episode} from '../lib/schema';
import type {Spoken, Voice} from '../lib/timing';
import {ROOT, duration} from './shared';

setGlobalDispatcher(new EnvHttpProxyAgent()); // Node's own fetch ignores HTTPS_PROXY

export type Engine = 'auto' | 'elevenlabs' | 'openai' | 'whisper' | 'none';
export const AUDIO = ['mp3', 'wav', 'm4a'];
export const voiceDir = (name: string) => join(ROOT, 'assets/voice', name);
export const voiceFile = (name: string) => AUDIO.map((x) => join(voiceDir(name), `voice.${x}`)).find(existsSync);

const sha = (...parts: (string | Buffer)[]) => parts.reduce((h, x) => h.update(x), createHash('sha256')).digest('hex').slice(0, 16);
const script = (ep: Episode) => ep.beats.map((b) => b.say.trim()).join(' ');

const post = async (url: string, headers: Record<string, string>, fields: Record<string, string>, audio: string) => {
	const body = new FormData();
	for (const [k, v] of Object.entries(fields)) body.append(k, v);
	body.append('file', new Blob([readFileSync(audio)]), basename(audio));
	const res = await fetch(url, {method: 'POST', headers, body, signal: AbortSignal.timeout(180_000)});
	if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
	return (await res.json()) as {words: RawWord[]};
};

const elevenHeaders = () => ({'xi-api-key': process.env.ELEVENLABS_API_KEY ?? 'injected-by-proxy'});
/** Without a key, only a tiny list request is sent: the voice file never goes to an account that isn't connected. */
const elevenReady = async () =>
	Boolean(process.env.ELEVENLABS_API_KEY) ||
	(await fetch('https://api.elevenlabs.io/v2/voices?page_size=1', {headers: elevenHeaders(), signal: AbortSignal.timeout(8000)}).then((r) => r.ok, () => false));

type RawWord = {type?: string; text?: string; word?: string; start: number; end: number};
export const clean = (words: RawWord[]): Spoken[] =>
	words.map((w) => ({text: (w.text ?? w.word ?? '').trim(), start: Number(w.start), end: Number(w.end)})).filter((w) => w.text && Number.isFinite(w.start) && Number.isFinite(w.end));

const engines: Record<Exclude<Engine, 'auto' | 'none'>, {ready: () => Promise<boolean> | boolean; run: (file: string) => Promise<Spoken[]> | Spoken[]}> = {
	elevenlabs: {
		ready: elevenReady,
// Transcription, not forced alignment: alignment "fits" any script to any audio, so it can't reveal a wrong or changed take.
		run: async (file) =>
			clean((await post('https://api.elevenlabs.io/v1/speech-to-text', elevenHeaders(), {model_id: 'scribe_v1', timestamps_granularity: 'word', tag_audio_events: 'false'}, file)).words.filter((w) => (w.type ?? 'word') === 'word')),
	},
	openai: {
		ready: () => Boolean(process.env.OPENAI_API_KEY),
		run: async (file) =>
			clean((await post('https://api.openai.com/v1/audio/transcriptions', {Authorization: `Bearer ${process.env.OPENAI_API_KEY}`}, {model: 'whisper-1', response_format: 'verbose_json', 'timestamp_granularities[]': 'word'}, file)).words),
	},
	whisper: {
		ready: () => spawnSync('whisper', ['--help'], {stdio: 'ignore'}).status === 0,
		run: (file) => {
			const dir = mkdtempSync(join(tmpdir(), 'bucket-lab-'));
			try {
				execFileSync('whisper', [file, '--model', process.env.WHISPER_MODEL ?? 'base.en', '--word_timestamps', 'True', '--output_format', 'json', '--output_dir', dir], {stdio: 'ignore'});
				const out = JSON.parse(readFileSync(join(dir, `${basename(file).replace(/\.\w+$/, '')}.json`), 'utf8'));
				return clean(out.segments.flatMap((s: {words?: RawWord[]}) => s.words ?? []));
			} finally {
				rmSync(dir, {recursive: true, force: true});
			}
		},
	},
};

/** Where speech starts and stops, so approximate captions skip silence at either end. */
const speechBounds = (file: string, total: number) => {
	const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.25', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
	const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Number(m[1]));
	const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
	const speechStart = starts[0] !== undefined && starts[0] <= 0.05 ? (ends[0] ?? 0) : 0;
	const tail = starts[starts.length - 1];
	const speechEnd = tail !== undefined && tail > speechStart && (ends.length < starts.length || ends[ends.length - 1] >= total - 0.1) ? tail : total;
	return speechEnd - speechStart > 1 ? {speechStart, speechEnd} : {speechStart: 0, speechEnd: total};
};

export const loadVoice = async (name: string, ep: Episode, engine: Engine = 'auto', force = false): Promise<{file: string; voice: Voice} | null> => {
	const file = voiceFile(name);
	if (!file) return null;
	const durationSec = duration(file);
	const result = (words: Spoken[] | null) => ({file: `voice/${name}/${basename(file)}`, voice: {durationSec, ...speechBounds(file, durationSec), words}});

	// Saved words stay valid until the audio or the script changes.
	const saved = join(voiceDir(name), 'words.json');
	const key = sha(readFileSync(file), script(ep));
	if (!force && existsSync(saved)) {
		const s = JSON.parse(readFileSync(saved, 'utf8'));
		if (s.key === key) return result(s.words);
	}
	if (engine === 'none') {
		writeFileSync(saved, JSON.stringify({key, engine, words: null})); // remembered, so later commands don't upload it either
		return result(null);
	}
	const order = engine === 'auto' ? (['elevenlabs', 'openai', 'whisper'] as const) : [engine];
	for (const e of order) {
		if (engine === 'auto' && !(await engines[e].ready())) continue;
		try {
			console.log(`Aligning voice with ${e}…`);
			const words = await engines[e].run(file);
			if (!words.length) throw new Error('no words came back');
			writeFileSync(saved, JSON.stringify({key, engine: e, words}));
			return result(words);
		} catch (err) {
			console.log(`  ${e} didn't work: ${(err as Error).message}`);
		}
	}
	return result(null);
};
