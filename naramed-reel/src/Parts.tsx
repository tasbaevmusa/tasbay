import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C, FONT} from './ui';

/** 3D smartphone with a glowing, scrolling feed. */
export const Phone: React.FC<{w?: number; rotY?: number; rotX?: number; rotZ?: number; glow?: number; blurScreen?: number}> = ({
  w = 380,
  rotY = -18,
  rotX = 6,
  rotZ = 0,
  glow = 1,
  blurScreen = 0,
}) => {
  const f = useCurrentFrame();
  const h = w * 2.05;
  const scroll = (f * 3) % 260;
  return (
    <div style={{perspective: 1800, width: w, height: h}}>
      <div
        style={{
          width: w,
          height: h,
          borderRadius: w * 0.17,
          background: 'linear-gradient(135deg, #E9EEF3 0%, #9AA8B6 35%, #F4F7FA 55%, #7E8C9A 100%)',
          padding: w * 0.03,
          boxSizing: 'border-box',
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
          boxShadow: `0 60px 90px rgba(11,37,69,0.28), 0 0 ${120 * glow}px rgba(30,111,217,${0.35 * glow})`,
          position: 'relative',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: w * 0.145,
            background: '#06121F',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(170deg, #2C7BE5 0%, #12B5C1 55%, #0B4F8A 100%)',
              filter: blurScreen ? `blur(${blurScreen}px)` : undefined,
            }}
          >
            <div style={{position: 'absolute', left: 0, right: 0, top: -scroll, padding: w * 0.07}}>
              {Array.from({length: 9}, (_, i) => (
                <div key={i} style={{marginTop: w * 0.06}}>
                  <div style={{height: w * 0.55, borderRadius: w * 0.06, background: `rgba(255,255,255,${0.16 + (i % 3) * 0.06})`}} />
                  <div style={{height: w * 0.035, width: '70%', marginTop: w * 0.04, borderRadius: 99, background: 'rgba(255,255,255,0.55)'}} />
                  <div style={{height: w * 0.035, width: '45%', marginTop: w * 0.025, borderRadius: 99, background: 'rgba(255,255,255,0.3)'}} />
                </div>
              ))}
            </div>
          </div>
          <div style={{position: 'absolute', top: w * 0.04, left: '50%', width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: 99, background: '#000'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 38%)'}} />
        </div>
      </div>
    </div>
  );
};

/** Global premium background: white, soft blue/teal light blobs, dot grid, bokeh. */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const blob = (x: number, y: number, r: number, color: string, ph: number) => (
    <div
      style={{
        position: 'absolute',
        left: x + Math.sin(t * 0.5 + ph) * 60 - r,
        top: y + Math.cos(t * 0.4 + ph) * 80 - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, rgba(255,255,255,0) 70%)`,
      }}
    />
  );
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #FFFFFF 0%, ${C.bg} 55%, #EAF5F9 100%)`, overflow: 'hidden'}}>
      {blob(150, 300, 520, 'rgba(95,212,222,0.30)', 0)}
      {blob(950, 900, 600, 'rgba(30,111,217,0.18)', 2)}
      {blob(300, 1650, 560, 'rgba(18,181,193,0.20)', 4)}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(22,50,79,0.09) 1.6px, transparent 1.6px)',
          backgroundSize: '44px 44px',
          backgroundPosition: `0 ${-(f * 0.4) % 44}px`,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }}
      />
      {Array.from({length: 16}, (_, i) => {
        const x = random(`px${i}`) * 1080;
        const y = (random(`py${i}`) * 2100 - f * (0.6 + random(`ps${i}`) * 1.2)) % 2100;
        const s = 6 + random(`pr${i}`) * 18;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y < -50 ? y + 2100 : y,
              width: s,
              height: s,
              borderRadius: '50%',
              background: i % 2 ? 'rgba(18,181,193,0.25)' : 'rgba(30,111,217,0.18)',
              filter: 'blur(2px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Clock ring icon */
export const ClockIcon: React.FC<{p: number; size?: number}> = ({p, size = 150}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120">
    <circle r="50" fill="none" stroke="#DCEFF5" strokeWidth="9" />
    <circle r="50" fill="none" stroke="url(#gClock)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${p * 314} 400`} transform="rotate(-90)" />
    <defs>
      <linearGradient id="gClock" x1="0" x2="1">
        <stop offset="0" stopColor={C.blue} />
        <stop offset="1" stopColor={C.teal} />
      </linearGradient>
    </defs>
    <line x1="0" y1="0" x2="0" y2="-30" stroke={C.navy} strokeWidth="6" strokeLinecap="round" transform={`rotate(${p * 360})`} />
    <line x1="0" y1="0" x2="20" y2="0" stroke={C.navy} strokeWidth="6" strokeLinecap="round" transform={`rotate(${p * 30})`} />
    <circle r="6" fill={C.teal} />
  </svg>
);

export const StopwatchIcon: React.FC<{p: number; size?: number}> = ({p, size = 150}) => (
  <svg width={size} height={size} viewBox="-60 -66 120 126">
    <rect x="-10" y="-64" width="20" height="10" rx="3" fill={C.navy} />
    <circle r="48" cy="4" fill="#fff" stroke={C.navy} strokeWidth="7" />
    <path d={`M 0 4 L 0 -36 A 40 40 0 ${p > 0.5 ? 1 : 0} 1 ${Math.sin(p * Math.PI * 2) * 40} ${4 - Math.cos(p * Math.PI * 2) * 40} Z`} fill={C.teal} opacity="0.85" />
    <circle r="5" cy="4" fill={C.navy} />
  </svg>
);

export const DistanceIcon: React.FC<{p: number; size?: number}> = ({p, size = 150}) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <ellipse cx="18" cy="60" rx="14" ry="9" fill="none" stroke={C.navy} strokeWidth="5" />
    <circle cx="18" cy="60" r="4.5" fill={C.navy} />
    <line x1="36" y1="60" x2={36 + p * 50} y2="60" stroke={C.teal} strokeWidth="5" strokeDasharray="6 6" />
    <path d={`M ${30 + p * 56} 52 l 9 8 l -9 8`} fill="none" stroke={C.teal} strokeWidth="5" strokeLinecap="round" opacity={p} />
    <g opacity={p} transform={`translate(102 60) scale(${0.6 + 0.4 * p})`}>
      <path d="M 0 -30 L 14 -4 L 7 -4 L 16 12 L -16 12 L -7 -4 L -14 -4 Z" fill={C.teal} />
      <rect x="-3" y="12" width="6" height="12" fill={C.navy} />
    </g>
  </svg>
);

export const Label: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 700, color: C.navy, ...style}}>{children}</div>
);

export const useT = () => useCurrentFrame() / 30;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const pulse = (f: number, period = 30) => (Math.sin((f / period) * Math.PI * 2) + 1) / 2;
export {interpolate};
