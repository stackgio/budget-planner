import {tokenize, type Narration} from '../../story/lib/narration';

/**
 * Phrase-level captions. "|" = line break, *word* = green emphasis,
 * leading "~" = the same words are already a large graphic, so the phrase
 * is not burned in (it is still in the SRT).
 */
const PHRASES: Record<string, string[]> = {
	L1: ['If you got $100', 'as a *Christmas gift,*', "here's *exactly* how|I'd invest it", 'if I were starting|from *zero.*'],
	L2: ['~$60 into VOO,', 'giving me *exposure*', "to about 500 of America's|*largest companies*", 'in *one fund.*'],
	L3: ['~$20 into SCHD,', 'which focuses on|*established* U.S. companies', 'that *pay dividends*', 'and typically|pays investors', '*every three months.*'],
	L4: ['~And $20 into QQQM,', 'which gives me|more exposure', 'to *technology companies*', 'with the potential for|*faster growth,*'],
	L5: ['but also *bigger drops.*'],
	L6: ["And you don't even need", 'to buy a *full share.*'],
	L7: ['Apps like', '~Robinhood and Fidelity', 'let you start *investing*', 'with as little as', '~$1', 'through *fractional shares.*'],
	L8: ['Now, a hundred bucks', "won't make you rich|*overnight,*", 'but if you turned|that Christmas gift', 'into a *habit*', 'and invested $100', '*every month*|for *20 years,*'],
	L9: ['assuming an *8%*|annual return', '*compounded monthly,*', 'you could end up with', '~around $59,000.'],
	L10: ['And the *crazy part?*'],
	L11: ['~Only $24,000', 'came out of|your *own pocket.*'],
	L12: ['~The other $35,000', 'came from|*investment growth.*'],
	L13: ["That's the power|of *compounding.*"],
	L14: ["Remember, returns|*aren't guaranteed.*"],
	L15: ["This isn't|*financial advice,*", 'so always do|your *own research.*'],
	L16: ['*Save this* for later,', 'and let me know|in the comments', "which ETF you'd|*buy first.*"],
};

export type Caption = {start: number; end: number; plain: string; lines: string[]; graphic: boolean};

export const captionGroups = (n: Narration): Caption[] => {
	const out: Caption[] = [];
	for (const l of n.lines) {
		let k = 0;
		for (const raw of PHRASES[l.id]) {
			const body = raw.replace(/^~/, '');
			const plain = body.replace(/\*/g, '').replace(/\|/g, ' ');
			const c = tokenize(plain).length;
			out.push({start: l.words[k].start, end: l.words[k + c - 1].end, plain, lines: body.split('|'), graphic: raw[0] === '~'});
			k += c;
		}
	}
	// hold each phrase until the next one starts, or 0.35 s into a pause
	return out.map((g, i) => ({...g, end: Math.min(g.end + (i === out.length - 1 ? 0.08 : 0.35), out[i + 1]?.start ?? Infinity)}));
};
