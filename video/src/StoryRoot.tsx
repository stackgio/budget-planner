import React from 'react';
import {Composition} from 'remotion';
import {MarcusGallery} from './story/gallery/MarcusGallery';
import {story} from './story/theme';
import {calculateDebtMetadata, DebtThreeThings, debtThreeThingsSchema} from './videos/debt-three-things/DebtThreeThings';
import {CreditOverDebit, CreditOverDebitSchema, calculateCreditOverDebitMetadata} from './videos/credit-over-debit/Video';
import {RyldChristmasDividend, RyldChristmasDividendSchema, calculateRyldChristmasDividendMetadata} from './videos/ryld-christmas-dividend/Video';
// @motion-imports (scripts/motion/new-video.mjs adds imports above this line)

/** Story-video compositions (Marcus / editorial / cinematic system). */
export const StoryCompositions: React.FC = () => (
	<>
		<Composition
			id="DebtThreeThings"
			component={DebtThreeThings}
			schema={debtThreeThingsSchema}
			width={story.width}
			height={story.height}
			fps={story.fps}
			durationInFrames={1200}
			defaultProps={debtThreeThingsSchema.parse({})}
			calculateMetadata={calculateDebtMetadata}
		/>
		<Composition id="MarcusGallery" component={MarcusGallery} width={story.width} height={story.height} fps={story.fps} durationInFrames={90} />
		<Composition id="CreditOverDebit" component={CreditOverDebit} schema={CreditOverDebitSchema} width={story.width} height={story.height} fps={story.fps} durationInFrames={900} defaultProps={CreditOverDebitSchema.parse({})} calculateMetadata={calculateCreditOverDebitMetadata} />
		<Composition id="RyldChristmasDividend" component={RyldChristmasDividend} schema={RyldChristmasDividendSchema} width={story.width} height={story.height} fps={story.fps} durationInFrames={900} defaultProps={RyldChristmasDividendSchema.parse({})} calculateMetadata={calculateRyldChristmasDividendMetadata} />
		{/* @motion-compositions (scripts/motion/new-video.mjs adds compositions above this line) */}
	</>
);
