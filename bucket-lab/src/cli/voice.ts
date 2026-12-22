import {copyFileSync, existsSync, mkdirSync, renameSync} from 'node:fs';
import {extname, join, resolve} from 'node:path';
import {AUDIO, loadVoice, voiceDir, voiceFile, type Engine} from './align';
import {args, die, load, needEpisode, readEpisode, rel, report} from './shared';

// npm sets INIT_CWD to where the person ran the command, so relative paths work from anywhere.
const a = args(['episode', 'audio', 'engine']);
const name = needEpisode(a.episode);
const engine = (a.engine ?? 'auto') as Engine;
if (!['auto', 'elevenlabs', 'openai', 'whisper', 'none'].includes(engine)) die('--engine must be auto, elevenlabs, openai, whisper or none');
if (a.audio) {
	const src = resolve(process.env.INIT_CWD ?? '.', a.audio);
	const ext = extname(src).slice(1).toLowerCase();
	if (!existsSync(src)) die(`no file at ${src}`);
	if (!AUDIO.includes(ext)) die(`use ${AUDIO.join(', ')} audio`);
	mkdirSync(voiceDir(name), {recursive: true});
	const dest = join(voiceDir(name), `voice.${ext}`);
	if (src !== dest) {
		const old = voiceFile(name);
		if (old) renameSync(old, `${old}.${Date.now()}.bak`); // an earlier take is never lost
		copyFileSync(src, dest); // untouched: no re-encoding, trimming or speed change
	}
	console.log(`Voice saved: ${rel(dest)}`);
}
if (!voiceFile(name)) die(`no voice yet. Use: npm run voice -- --episode ${name} --audio path/to/voice.mp3`);
await loadVoice(name, readEpisode(name), engine, true);
report(await load(name));
