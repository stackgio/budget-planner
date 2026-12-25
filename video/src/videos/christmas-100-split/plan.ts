// Scene plan with real timecodes → projects/christmas-100-split/STORYBOARD.md, plus the SRT.
// Run from video/: npx tsx src/videos/christmas-100-split/plan.ts
import {mkdirSync, readFileSync, writeFileSync} from 'fs';
import {narrationFromWords, wordsFromAlignmentJson} from '../../story/lib/narration';
import {captionGroups} from './captions';
import {makeCues} from './cues';
import {SCRIPT, TAIL_SEC} from './script';

const n = narrationFromWords(SCRIPT, wordsFromAlignmentJson(JSON.parse(readFileSync('public/voice/christmas-100-split/alignment.json', 'utf8'))));
const c = makeCues(n);
const end = c.last + TAIL_SEC;
const f = (x: number) => x.toFixed(2);
type Row = [string, number, number, string, string, string, string, string, string];
const rows: Row[] = [
	['01 Gift', 0, c.heres + 0.45, 'If you got $100 as a Christmas gift', 'Hook text over a part-open black envelope; three empty slots below', 'paper-grain.png, envelope, ribbon, insert (code)', `Ribbon pulls free 0.03–0.75; insert slides up at ${f(c.hundred)}; slots appear 1.25–1.9`, 'Insert and ribbon flatten into the strip', "Got $100 for Christmas? / Here's my 3-ETF split."],
	['02 Strip', c.heres + 0.45, c.sixty, "here's exactly how … starting from zero", 'Ten equal segments, label above, slots below', 'strip', `Unfolds; balance shows at ${f(c.starting)}`, 'Same strip continues', '$100 to invest · $10 each · Starting balance $0'],
	['03 VOO', c.sixty, c.twentyS, '$60 into VOO … about 500 … one fund', 'Strip + hero amount → 25×20 mosaic in one outline', 'tile icons', `Six sweep at ${f(c.sixty)}; fan at ${f(c.about)}; icons at ${f(c.americas)}; gather at ${f(c.inOne)}`, 'Unit drops into slot 1', 'VOO $60 · $40 left · ≈500 large U.S. companies'],
	['04 SCHD', c.twentyS, c.twentyQ - 0.46, '$20 into SCHD … every three months', 'Companies above, fund middle, 12-month calendar below', 'buildings, calendar', `Buildings ${f(c.established)}; cash dots ${f(c.pay)}; calendar ${f(c.typically)}; months 3/6/9/12 from ${f(c.every3)}`, 'Calendar folds into slot 2', 'SCHD $20 · $20 left · Typically every 3 months'],
	['05 QQQM', c.twentyQ - 0.46, c.dropsEnd, 'And $20 into QQQM … bigger drops', 'Chip close-up, two equal traces from one point', 'chip', `Lock at ${f(c.twentyQ)}; chip ${f(c.which)}; up path ${f(c.faster)}; down path ${f(c.bigger)}`, 'Slots grow into recap rows', 'QQQM $20 · $0 left · More tech exposure · More upside potential · Bigger drops possible'],
	['05b Recap', c.dropsEnd, c.full - 0.1, "And you don't even need to buy a", 'Three rows, bars exactly 3:1:1', 'recap', 'Bars settle, then hold still', 'VOO bar opens into one share', 'My $100 split · VOO $60 Large U.S. companies · SCHD $20 Dividends · QQQM $20 More tech exposure'],
	['06 Share', c.full - 0.1, c.now - 0.35, 'full share … fractional shares', 'White square; names; From $1', 'share square', `Names ${f(c.robinhood)}/${f(c.fidelity)}; From $1 at ${f(c.little)}; piece slides at ${f(c.fractional)}`, 'Green piece grows into the gift insert', '1 share · Robinhood · Fidelity · From $1 · Eligible stocks and ETFs'],
	['07 Habit', c.now - 0.35, c.dep - 0.45, "Now, a hundred bucks … into a habit", 'Gift insert alone, still', 'insert', `Only the small words change, at ${f(c.into)}`, 'Insert becomes deposit 1', '$100 once → $100 every month'],
	['08a Timeline', c.dep - 0.45, c.assuming - 0.1, '$100 every month for 20 years', 'Ribbon timeline', 'ribbon', `Three deposits, then compress from ${f(c.everyM + 0.25)}`, 'Ribbon drops to become the chart axis', 'How much would I put in? · +$100 ×3 · Deposit N of 240'],
	['08b Chart', c.assuming - 0.1, c.crazy - 0.1, '8% … around $59,000', 'Two lines from zero, one linear scale 0–70k', 'monthly values', `Lines draw ${f(c.annual)}–${f(c.total)}; total lands ${f(c.total)}`, 'Freeze', 'Hypothetical example · $100/month · 20 years · 8% annual return, compounded monthly · Money invested · Projected balance · ≈$59,000'],
	['09 Split', c.crazy - 0.1, c.remember - 0.2, 'And the crazy part? … compounding', 'Total anchored, bar 40.75/59.25, two rows', 'chart shapes', `White line → bar ${f(c.own)}; green area → bar ${f(c.other)}; compounding steps ${f(c.power)}`, 'Example recedes', 'You put in $24,000 · Projected growth ≈$35,000 · Growth can earn growth'],
	['10 Disclaimer', c.remember - 0.2, c.save - 0.15, "Remember … your own research", 'Example smaller above, large type below', 'none', `Lines at ${f(c.returns)} and ${f(c.research)}`, 'Recap returns', "Returns aren't guaranteed. · Do your own research."],
	['11 CTA + loop', c.save - 0.15, end, 'Save this for later … buy first', 'Exact recap with bookmark', 'recap, envelope', `Heading changes at ${f(c.which2)}; envelope rises and ribbon ties ${f(c.last - 0.1)}–${f(end)}`, 'Last frame matches frame 0', 'My $100 split → Which would you buy first?'],
];
const md = ['# Got $100 for Christmas? — scene plan', '', `Narration ${f(n.durationSec)} s · picture ${f(end)} s · 30 fps · timings come from cues.ts (word-aligned). Faceless, no music, no sound effects.`, '',
	'| Scene | Start | End | Spoken cue | Composition | Assets | Animation | Transition out | Screen copy |', '|---|---|---|---|---|---|---|---|---|',
	...rows.map((r) => `| ${r[0]} | ${f(r[1])} | ${f(r[2])} | ${r.slice(3).join(' | ')} |`), ''].join('\n');
mkdirSync('projects/christmas-100-split', {recursive: true});
writeFileSync('projects/christmas-100-split/STORYBOARD.md', md);
const ts = (x: number) => { const ms = Math.round(x * 1000); const p = (v: number, l = 2) => String(v).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
mkdirSync('renders/christmas-100-split', {recursive: true});
writeFileSync('renders/christmas-100-split/christmas-100-split.srt', captionGroups(n).map((g, i) => `${i + 1}\n${ts(g.start)} --> ${ts(g.end)}\n${g.lines.map((l) => l.replace(/\*/g, '')).join('\n')}\n`).join('\n'));
console.log(md);
