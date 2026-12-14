/**
 * Content for an "allocation cards" video: a budget split across N items,
 * revealed one card at a time, then a summary grid. Everything on screen
 * comes from this object — the template has no hard-coded copy or numbers.
 *
 * Timing: every beat is an Anchor on the narration (script line + word),
 * so a real voiceover re-times the whole video automatically.
 */
export type Anchor = {
	/** script line id, e.g. 'L3' */
	line: string;
	/** word in that line (punctuation/case-insensitive); omit = line start */
	word?: string;
	/** seconds relative to the word (negative = earlier) */
	offset?: number;
	/** anchor to the word's start (default) or end */
	edge?: 'start' | 'end';
};

export type AllocationItem = {
	/** ticker or short name shown big on the card, e.g. 'VOO' */
	ticker: string;
	/** dollar amount; all amounts must add up to `total` */
	amount: number;
	/** top-left label on the card; default "ITEM n OF N" */
	tag?: string;
	/** max 2 short bullets (keep each under ~40 characters) */
	bullets: string[];
	/** gold curiosity callout for this item, e.g. 'THE ONE MOST SKIP' (use sparingly: 1 item) */
	tease?: string;
	at: {
		/** card flips in */
		flip: Anchor;
		/** amount counts up (default: right after the flip) — put it on the spoken number */
		amount?: Anchor;
		/** one anchor per bullet */
		bullets: Anchor[];
	};
};

export type AllocationContent = {
	/** two header lines, readable on frame 0 */
	title: [string, string];
	/** words in the title painted emerald, e.g. ['$100'] */
	titleAccent?: string[];
	/** gold teaser badge under the title, e.g. '#4 IS THE ONE BEGINNERS SKIP' (⚠️ is added) */
	teaser?: string;
	/** budget being split */
	total: number;
	/** currency prefix, default '$' */
	currency?: string;
	/** running tracker label, default 'INVESTED' */
	trackerLabel?: string;
	/** small label under the hero total once it splits, default 'SPLIT N WAYS' */
	splitLabel?: string;
	hook: {
		/** hero total splits into N locked slots */
		split: Anchor;
		/** slot amounts count up (default: 0.4 s after split) */
		count?: Anchor;
		/** the teased slot lights up gold (needs an item with `tease`) */
		tease?: Anchor;
	};
	items: AllocationItem[];
	recap: {
		/** total badge, default "$<total> SPLIT" */
		badge?: string;
		/** closing takeaway: first line white, second line emerald */
		closing: [string, string?];
		closingAt: [Anchor, Anchor?];
		/** default 'My plan, not financial advice.' */
		disclaimer?: string;
		/** hypothetical numbers → shows an "EXAMPLE" tag (required by house rules) */
		example?: boolean;
	};
};

export const money = (c: AllocationContent, v: number) => `${c.currency ?? '$'}${Math.round(v).toLocaleString('en-US')}`;

/** Throws on content mistakes (amounts not adding up, missing bullet anchors, …) so a render never ships them. */
export const validateContent = (c: AllocationContent) => {
	const sum = c.items.reduce((s, x) => s + x.amount, 0);
	const errs: string[] = [];
	if (c.items.length < 2 || c.items.length > 6) errs.push(`items: need 2–6, got ${c.items.length}`);
	if (Math.abs(sum - c.total) > 1e-6) errs.push(`amounts add up to ${sum}, total is ${c.total}`);
	c.items.forEach((it, i) => {
		if (it.bullets.length > 2) errs.push(`item ${i + 1}: max 2 bullets`);
		if (it.at.bullets.length !== it.bullets.length) errs.push(`item ${i + 1}: ${it.bullets.length} bullets but ${it.at.bullets.length} bullet anchors`);
	});
	if (c.hook.tease && !c.items.some((x) => x.tease)) errs.push('hook.tease set but no item has `tease`');
	if (errs.length) throw new Error(`AllocationContent invalid:\n  ${errs.join('\n  ')}`);
	return c;
};

/** Percent per item (rounded), from amounts — never typed by hand. */
export const percents = (c: AllocationContent) => c.items.map((x) => Math.round((x.amount / c.total) * 100));
