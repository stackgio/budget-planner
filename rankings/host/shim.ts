// Lets the shared Marcus rig (video/src/story/components/Marcus.tsx) run outside Remotion.
export {Easing, interpolate, spring} from '../../video/node_modules/remotion/dist/esm/index.mjs';
export const clock = {frame: 0};
export const useCurrentFrame = () => clock.frame;
export const useVideoConfig = () => ({fps: 30, width: 1080, height: 1920, durationInFrames: 99999});
