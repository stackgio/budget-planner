import React from 'react';
import {Composition} from 'remotion';
import {MarcusGallery} from './story/gallery/MarcusGallery';
import {story} from './story/theme';
import {calculateDebtMetadata, DebtThreeThings, debtThreeThingsSchema} from './videos/debt-three-things/DebtThreeThings';
import {First100Split, First100SplitSchema, calculateFirst100SplitMetadata} from './videos/first-100-split/Video';
import {AllocationDemo, AllocationDemoSchema, calculateAllocationDemoMetadata} from './videos/allocation-demo/Video';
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
		<Composition id="First100Split" component={First100Split} schema={First100SplitSchema} width={story.width} height={story.height} fps={60} durationInFrames={900} defaultProps={First100SplitSchema.parse({})} calculateMetadata={calculateFirst100SplitMetadata} />
		<Composition id="AllocationDemo" component={AllocationDemo} schema={AllocationDemoSchema} width={story.width} height={story.height} fps={60} durationInFrames={900} defaultProps={AllocationDemoSchema.parse({})} calculateMetadata={calculateAllocationDemoMetadata} />
		{/* @motion-compositions (scripts/motion/new-video.mjs adds compositions above this line) */}
	</>
);
