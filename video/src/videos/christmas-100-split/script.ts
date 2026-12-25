import type {VideoMeta} from '../../story/lib/meta';
import type {ScriptLine} from '../../story/lib/narration';
import type {SceneDef} from '../../story/lib/sceneTimeline';

export const META: VideoMeta = {
	compositionId: 'Christmas100Split',
	slug: 'christmas-100-split',
	title: 'Got $100 for Christmas? My 3-ETF split',
	mode: 'education',
	looks: ['matte black + satin ribbon (creator-specified)'],
	hookStyle: 'question + object (gift envelope)',
	signatureMoves: ['ribbon → $100 strip → timeline → contribution line → ribbon', '500-tile mosaic folds into one fund', 'chart lines become the 41/59 bar', 'seamless loop to the envelope'],
};

/** As spoken (ElevenLabs Scribe); spelling of amounts set by clean_alignment.py. */
export const SCRIPT: ScriptLine[] = [
	{id: 'L1', text: "If you got $100 as a Christmas gift, here's exactly how I'd invest it if I were starting from zero."},
	{id: 'L2', text: "$60 into VOO, giving me exposure to about 500 of America's largest companies in one fund."},
	{id: 'L3', text: '$20 into SCHD, which focuses on established U.S. companies that pay dividends and typically pays investors every three months.'},
	{id: 'L4', text: 'And $20 into QQQM, which gives me more exposure to technology companies with the potential for faster growth,'},
	{id: 'L5', text: 'but also bigger drops.'},
	{id: 'L6', text: "And you don't even need to buy a full share."},
	{id: 'L7', text: 'Apps like Robinhood and Fidelity let you start investing with as little as $1 through fractional shares.'},
	{id: 'L8', text: "Now, a hundred bucks won't make you rich overnight, but if you turned that Christmas gift into a habit and invested $100 every month for 20 years,"},
	{id: 'L9', text: 'assuming an 8% annual return compounded monthly, you could end up with around $59,000.'},
	{id: 'L10', text: 'And the crazy part?'},
	{id: 'L11', text: 'Only $24,000 came out of your own pocket.'},
	{id: 'L12', text: 'The other $35,000 came from investment growth.'},
	{id: 'L13', text: "That's the power of compounding."},
	{id: 'L14', text: "Remember, returns aren't guaranteed."},
	{id: 'L15', text: "This isn't financial advice, so always do your own research."},
	{id: 'L16', text: "Save this for later, and let me know in the comments which ETF you'd buy first."},
];

/** Narrative sections (for the QC report). The picture itself is one continuous timeline, see cues.ts. */
export const SCENES: SceneDef<'gift' | 'voo' | 'schd' | 'qqqm' | 'share' | 'habit' | 'chart' | 'split' | 'disclaimer' | 'cta'>[] = [
	{id: 'gift', firstLine: 'L1'}, {id: 'voo', firstLine: 'L2'}, {id: 'schd', firstLine: 'L3'}, {id: 'qqqm', firstLine: 'L4'},
	{id: 'share', firstLine: 'L6'}, {id: 'habit', firstLine: 'L8'}, {id: 'chart', firstLine: 'L9'}, {id: 'split', firstLine: 'L10'},
	{id: 'disclaimer', firstLine: 'L14'}, {id: 'cta', firstLine: 'L16'},
];

/** Seconds after the last spoken word: just enough to close the loop. */
export const TAIL_SEC = 0.95;
