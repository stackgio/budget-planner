import {args, load, needEpisode, remotion, report, writeProps} from './shared';

const a = args(['episode'], ['guides']);
const l = await load(needEpisode(a.episode), a.guides);
report(l);
if (l.errors.some((e) => e.startsWith('beat'))) process.exit(1);
remotion(['studio', 'src/index.tsx', `--props=${writeProps(l)}`]);
