// The episode spec: everything a video needs lives in scripts/<episode>/episode.json.
import {z} from 'zod';

/** When something happens inside a beat: a word/phrase from `say` (best, re-syncs to any voice) or seconds from the beat's start. */
const cue = z.union([z.string().min(1), z.number().min(0)]);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'use a #RRGGBB colour');
const id = z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, numbers and dashes');

export const bucketSchema = z.object({
	id,
	label: z.string().max(14),
	sub: z.string().max(18).optional(),
	icon: z.string().optional(), // assets/icons/<icon>.svg
	color: hex,
	level: z.number().min(0).max(1).default(0.7), // 0 = empty container
});

const base = {at: cue.optional()};
const simpleVisuals = [
	z.object({...base, kind: z.literal('headline'), text: z.string(), accent: z.string().optional(), strike: z.string().optional()}),
	z.object({...base, kind: z.literal('card'), title: z.string(), body: z.string().optional(), icon: z.string().optional(), image: z.string().optional(), tag: z.string().optional(), color: hex.optional()}),
	z.object({...base, kind: z.literal('myth'), myth: z.string(), truth: z.string(), strikeAt: cue.optional(), truthAt: cue.optional()}),
	z.object({
		...base,
		kind: z.literal('metaphor'),
		left: z.object({icon: z.string(), label: z.string()}),
		right: z.object({icon: z.string(), label: z.string()}),
		link: z.string().max(3).default('='),
		rightAt: cue.optional(),
	}),
	z.object({...base, kind: z.literal('checklist'), title: z.string().optional(), items: z.array(z.object({text: z.string(), at: cue.optional()})).min(1).max(4)}),
	z.object({
		...base,
		kind: z.literal('mix'),
		into: id.optional(), // pour into this bucket; omitted = a neutral beaker
		pours: z.array(z.object({bucket: id, amount: z.number().min(0.05).max(0.9), at: cue.optional()})).min(1).max(2),
		reaction: z.enum(['blend', 'layers', 'fizz']).default('blend'),
		result: z.string().max(28).optional(),
	}),
	z.object({
		...base,
		kind: z.literal('split'),
		left: id,
		right: id,
		percent: z.number().min(0).max(100), // left bucket's share
		steps: z.array(z.object({at: cue, percent: z.number().min(0).max(100)})).default([]),
		note: z.string().optional(),
	}),
] as const;

export const visualSchema = z.discriminatedUnion('kind', [
	...simpleVisuals,
	// Overhead / hands-only footage from assets/broll/. `caption` is what shows if the file isn't there.
	z.object({...base, kind: z.literal('broll'), file: z.string(), caption: z.string()}),
]);

export const actionSchema = z.discriminatedUnion('do', [
	z.object({at: cue.optional(), do: z.literal('enter'), buckets: z.array(id).min(1)}),
	z.object({at: cue.optional(), do: z.literal('focus'), buckets: z.array(id).min(1)}), // highlights these, dims the rest
	z.object({at: cue.optional(), do: z.literal('reset')}),
	z.object({at: cue.optional(), do: z.literal('swap'), buckets: z.tuple([id, id])}),
	z.object({at: cue.optional(), do: z.literal('level'), buckets: z.array(id).min(1), to: z.number().min(0).max(1), with: id.optional()}), // `with` = filled with that bucket's liquid
	z.object({at: cue.optional(), do: z.literal('cross'), buckets: z.array(id).min(1)}),
]);

export const beatSchema = z.object({
	id,
	role: z.enum(['hook', 'beat', 'retention', 'cta']).default('beat'),
	say: z.string().min(1),
	actions: z.array(actionSchema).default([]),
	visuals: z.array(visualSchema).default([]),
	callouts: z.array(z.object({at: cue.optional(), text: z.string().max(26), bucket: id.optional()})).default([]),
});

export const episodeSchema = z
	.object({
		title: z.string(),
		topic: z.string(),
		lens: z.string().optional(),
		chip: z.string().max(34), // small title pinned above the shelf
		brand: z.string().default('Stack With Gio'),
		disclaimer: z.string().min(10),
		sfx: z.enum(['off', 'minimal', 'full']).default('minimal'),
		wpm: z.number().min(110).max(220).default(165), // only used until a voiceover is added
		targetSec: z.tuple([z.number(), z.number()]).default([60, 90]),
		buckets: z.array(bucketSchema).min(4).max(6),
		beats: z.array(beatSchema).min(3),
		facts: z.array(z.object({claim: z.string(), source: z.string()})).default([]),
	})
	.superRefine((ep, ctx) => {
		const fail = (message: string, path: (string | number)[]) => ctx.addIssue({code: z.ZodIssueCode.custom, message, path});
		const ids = ep.buckets.map((b) => b.id);
		if (new Set(ids).size !== ids.length) fail('bucket ids must be unique', ['buckets']);
		if (new Set(ep.beats.map((b) => b.id)).size !== ep.beats.length) fail('beat ids must be unique', ['beats']);
		if (ep.beats[0]?.role !== 'hook') fail('the first beat must have role "hook"', ['beats', 0, 'role']);
		if (ep.beats[ep.beats.length - 1]?.role !== 'cta') fail('the last beat must have role "cta"', ['beats', ep.beats.length - 1, 'role']);
		const known = (x: string | undefined, path: (string | number)[]) => {
			if (x !== undefined && !ids.includes(x)) fail(`unknown bucket "${x}" (have: ${ids.join(', ')})`, path);
		};
		ep.beats.forEach((b, i) => {
			b.actions.forEach((a, j) => {
				if ('buckets' in a) a.buckets.forEach((x) => known(x, ['beats', i, 'actions', j]));
				if (a.do === 'level') known(a.with, ['beats', i, 'actions', j]);
			});
			b.callouts.forEach((c, j) => known(c.bucket, ['beats', i, 'callouts', j]));
			b.visuals.forEach((v, j) => {
				const p = ['beats', i, 'visuals', j];
				if (v.kind === 'mix') {
					known(v.into, p);
					v.pours.forEach((x) => known(x.bucket, p));
					if (v.pours.reduce((s, x) => s + x.amount, 0) > 0.92) fail('pours add up to more than the vessel holds (0.92)', p);
				}
				if (v.kind === 'split') {
					known(v.left, p);
					known(v.right, p);
				}
			});
		});
	});

export type Episode = z.infer<typeof episodeSchema>;
export type Bucket = Episode['buckets'][number];
export type Beat = Episode['beats'][number];
export type Visual = Beat['visuals'][number];
export type Action = Beat['actions'][number];
export type Cue = string | number;
export type VisualOf<K extends Visual['kind']> = Extract<Visual, {kind: K}>;
