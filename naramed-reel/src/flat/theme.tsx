import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import '@fontsource/oswald/700.css';
import '@fontsource/bad-script/400.css';

export const P = {
  bg: '#2B2F38',
  bg2: '#23262D',
  bg3: '#353A45',
  beam: 'rgba(255,255,255,0.07)',
  skin: '#F2A07B',
  skinSh: '#D9835F',
  hair: '#1C1D22',
  shirt: '#3F8FD8',
  shirtSh: '#2F74B5',
  phone: '#15171C',
  screen: '#D6EEF8',
  yel: '#FFE11A',
  teal: '#2EC4C9',
  tealD: '#1B8E96',
  red: '#F0545A',
  white: '#F4F6F8',
  wood: '#4A4F5C',
};

export const BIG = "'Oswald', 'DejaVu Sans Condensed', sans-serif";
export const SCRIPT = "'Bad Script', cursive";
export const SANS = "'Inter', 'DejaVu Sans', sans-serif";

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeIO = Easing.bezier(0.65, 0, 0.35, 1);
export const sec = (t: number) => Math.round(t * 30);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e = ease) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing: e});

export const useG = (offset: number) => useCurrentFrame() + offset;

export const useSpr = (startFrame: number, cfg: Record<string, number> = {}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - startFrame, fps, config: {damping: 12, stiffness: 140, mass: 0.7, ...cfg}});
};

/** Handwritten line (white) revealed left-to-right. */
export const Script: React.FC<{text: string; start: number; size?: number; style?: React.CSSProperties}> = ({text, start, size = 54, style}) => {
  const f = useCurrentFrame();
  const p = ramp(f, start, start + Math.max(10, text.length * 0.9), 0, 1, Easing.linear);
  const o = ramp(f, start, start + 4);
  return (
    <div
      style={{
        fontFamily: SCRIPT,
        fontSize: size,
        color: '#fff',
        textAlign: 'center',
        lineHeight: 1.15,
        opacity: o,
        clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`,
        textShadow: '0 3px 0 rgba(0,0,0,0.35)',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Big condensed yellow caps with pop-in and ghost echo, like the reference. */
export const Big: React.FC<{text: string; start: number; size?: number; color?: string; style?: React.CSSProperties; echo?: boolean; out?: number}> = ({
  text,
  start,
  size = 150,
  color = P.yel,
  style,
  echo = false,
  out,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 11, stiffness: 170, mass: 0.6}});
  const o = ramp(f, start, start + 3) * (out !== undefined ? 1 - ramp(f, out, out + 5) : 1);
  const base: React.CSSProperties = {
    fontFamily: BIG,
    fontWeight: 700,
    fontSize: size,
    lineHeight: 0.98,
    letterSpacing: -size * 0.01,
    textTransform: 'uppercase',
    textAlign: 'center',
    color,
    whiteSpace: 'pre-line',
  };
  return (
    <div style={{position: 'relative', opacity: o, ...style}}>
      {echo && (
        <div
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            right: 0,
            top: size * 0.98 * text.split('\n').length + 24,
            opacity: 0.13 * s,
            filter: 'blur(4px)',
          }}
        >
          {text}
        </div>
      )}
      <div
        style={{
          ...base,
          position: 'relative',
          transform: `scale(${1.35 - 0.35 * s})`,
          filter: s < 0.9 ? `blur(${(0.9 - s) * 14}px)` : undefined,
          textShadow: `0 6px 0 rgba(0,0,0,0.28), 0 0 40px ${color === P.yel ? 'rgba(255,225,26,0.35)' : 'rgba(255,255,255,0.2)'}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Shows the most recently started big word, replacing the previous (kinetic swap). */
export const BigSwap: React.FC<{items: {t: string; at: number; color?: string}[]; size?: number; style?: React.CSSProperties; echo?: boolean}> = ({items, size, style, echo}) => {
  const f = useCurrentFrame();
  let idx = -1;
  items.forEach((it, i) => {
    if (f >= it.at) idx = i;
  });
  if (idx < 0) return null;
  const it = items[idx];
  return <Big key={idx} text={it.t} start={it.at} size={size} color={it.color} style={style} echo={echo} />;
};
