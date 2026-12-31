import React from 'react';
import {Composition} from 'remotion';
import {MarcusGallery} from './story/gallery/MarcusGallery';
import {story} from './story/theme';
import {calculateDebtMetadata, DebtThreeThings, debtThreeThingsSchema} from './videos/debt-three-things/DebtThreeThings';
import {CreditOverDebit, CreditOverDebitSchema, calculateCreditOverDebitMetadata} from './videos/credit-over-debit/Video';
import {Recap2026, Recap2026Schema, calculateRecap2026Metadata} from './videos/recap-2026/Video';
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
		<Composition id="Recap2026" component={Recap2026} schema={Recap2026Schema} width={story.width} height={story.height} fps={60} durationInFrames={3800} defaultProps={Recap2026Schema.parse({})} calculateMetadata={calculateRecap2026Metadata} />
		{/* @motion-compositions (scripts/motion/new-video.mjs adds compositions above this line) */}
	</>
);
