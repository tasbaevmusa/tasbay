import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';

export const P = {
  bg: '#0F1B2D',
  bg2: '#0B1524',
  bg3: '#1A2A40',
  beam: 'rgba(255,255,255,0.05)',
  skin: '#D8A68E',
  skinSh: '#B8846D',
  hair: '#3B2C26',
  shirt: '#3A5878',
  shirtSh: '#2D4762',
  phone: '#0B111B',
  screen: '#CFE6F2',
  yel: '#2FC6D3',
  teal: '#2FC6D3',
  tealD: '#1A8F9A',
  red: '#E5585D',
  white: '#F2F5F8',
  wood: '#22344B',
};

export const BIG = "'Montserrat', 'Inter', sans-serif";
export const SCRIPT = "'Montserrat', 'Inter', sans-serif";
export const SANS = "'Montserrat', 'Inter', sans-serif";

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
        fontWeight: 600,
        fontSize: size * 0.62,
        letterSpacing: size * 0.06,
        textTransform: 'uppercase',
        color: P.teal,
        textAlign: 'center',
        lineHeight: 1.3,
        marginBottom: 14,
        opacity: o,
        clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`,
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
  color = '#FFFFFF',
  style,
  echo = false,
  out,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 20, stiffness: 120, mass: 0.8}});
  const o = ramp(f, start, start + 3) * (out !== undefined ? 1 - ramp(f, out, out + 5) : 1);
  const base: React.CSSProperties = {
    fontFamily: BIG,
    fontWeight: 800,
    fontSize: size * 0.72,
    lineHeight: 1.08,
    letterSpacing: -size * 0.005,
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
          transform: `translateY(${(1 - s) * 40}px)`,
          filter: s < 0.9 ? `blur(${(0.9 - s) * 8}px)` : undefined,
          textShadow: '0 4px 24px rgba(0,0,0,0.35)',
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
