import {fact} from '../../story/lib/meta';
import {CONTENT} from './content';

/** Provenance of every on-screen number (the amounts live in content.ts). Update `kind`/source for the real plan. */
export const FACTS = {
	total: fact(CONTENT.total, 'hypothetical', 'PLACEHOLDER — replace with the creator plan'),
	amounts: CONTENT.items.map((x) => fact(x.amount, 'hypothetical', `${x.ticker}: PLACEHOLDER`)),
};
