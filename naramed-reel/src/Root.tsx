import {Composition} from 'remotion';
import {Reel} from './Reel';
export const FPS = 30;
export const DURATION = 1312; // 43.73 s voiceover
export const RemotionRoot = () => (
  <Composition id="NaramedReel" component={Reel} width={1080} height={1920} fps={FPS} durationInFrames={DURATION} />
);
