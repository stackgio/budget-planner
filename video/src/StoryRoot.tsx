import React from 'react';
import {Composition} from 'remotion';
import {MarcusGallery} from './story/gallery/MarcusGallery';
import {story} from './story/theme';
import {calculateDebtMetadata, DebtThreeThings, debtThreeThingsSchema} from './videos/debt-three-things/DebtThreeThings';
import {T001_DURATION, VooReceipt} from './videos/swg-001-voo-receipt/VooReceipt';
import {FundTypes, T002_DURATION} from './videos/swg-002-fund-types/FundTypes';
import {DEMO_DURATION, StockVsEtf} from './videos/swg-demo-stock-vs-etf/StockVsEtf';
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
		<Composition id="SwgDemoStockVsEtf" component={StockVsEtf} width={1080} height={1920} fps={30} durationInFrames={DEMO_DURATION} />
			<Composition id="SwgT001VooReceipt" component={VooReceipt} width={1080} height={1920} fps={30} durationInFrames={T001_DURATION} />
			<Composition id="SwgT002FundTypes" component={FundTypes} width={1080} height={1920} fps={30} durationInFrames={T002_DURATION} />
		{/* @motion-compositions (scripts/motion/new-video.mjs adds compositions above this line) */}
	</>
);
