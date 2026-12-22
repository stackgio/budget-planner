import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {episodeSchema, type Episode} from '../lib/schema';
import {buildTimeline, cueTime, type Timeline} from '../lib/timing';
import type {Props} from '../Video';
import {loadVoice} from './align';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const p = (...parts: string[]) => join(ROOT, ...parts);
export const rel = (f: string) => relative(ROOT, f);
export const die = (msg: string): never => {
	console.error(`\n✗ ${msg}\n`);
	process.exit(1);
};

/** --key value / --flag. Unknown options are errors, so typos never get silently ignored. */
export const args = <K extends string, F extends string>(keys: K[], flags: F[] = []) => {
	const out: Record<string, string | boolean> = {};
	const argv = process.argv.slice(2);
	for (let i = 0; i < argv.length; i++) {
		const [k, inline] = argv[i].replace(/^--/, '').split(/=(.*)/s);
		if (argv[i].startsWith('--') && (flags as string[]).includes(k)) out[k] = true;
		else if (argv[i].startsWith('--') && (keys as string[]).includes(k)) {
			const v = inline ?? argv[++i];
			if (!v || v.startsWith('--')) die(`--${k} needs a value`);
			out[k] = v;
		} else die(`unknown option "${argv[i]}". Options: ${[...keys.map((x) => `--${x} <value>`), ...flags.map((x) => `--${x}`)].join(', ')}`);
	}
	return out as Partial<Record<K, string>> & Partial<Record<F, boolean>>;
};

export const episodes = () =>
	existsSync(p('scripts')) ? readdirSync(p('scripts')).filter((d) => existsSync(p('scripts', d, 'episode.json'))) : [];

export const needEpisode = (name: string | undefined): string => {
	if (!name) return die(`add --episode <name>. Episodes: ${episodes().join(', ') || 'none yet'}`);
	if (!/^[a-z0-9-]+$/.test(name) || !existsSync(p('scripts', name, 'episode.json'))) return die(`no scripts/${name}/episode.json. Episodes: ${episodes().join(', ') || 'none yet'}`);
	return name;
};

export const readEpisode = (name: string): Episode => {
	let raw: unknown;
	try {
		raw = JSON.parse(readFileSync(p('scripts', name, 'episode.json'), 'utf8'));
	} catch (e) {
		return die(`scripts/${name}/episode.json isn't valid JSON: ${(e as Error).message}`);
	}
	const r = episodeSchema.safeParse(raw);
	if (!r.success) return die(`scripts/${name}/episode.json has problems:\n${r.error.issues.map((i) => `  • ${i.path.join('.') || 'episode'}: ${i.message}`).join('\n')}`);
	return r.data;
};

export const duration = (file: string) =>
	Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}).trim());

export type Loaded = {name: string; props: Props; errors: string[]; warnings: string[]};

