import {writeBeatSheet} from './beat-sheet';
import {args, load, needEpisode, report} from './shared';

const a = args(['episode']);
const l = await load(needEpisode(a.episode));
report(l);
if (!l.errors.some((e) => e.startsWith('beat'))) writeBeatSheet(l);
if (l.errors.length) process.exit(1);
console.log('  ✓ ready to render');
