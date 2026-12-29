import React from 'react';
import {Composition} from 'remotion';
import {dmm} from './theme';
import {DMM001} from './episodes/dmm001/Episode';
import {DMM002} from './episodes/dmm002/Episode';
import {DMM003} from './episodes/dmm003/Episode';
import {DMM004} from './episodes/dmm004/Episode';
import {DMM005} from './episodes/dmm005/Episode';
import {DMM006} from './episodes/dmm006/Episode';
import {DMM007} from './episodes/dmm007/Episode';
import {DMM008} from './episodes/dmm008/Episode';
import {DMM009} from './episodes/dmm009/Episode';
import {DMM010} from './episodes/dmm010/Episode';
import {DMM011} from './episodes/dmm011/Episode';
import {DMM012} from './episodes/dmm012/Episode';
import {DMM013} from './episodes/dmm013/Episode';
import {DMM014} from './episodes/dmm014/Episode';
import {DMM015} from './episodes/dmm015/Episode';
import {DMM016} from './episodes/dmm016/Episode';
import {DMM017} from './episodes/dmm017/Episode';
import {DMM018} from './episodes/dmm018/Episode';
import {DMM019} from './episodes/dmm019/Episode';
// @dmm-imports (add new episode imports above this line)

/**
 * Daily Money Motion compositions. Every episode is exactly 450 frames,
 * 1080×1920, 30 fps. Ids are DMM<NNN>; never reuse or rename one.
 */
export const DailyCompositions: React.FC = () => (
	<>
		<Composition id="DMM001" component={DMM001} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, music: true, sfx: true}} />
		<Composition id="DMM002" component={DMM002} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM003" component={DMM003} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM004" component={DMM004} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM005" component={DMM005} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM006" component={DMM006} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM007" component={DMM007} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM008" component={DMM008} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM009" component={DMM009} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM010" component={DMM010} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM011" component={DMM011} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM012" component={DMM012} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM013" component={DMM013} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM014" component={DMM014} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM015" component={DMM015} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM016" component={DMM016} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM017" component={DMM017} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM018" component={DMM018} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		<Composition id="DMM019" component={DMM019} width={dmm.width} height={dmm.height} fps={dmm.fps} durationInFrames={dmm.durationInFrames} defaultProps={{showSafeZones: false, audio: true}} />
		{/* @dmm-compositions (add new episodes above this line) */}
	</>
);