/** Reads the episode, its voice and its clips, and checks everything a render depends on. */
export const load = async (name: string, guides = false): Promise<Loaded> => {
	const episode = readEpisode(name);
	const errors: string[] = [];
	const warnings: string[] = [];

	const voice = await loadVoice(name, episode);
	const timeline = buildTimeline(episode, voice?.voice ?? null);
	if (voice && timeline.source !== 'aligned')
		warnings.push(
			timeline.match === null
				? 'voice.mp3 has no word timestamps, so captions are spread across the audio (approximate sync)'
				: `only ${Math.round(timeline.match * 100)}% of the script was heard in voice.mp3: is this the right recording? Captions are approximate`,
		);
	else if (voice && timeline.match! < 0.9) warnings.push(`the voice differs from the script (${Math.round(timeline.match! * 100)}% match). Captions show the script, so update "say" to what was spoken`);

	const cues = new Set<string>();
	const tryCue = (i: number, at: string | number | undefined) => {
		try {
			cueTime(timeline.beats[i], at);
		} catch (e) {
			cues.add((e as Error).message);
		}
	};
	const icons = new Set<string>(episode.buckets.flatMap((b) => (b.icon ? [b.icon] : [])));
	const broll: Record<string, number> = {};
	const beatBroll: Record<string, string> = {};
	const clip = (file: string) => existsSync(p('assets/broll', file)) && (broll[file] = duration(p('assets/broll', file)));
	episode.beats.forEach((b, i) => {
		b.actions.forEach((a) => tryCue(i, a.at));
		b.callouts.forEach((c) => tryCue(i, c.at));
		b.visuals.forEach((v) => {
			tryCue(i, v.at);
			if (v.kind === 'myth') [v.strikeAt, v.truthAt].forEach((c) => tryCue(i, c));
			if (v.kind === 'metaphor') {
				tryCue(i, v.rightAt);
				icons.add(v.left.icon).add(v.right.icon);
			}
			if (v.kind === 'card' && v.icon) icons.add(v.icon);
			if (v.kind === 'card' && v.image && !existsSync(p('assets/generated', v.image))) errors.push(`no image assets/generated/${v.image}`);
			if (v.kind === 'checklist') v.items.forEach((x) => tryCue(i, x.at));
			if (v.kind === 'mix') v.pours.forEach((x) => tryCue(i, x.at));
			if (v.kind === 'split') v.steps.forEach((x) => tryCue(i, x.at));
			if (v.kind === 'broll' && !clip(v.file)) warnings.push(`assets/broll/${v.file} isn't there, so beat "${b.id}" shows its caption card instead`);
		});
		const dropped = ['mp4', 'mov', 'webm'].map((x) => `${name}/${b.id}.${x}`).find((f) => existsSync(p('assets/broll', f)));
		if (dropped && clip(dropped)) beatBroll[b.id] = dropped;
	});
	errors.push(...cues);
	for (const icon of icons) if (!existsSync(p('assets/icons', `${icon}.svg`))) errors.push(`no icon assets/icons/${icon}.svg`);
	if (JSON.stringify(episode).includes('TODO')) errors.push('the script still has TODO placeholders');
	if (!episode.beats.some((b) => b.role === 'retention')) warnings.push('no beat has role "retention" (a re-hook around the middle)');
	const [lo, hi] = episode.targetSec;
	if (timeline.durationSec < lo || timeline.durationSec > hi) warnings.push(`runs ${timeline.durationSec.toFixed(1)}s, outside the ${lo}–${hi}s target`);

	return {name, errors, warnings, props: {episode, timeline, voice: voice?.file ?? null, broll, beatBroll, guides}};
};

export const report = ({props: {timeline: t, episode}, errors, warnings}: Loaded) => {
	const how = {
		aligned: `synced to voice.mp3 word by word (${Math.round((t.match ?? 0) * 100)}% match)`,
		scaled: 'stretched to fit voice.mp3 (approximate)',
		estimated: `estimated at ${episode.wpm} words a minute (no voice yet)`,
	}[t.source];
	console.log(`${episode.title}\n  ${t.durationSec.toFixed(1)}s, ${episode.beats.length} beats. Timing: ${how}`);
	warnings.forEach((w) => console.log(`  ! ${w}`));
	errors.forEach((e) => console.log(`  ✗ ${e}`));
};

export const writeProps = (l: Loaded) => {
	const f = p('.cache', `${l.name}.props.json`);
	mkdirSync(dirname(f), {recursive: true});
	writeFileSync(f, JSON.stringify(l.props));
	return f;
};

/** Uses a browser that's already installed when there is one; otherwise Remotion downloads its own. */
export const remotion = (command: string[]) => {
	const dir = '/opt/pw-browsers';
	const found = (existsSync(dir) ? readdirSync(dir) : [])
		.filter((d) => d.startsWith('chromium_headless_shell-'))
		.map((d) => join(dir, d, 'chrome-headless-shell-linux64/chrome-headless-shell'))
		.find((f) => existsSync(f));
	const browser = process.env.REMOTION_BROWSER_EXECUTABLE ?? found;
	const r = spawnSync('npx', ['remotion', ...command, '--public-dir=assets', ...(browser ? [`--browser-executable=${browser}`] : [])], {cwd: ROOT, stdio: 'inherit'});
	if (r.status !== 0) die('Remotion failed (see above)');
};

export type {Timeline};
