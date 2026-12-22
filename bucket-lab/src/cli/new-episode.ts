import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import type {Episode} from '../lib/schema';
import {writeBeatSheet} from './beat-sheet';
import {args, die, load, p} from './shared';

const a = args(['topic', 'name']);
const topic = a.topic?.trim() || die('add --topic "Something vs Something else"');
const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48).replace(/-$/, '');
const name = slug(a.name ?? topic) || die('that topic has no letters or numbers to name a folder with. Add --name my-episode');
if (existsSync(p('scripts', name))) die(`scripts/${name} already exists. Pick another with --name`);

// "A vs B vs C" becomes buckets; anything else gets numbered slots to fill in.
const COLORS = ['#1E9E57', '#3B6FD4', '#E2A72E', '#D9472F', '#7A5AC8', '#1C9AA0'];
const ICONS = ['basket', 'account', 'coin', 'flame', 'seed', 'tools'];
const named = topic.split(/\s+(?:vs\.?|versus|or)\s+|\s*,\s*/i).map((s) => s.trim()).filter(Boolean);
const items = named.length > 1 ? named.slice(0, 6) : [];
const count = Math.max(4, items.length);
const used = new Set<string>();
const buckets = Array.from({length: count}, (_, i) => {
	let id = slug(items[i] ?? `bucket-${i + 1}`) || `bucket-${i + 1}`;
	if (used.has(id)) id = `${id}-${i + 1}`;
	used.add(id);
	return {id, label: items[i] ? items[i].slice(0, 14).trim() : `TODO ${i + 1}`, icon: ICONS[i], color: COLORS[i], level: 0.7};
});
const [x, y] = buckets;
const short = topic.length > 34 ? `${topic.slice(0, 33).trimEnd()}…` : topic;

const draft: Record<string, unknown> & Pick<Episode, 'title' | 'topic'> = {
	title: topic,
	topic,
	lens: 'TODO: the angle nobody else is using on this topic',
	chip: short,
	brand: 'Stack With Gio',
	disclaimer: 'Educational only, not financial advice. Investing involves risk, including possible loss of money.',
	sfx: 'minimal',
	wpm: 165,
	targetSec: [60, 90],
	buckets,
	beats: [
		{id: 'hook', role: 'hook', say: 'TODO hook: one short line that names the topic and surprises.', visuals: [{kind: 'headline', text: 'TODO hook headline'}]},
		{id: 'mixup', say: 'TODO but: what most explanations blur together. Name each bucket here.', visuals: [{kind: 'card', title: 'TODO the mix-up', body: 'TODO one plain sentence'}]},
		{id: 'myth', say: 'TODO so here is the belief. But this is what is true.', visuals: [{kind: 'myth', myth: 'TODO myth', truth: 'TODO truth', strikeAt: 'But', truthAt: 'true'}]},
		{id: 'rehook', role: 'retention', say: 'TODO re-hook: open a question the next beat answers.', visuals: [{kind: 'headline', text: 'TODO question?'}]},
		{id: 'pour', say: 'TODO so watch what happens when you pour one into the other.', visuals: [{kind: 'mix', pours: [{bucket: x.id, amount: 0.4, at: 'pour'}, {bucket: y.id, amount: 0.3, at: 'other'}], reaction: 'blend', result: 'TODO result'}]},
		{id: 'split', say: 'TODO but the balance matters. The bigger this side gets, the more it takes over.', visuals: [{kind: 'split', left: x.id, right: y.id, percent: 80, steps: [{at: 'bigger', percent: 45}], note: 'Example only, not a recommendation'}]},
		{id: 'use-it', say: 'TODO so next time, ask two things. First this. Then that.', visuals: [{kind: 'checklist', title: 'Ask yourself', items: [{text: 'TODO first', at: 'First'}, {text: 'TODO second', at: 'Then'}]}]},
		{id: 'cta', role: 'cta', say: 'TODO last line: shareable on its own, and it loops back into the hook.', visuals: [{kind: 'headline', text: 'TODO closing line'}]},
	],
	facts: [{claim: 'TODO every number or claim in the script', source: 'TODO where you checked it'}],
};

mkdirSync(p('scripts', name), {recursive: true});
writeFileSync(p('scripts', name, 'episode.json'), JSON.stringify(draft, null, 2) + '\n');
const l = await load(name);
const real = l.errors.filter((e) => !e.includes('TODO'));
if (real.length) die(`the draft came out broken (please report this):\n${real.join('\n')}`);
writeBeatSheet(l);
console.log(`✓ scripts/${name}/episode.json    fill in every TODO here
✓ scripts/${name}/beat-sheet.md   readable view, regenerated for you

Next:
  npm run check  -- --episode ${name}
  npm run voice  -- --episode ${name} --audio path/to/voice.mp3    (optional)
  npm run render -- --episode ${name}`);
