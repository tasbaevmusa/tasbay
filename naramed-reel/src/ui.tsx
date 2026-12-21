import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  bg: '#F6FAFC',
  navy: '#0B2545',
  ink: '#16324F',
  blue: '#1E6FD9',
  teal: '#12B5C1',
  aqua: '#5FD4DE',
  soft: '#E6F4F8',
  red: '#E5484D',
};

export const FONT = "'Inter', 'Inter Display', 'DejaVu Sans', sans-serif";

export const sec = (t: number) => Math.round(t * 30);

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e = ease) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing: e});

export const useSpring = (delay: number, cfg: {damping?: number; mass?: number; stiffness?: number} = {}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 14, mass: 0.8, stiffness: 120, ...cfg}});
};

/** Scene wrapper with premium in/out transitions (zoom + blur + fade). */
export const SceneShell: React.FC<{dur: number; children: React.ReactNode; inT?: number; outT?: number; zoom?: number}> = ({
  dur,
  children,
  inT = 14,
  outT = 14,
  zoom = 0.06,
}) => {
  const f = useCurrentFrame();
  const inP = ramp(f, 0, inT);
  const outP = ramp(f, dur - outT, dur, 0, 1, easeInOut);
  const opacity = Math.min(inP, 1 - outP);
  const scale = 1 + (1 - inP) * zoom - outP * 0 + outP * zoom * 1.4;
  const blur = (1 - inP) * 18 + outP * 22;
  // slow continuous "camera" push-in
  const drift = interpolate(f, [0, dur], [1, 1.035]);
  return (
    <AbsoluteFill style={{opacity, transform: `scale(${scale * drift})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

/** Kinetic headline: words rise in one by one with blur. */
export const Kinetic: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  size?: number;
  color?: string;
  highlight?: string[];
  weight?: number;
  align?: 'center' | 'left';
  style?: React.CSSProperties;
}> = ({text, start, stagger = 4, size = 96, color = C.navy, highlight = [], weight = 800, align = 'center', style}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.08,
        letterSpacing: -size * 0.025,
        color,
        textAlign: align,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: `0 ${size * 0.26}px`,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const p = ramp(f, start + i * stagger, start + i * stagger + 16);
        const hl = highlight.some((h) => w.toLowerCase().startsWith(h.toLowerCase()));
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${(1 - p) * size * 0.6}px) scale(${0.9 + p * 0.1})`,
              filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
              ...(hl
                ? {
                    background: `linear-gradient(100deg, ${C.blue}, ${C.teal})`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }
                : {}),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Glass pill label */
export const Pill: React.FC<{children: React.ReactNode; p: number; style?: React.CSSProperties; tone?: 'teal' | 'red' | 'white'}> = ({
  children,
  p,
  style,
  tone = 'white',
}) => {
  const bg =
    tone === 'teal'
      ? `linear-gradient(120deg, ${C.blue}, ${C.teal})`
      : tone === 'red'
        ? 'linear-gradient(120deg, #F0656A, #E5484D)'
        : 'rgba(255,255,255,0.82)';
  return (
    <div
      style={{
        position: 'absolute',
        padding: '20px 34px',
        borderRadius: 999,
        background: bg,
        color: tone === 'white' ? C.navy : '#fff',
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 42,
        boxShadow: '0 18px 40px rgba(16,60,110,0.16), inset 0 1px 0 rgba(255,255,255,0.8)',
        border: tone === 'white' ? '1.5px solid rgba(255,255,255,0.9)' : 'none',
        backdropFilter: 'blur(12px)',
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
