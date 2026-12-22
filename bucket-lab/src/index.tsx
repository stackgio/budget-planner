import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS, H, W} from './lib/theme';
import {BucketVideo, type Props} from './Video';

// Props always come from the CLI (`npm run render` / `npm run studio`), which validates the episode first.
const empty = {episode: null, timeline: null, voice: null, broll: {}, beatBroll: {}, guides: false} as unknown as Props;

const Root: React.FC = () => (
	<Composition
		id="BucketLab"
		component={BucketVideo}
		width={W}
		height={H}
		fps={FPS}
		durationInFrames={FPS}
		defaultProps={empty}
		calculateMetadata={({props}: {props: Props}) => {
			if (!props.timeline) throw new Error('No episode loaded. Use: npm run studio -- --episode <name>');
			return {durationInFrames: Math.ceil(props.timeline.durationSec * FPS)};
		}}
	/>
);

registerRoot(Root);
