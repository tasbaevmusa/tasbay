import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Background} from './Parts';
import {Scene1, Scene2, Scene3} from './Scenes1';
import {Scene4, Scene5, Scene6, Scene7} from './Scenes2';
import {Subtitles} from './Subtitles';
import {SceneShell} from './ui';

// [from, to] in frames (30 fps), overlapping for cross transitions
const S = {
  s1: [0, 120],
  s2: [110, 302],
  s3: [292, 556],
  s4: [546, 730],
  s5: [720, 992],
  s6: [982, 1152],
  s7: [1142, 1312],
};

const Seg: React.FC<{r: number[]; children: (offset: number) => React.ReactNode; inT?: number; outT?: number; last?: boolean}> = ({r, children, inT, outT, last}) => (
  <Sequence from={r[0]} durationInFrames={r[1] - r[0]}>
    <SceneShell dur={last ? 99999 : r[1] - r[0]} inT={inT} outT={outT}>
      {children(r[0])}
    </SceneShell>
  </Sequence>
);

export const Reel: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#fff'}}>
    <Background />
    <Seg r={S.s1} inT={1}>{() => <Scene1 />}</Seg>
    <Seg r={S.s2} outT={6}>{(o) => <Scene2 offset={o} />}</Seg>
    <Seg r={S.s3} inT={10}>{(o) => <Scene3 offset={o} />}</Seg>
    <Seg r={S.s4}>{(o) => <Scene4 offset={o} />}</Seg>
    <Seg r={S.s5}>{(o) => <Scene5 offset={o} />}</Seg>
    <Seg r={S.s6}>{(o) => <Scene6 offset={o} />}</Seg>
    <Seg r={S.s7} last>{(o) => <Scene7 offset={o} />}</Seg>
    <Subtitles />
    <Audio src={staticFile('voice.mp3')} />
  </AbsoluteFill>
);
