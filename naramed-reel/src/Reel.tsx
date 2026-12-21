import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F1, F2, F3, F4, F5, F6, F7} from './flat/Scenes';
import {Subtitles} from './Subtitles';
import {P, clamp} from './flat/theme';

// [from, to] frames at 30 fps (voice-synced), small overlaps for transitions
const S: [number, number][] = [
  [0, 116],
  [112, 302],
  [296, 556],
  [550, 730],
  [724, 992],
  [986, 1152],
  [1146, 1312],
];

/** Reference-style transition: quick zoom-punch + fade */
const Shell: React.FC<{dur: number; first?: boolean; last?: boolean; children: React.ReactNode}> = ({dur, first, last, children}) => {
  const f = useCurrentFrame();
  const inP = first ? 1 : interpolate(f, [0, 6], [0, 1], clamp);
  const outP = last ? 0 : interpolate(f, [dur - 6, dur], [0, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: inP * (1 - outP), transform: `scale(${1 + (1 - inP) * 0.12 + outP * 0.08})`}}>{children}</AbsoluteFill>
  );
};

const scenes = [F1, F2, F3, F4, F5, F6, F7] as React.FC<{o: number}>[];

export const Reel: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: P.bg}}>
    {scenes.map((Sc, i) => (
      <Sequence key={i} from={S[i][0]} durationInFrames={S[i][1] - S[i][0]}>
        <Shell dur={S[i][1] - S[i][0]} first={i === 0} last={i === scenes.length - 1}>
          <Sc o={S[i][0]} />
        </Shell>
      </Sequence>
    ))}
    <Subtitles />
    <Audio src={staticFile('voice.mp3')} />
  </AbsoluteFill>
);
