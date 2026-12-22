import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {toSrt, toVtt} from '../lib/captions';
import {captionChunks} from '../lib/timing';
import {writeBeatSheet} from './beat-sheet';
import {args, die, load, needEpisode, p, rel, remotion, report, writeProps} from './shared';

const a = args(['episode', 'still'], ['guides', 'draft']);
const name = needEpisode(a.episode);
if (!existsSync(p('assets/sfx/pour.wav')) || !existsSync(p('assets/textures/paper.png'))) die('sound effects or textures are missing. Run: npm run assets');
const l = await load(name, a.guides);
report(l);
const blocking = l.errors.filter((e) => !(a.draft && e.includes('TODO')));
if (blocking.length) die('fix the problems above first (--draft allows TODO placeholders)');
writeBeatSheet(l);

const props = writeProps(l);
const dir = p('output', name);
mkdirSync(dir, {recursive: true});

if (a.still) {
	const sec = Number(a.still);
	if (!(sec >= 0 && sec < l.props.timeline.durationSec)) die(`--still takes a time in seconds, below ${l.props.timeline.durationSec.toFixed(1)}`);
	mkdirSync(`${dir}/qc`, {recursive: true});
	const out = `${dir}/qc/still-${sec}.png`;
	remotion(['still', 'src/index.tsx', 'BucketLab', out, `--frame=${Math.floor(sec * 30)}`, `--props=${props}`]);
	console.log(`✓ ${rel(out)}`);
	process.exit(0);
}

const base = `${dir}/${name}${a.draft ? '.draft' : ''}${a.guides ? '.guides' : ''}`;
remotion(['render', 'src/index.tsx', 'BucketLab', `${base}.mp4`, `--props=${props}`, '--codec=h264', '--crf=18', '--pixel-format=yuv420p', '--color-space=bt709', '--image-format=jpeg', '--jpeg-quality=95', '--audio-codec=aac', '--audio-bitrate=320k', `--concurrency=${availableParallelism()}`, '--overwrite']);

const chunks = captionChunks(l.props.timeline);
writeFileSync(`${base}.srt`, toSrt(chunks));
writeFileSync(`${base}.vtt`, toVtt(chunks));

// Trust the file, not the settings.
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', `${base}.mp4`], {encoding: 'utf8'}));
const v = probe.streams.find((s: {codec_type: string}) => s.codec_type === 'video');
const secs = Number(probe.format.duration);
if (v.width !== 1080 || v.height !== 1920 || v.r_frame_rate !== '30/1') die(`unexpected export: ${v.width}x${v.height} @ ${v.r_frame_rate}`);
if (Math.abs(secs - l.props.timeline.durationSec) > 0.25) die(`the MP4 is ${secs}s but the timeline is ${l.props.timeline.durationSec}s`);

mkdirSync(`${dir}/qc`, {recursive: true});
const every = secs / 24;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${base}.mp4`, '-vf', `fps=1/${every},scale=270:-1,tile=8x3`, '-frames:v', '1', `${dir}/qc/contact-sheet.jpg`]);

console.log(`\n✓ ${rel(base)}.mp4  ${v.width}x${v.height}, 30 fps, ${secs.toFixed(1)}s, ${(probe.format.size / 1e6).toFixed(1)} MB\n  captions: .srt and .vtt beside it\n  look it over: ${rel(dir)}/qc/contact-sheet.jpg`);
