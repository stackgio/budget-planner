// Arithmetic, geometry and caption tests. Run from video/: npx tsx src/videos/christmas-100-split/check.ts
import assert from 'assert';
import {readFileSync} from 'fs';
import {alignmentReport, narrationFromWords, tokenize, wordsFromAlignmentJson} from '../../story/lib/narration';
import {captionGroups} from './captions';
import {ETFS, GIFT, OWN_SHARE, SHOWN, balance, contributed, growth} from './facts';
import {BAR_MAX, recapBar} from './layout';
import {SCRIPT} from './script';

const c = (x: number) => x.toFixed(2);
for (const [y, v] of [[5, '7347.69'], [10, '18294.60'], [15, '34603.82'], [20, '58902.04']] as const) assert.equal(c(balance(y * 12)), v);
assert.equal(balance(0), 0);
assert.equal(contributed(240), 24000);
assert.equal(c(growth(240)), '34902.04');
let b = 0; for (let m = 0; m < 240; m++) b = b * (1 + 0.08 / 12) + 100; // independent month-by-month check
assert(Math.abs(b - balance(240)) < 1e-6);
assert.deepEqual(SHOWN, {total: '≈$59,000', own: '$24,000', growth: '≈$35,000'});
assert.equal(ETFS.reduce((s, e) => s + e.amount.value, 0), GIFT);
ETFS.forEach((e) => assert.equal(e.segs * 10, e.amount.value));
assert.deepEqual(ETFS.map((_, i) => recapBar(i) / recapBar(1)), [3, 1, 1]);
assert(recapBar(0) <= BAR_MAX);
const words = wordsFromAlignmentJson(JSON.parse(readFileSync('public/voice/christmas-100-split/alignment.json', 'utf8')));
const rep = alignmentReport(SCRIPT, words);
assert.equal(rep.missed.length + rep.unusedSpoken, 0, JSON.stringify(rep));
const n = narrationFromWords(SCRIPT, words);
const g = captionGroups(n);
assert.equal(g.flatMap((x) => tokenize(x.plain)).join(' '), SCRIPT.map((l) => l.text).join(' '), 'captions differ from narration');
g.forEach((x, i) => { assert(x.end > x.start); if (i) assert(x.start >= g[i - 1].end - 1e-6); assert(x.lines.length <= 2); });
console.log(`OK math, 3:1:1 bars, ${rep.matched}/${rep.total} words aligned, ${g.length} caption phrases match the narration; own share ${(OWN_SHARE * 100).toFixed(2)}%`);
