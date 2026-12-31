// npx tsx src/videos/lock-in-2027/markers.ts → public/motion/lock-in-2027/markers.{json,csv}
import {writeFileSync} from 'fs';
import {CONFIG} from './config';
import {loopFrames, markers} from './timeline';
const L = loopFrames(CONFIG.fps) / CONFIG.fps;
const m = markers(L);
const out = 'public/motion/lock-in-2027/markers';
writeFileSync(`${out}.json`, JSON.stringify({loopSec: L, sfxVolume: CONFIG.sfxVolume, markers: m}, null, 1));
writeFileSync(`${out}.csv`, ['time_sec,frame,sfx,label', ...m.map((x) => `${x.t.toFixed(3)},${Math.round(x.t * CONFIG.fps)},${x.sfx},"${x.label}"`)].join('\n') + '\n');
console.log(m.length, 'markers, loop', L.toFixed(4), 's');
