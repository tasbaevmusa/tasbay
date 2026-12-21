import React from 'react';
import {P} from './theme';

/* ================= Flat eye (close-up) ================= */
export const FlatEye: React.FC<{blink?: number; red?: number; dry?: number; lookX?: number; lookY?: number; pupil?: number; tear?: number}> = ({
  blink = 0,
  red = 0,
  dry = 0,
  lookX = 0,
  lookY = 0,
  pupil = 1,
  tear = 1,
}) => {
  const up = -175 + blink * 340;
  const lo = 165 - blink * 10;
  const open = `M -280 0 Q 0 ${up} 280 0 Q 0 ${lo} -280 0 Z`;
  const upper = `M -280 0 Q 0 ${up} 280 0`;
  const lashes = [0.55, 0.63, 0.71, 0.79, 0.86, 0.92].map((t, i) => {
    const x = (1 - t) * (1 - t) * -280 + 2 * (1 - t) * t * 0 + t * t * 280;
    const y = 2 * (1 - t) * t * up;
    const l = 26 + i * 5;
    return <line key={i} x1={x} y1={y} x2={x + 10 + i * 4} y2={y - l * (1 - blink)} stroke={P.hair} strokeWidth={9} strokeLinecap="round" />;
  });
  return (
    <g>
      <defs>
        <clipPath id="feClip">
          <path d={open} />
        </clipPath>
      </defs>
      <g clipPath="url(#feClip)">
        <rect x={-300} y={-200} width={600} height={400} fill={red > 0.3 ? '#FBE3E1' : P.white} />
        {[
          'M -270 -10 q 60 10 90 -10 t 60 10',
          'M -260 30 q 50 -10 100 15',
          'M 270 -5 q -60 15 -100 -5 t -50 15',
          'M 260 40 q -60 -15 -110 10',
          'M -250 -40 q 40 0 70 -25',
          'M 250 -45 q -40 5 -80 -20',
        ].map((d, i) => (
          <path key={i} d={d} stroke={P.red} strokeWidth={5} fill="none" strokeLinecap="round" opacity={red} />
        ))}
        <g transform={`translate(${lookX} ${lookY})`}>
          <circle r={98} fill={P.teal} />
          {Array.from({length: 16}, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 48} y1={Math.sin(a) * 48} x2={Math.cos(a) * 84} y2={Math.sin(a) * 84} stroke="#25B0B6" strokeWidth={7} strokeLinecap="round" />;
          })}
          <circle r={92} fill="none" stroke={P.tealD} strokeWidth={14} />
          <circle r={42 * pupil} fill={P.hair} />
          <circle cx={-30} cy={-32} r={17} fill="#fff" />
          <circle cx={28} cy={26} r={7} fill="#fff" opacity={0.8} />
        </g>
        {/* lid shadow */}
        <path d={`M -300 -200 L 300 -200 L 300 0 L 280 0 Q 0 ${up + 70} -280 0 L -300 0 Z`} fill="#1C1D22" opacity={0.12} />
        {/* tear film */}
        <path d={`M -280 0 Q 0 ${lo + 20} 280 0 Q 0 ${lo - 70} -280 0 Z`} fill="#9BE3F0" opacity={0.55 * tear} />
        <path d={`M -200 -40 Q 0 ${up + 40} 200 -40`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6 * tear} />
        {/* dry cracks */}
        {[
          [-150, 40],
          [140, 50],
          [-60, 95],
          [70, -70],
          [-130, -60],
        ].map(([x, y], i) => (
          <path key={i} d={`M ${x} ${y} l 18 -10 l 8 16 l 20 -8 l 6 14`} stroke="#E8B4A8" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={dry} />
        ))}
      </g>
      <path d={upper} stroke={P.hair} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M -280 0 Q 0 ${lo} 280 0`} stroke={P.skinSh} strokeWidth={8} fill="none" />
      {lashes}
    </g>
  );
};

/* ================= Flat phone ================= */
export const FlatPhone: React.FC<{w?: number; screen?: boolean; scroll?: number; children?: React.ReactNode}> = ({w = 200, screen = true, scroll = 0, children}) => {
  const h = w * 2;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill={P.phone} />
      {screen && (
        <>
          <rect x={-w / 2 + w * 0.06} y={-h / 2 + w * 0.06} width={w * 0.88} height={h - w * 0.12} rx={w * 0.11} fill={P.screen} />
          <clipPath id={`scr${w}`}>
            <rect x={-w / 2 + w * 0.06} y={-h / 2 + w * 0.06} width={w * 0.88} height={h - w * 0.12} rx={w * 0.11} />
          </clipPath>
          <g clipPath={`url(#scr${w})`}>
            {children ??
              Array.from({length: 8}, (_, i) => {
                const y = -h / 2 + w * 0.3 + i * w * 0.55 - (scroll % (w * 0.55 * 3));
                return (
                  <g key={i}>
                    <rect x={-w * 0.36} y={y} width={w * 0.72} height={w * 0.32} rx={w * 0.05} fill={i % 2 ? '#9FD3EA' : '#BCE3F2'} />
                    <rect x={-w * 0.36} y={y + w * 0.37} width={w * 0.48} height={w * 0.05} rx={w * 0.025} fill="#9FBFD0" />
                  </g>
                );
              })}
          </g>
          <rect x={-w * 0.14} y={-h / 2 + w * 0.1} width={w * 0.28} height={w * 0.07} rx={w * 0.035} fill={P.phone} />
        </>
      )}
    </g>
  );
};

/* ================= Flat person (faces left) ================= */
export type PersonProps = {
  tilt?: number; // head rotation deg (negative = down toward phone)
  blink?: number;
  tired?: number;
  red?: number;
  lookX?: number;
  lookY?: number;
  thumb?: number;
  phone?: boolean;
  beam?: number;
  coat?: boolean;
  bun?: boolean;
  smile?: number;
  armsDown?: boolean;
  shirt?: string;
};

const SmallEye: React.FC<{x: number; s: number; blink: number; tired: number; red: number; lookX: number; lookY: number}> = ({x, s, blink, tired, red, lookX, lookY}) => {
  const open = Math.max(0.05, 1 - blink) * (1 - tired * 0.45);
  return (
    <g transform={`translate(${x} 8) scale(${s} 1)`}>
      <ellipse rx={14} ry={10 * open} fill={red > 0.2 ? '#F9C9C4' : '#fff'} />
      {open > 0.2 && <circle cx={lookX} cy={lookY} r={6.5 * Math.min(1, open * 1.3)} fill={P.hair} />}
      <path d={`M -19 ${-12 * open + 1} Q 0 ${-17 * open} 19 ${-12 * open + 1}`} stroke={P.hair} strokeWidth={5} fill="none" strokeLinecap="round" />
      {tired > 0.1 && <path d="M -16 20 Q 0 27 16 20" stroke="#B9695A" strokeWidth={4} fill="none" opacity={tired} strokeLinecap="round" />}
      {red > 0.2 && <path d="M -14 2 l 6 -3 M 10 3 l 5 -4" stroke={P.red} strokeWidth={2.5} opacity={red} />}
    </g>
  );
};

export const Person: React.FC<PersonProps> = ({
  tilt = -8,
  blink = 0,
  tired = 0,
  red = 0,
  lookX = -6,
  lookY = 4,
  thumb = 0,
  phone = true,
  beam = 1,
  coat = false,
  bun = false,
  smile = 0.5,
  armsDown = false,
  shirt = P.shirt,
}) => {
  const browL = tired * 4;
  return (
    <g>
      {/* body */}
      <path d="M -215 70 C -195 0 -100 -22 0 -18 C 100 -22 195 10 220 75 L 250 560 L -250 560 Z" fill={coat ? '#EEF2F5' : shirt} />
      <path d="M 60 -15 C 140 -10 200 15 220 75 L 250 560 L 120 560 Z" fill={coat ? '#D3DCE3' : P.shirtSh} opacity={0.9} />
      {coat && (
        <>
          <path d="M -60 -15 L 0 120 L 60 -15 Z" fill={P.teal} />
          <path d="M -60 -15 L -10 160 L -40 560" stroke="#C3CED7" strokeWidth={6} fill="none" />
          <rect x={60} y={150} width={60} height={70} rx={8} fill="#D3DCE3" />
        </>
      )}
      {/* neck */}
      <rect x={-32} y={-95} width={64} height={100} rx={20} fill={P.skin} />
      <path d="M -32 -60 Q 0 -30 32 -60 L 32 -20 L -32 -20 Z" fill={P.skinSh} />
      {!coat && <path d="M -46 -16 Q 0 40 46 -16 Z" fill={P.skin} />}
      {/* arms */}
      {armsDown ? (
        <>
          <path d="M -190 70 Q -225 300 -175 520" stroke={coat ? '#DCE4EA' : P.shirtSh} strokeWidth={74} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M -185 70 Q -215 280 -130 330 L -230 170" stroke={coat ? '#DCE4EA' : P.shirtSh} strokeWidth={72} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {phone && (
            <g transform="translate(-262 120) rotate(-28)">
              <FlatPhone w={86} screen={false} />
              <circle cx={-20} cy={-62} r={7} fill="#3A3F4A" />
            </g>
          )}
          <ellipse cx={-238} cy={170} rx={38} ry={32} fill={P.skin} />
          <path d="M 140 70 Q 120 330 10 330 L -205 205" stroke={coat ? '#EEF2F5' : shirt} strokeWidth={76} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={-214} cy={198} rx={40} ry={33} fill={P.skin} />
          <ellipse cx={-250 + thumb * 8} cy={150 - thumb * 14} rx={13} ry={22} fill={P.skinSh} transform={`rotate(-30 ${-250 + thumb * 8} ${150 - thumb * 14})`} />
        </>
      )}
      {/* head */}
      <g transform={`translate(-10 -190) rotate(${tilt} 0 100)`}>
        {bun && <circle cx={60} cy={-140} r={52} fill={P.hair} />}
        <ellipse cx={22} cy={-30} rx={128} ry={122} fill={P.hair} />
        <ellipse cx={88} cy={14} rx={22} ry={32} fill={P.skin} />
        <ellipse cx={90} cy={16} rx={10} ry={16} fill={P.skinSh} />
        <ellipse cx={-12} cy={18} rx={100} ry={120} fill={P.skin} />
        <path d="M 40 100 Q 70 70 80 20 L 86 60 Q 70 120 30 130 Z" fill={P.skinSh} opacity={0.6} />
        <path d="M -118 -20 C -125 -125 -20 -165 75 -130 C 45 -108 10 -95 -35 -88 C -70 -84 -100 -60 -118 -20 Z" fill={P.hair} />
        <path d="M 60 -120 C 110 -90 112 -30 100 0 L 82 -10 C 88 -60 70 -95 40 -110 Z" fill={P.hair} />
        {/* brows */}
        <path d={`M -100 ${-30 + browL * 0.3} L -62 ${-36 - browL}`} stroke={P.hair} strokeWidth={5} strokeLinecap="round" />
        <path d={`M -38 ${-36 - browL} L 12 ${-30 + browL * 0.3}`} stroke={P.hair} strokeWidth={5} strokeLinecap="round" />
        <SmallEye x={-80} s={0.82} blink={blink} tired={tired} red={red} lookX={lookX} lookY={lookY} />
        <SmallEye x={-12} s={1} blink={blink} tired={tired} red={red} lookX={lookX} lookY={lookY} />
        {/* nose */}
        <path d="M -102 30 Q -122 58 -98 66" stroke={P.skinSh} strokeWidth={7} fill="none" strokeLinecap="round" />
        {/* mouth */}
        <path d={`M -88 92 Q -62 ${92 + (smile - 0.3) * 6} -38 90`} stroke="#8E5444" strokeWidth={4} opacity={0.7} fill="none" strokeLinecap="round" />
        {/* screen light on face */}
        {phone && !armsDown && <path d="M -112 -60 L -40 -60 L -40 130 L -112 130 Z" fill={P.screen} opacity={0.18 * beam} />}
      </g>
      {/* beam phone -> face */}
      {phone && !armsDown && <polygon points="-275,70 -232,150 -80,-120 -150,-250" fill="#D6EEF8" opacity={0.13 * beam} />}
    </g>
  );
};

/* ================= Props ================= */
export const WallClock: React.FC<{t: number; r?: number}> = ({t, r = 70}) => (
  <g>
    <circle r={r} fill={P.white} stroke={P.hair} strokeWidth={10} />
    {Array.from({length: 12}, (_, i) => (
      <line key={i} x1={0} y1={-r + 12} x2={0} y2={-r + 22} stroke={P.hair} strokeWidth={4} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={P.hair} strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.75} stroke={P.red} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 360})`} />
    <circle r={7} fill={P.hair} />
  </g>
);

export const Stopwatch: React.FC<{p: number; r?: number}> = ({p, r = 70}) => (
  <g>
    <rect x={-14} y={-r - 26} width={28} height={20} rx={5} fill={P.yel} />
    <circle r={r} fill={P.white} stroke={P.yel} strokeWidth={12} />
    <path d={`M 0 0 L 0 ${-r + 14} A ${r - 14} ${r - 14} 0 ${p > 0.5 ? 1 : 0} 1 ${Math.sin(p * Math.PI * 2) * (r - 14)} ${-Math.cos(p * Math.PI * 2) * (r - 14)} Z`} fill={P.teal} />
    <circle r={8} fill={P.hair} />
  </g>
);

export const Tree: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={0} width={20} height={70} fill="#6B4F3A" />
    <circle cx={0} cy={-30} r={60} fill="#3BAA6E" />
    <circle cx={-38} cy={0} r={38} fill="#3BAA6E" />
    <circle cx={38} cy={-4} r={40} fill="#2F9460" />
  </g>
);

export const Lightning: React.FC<{s?: number; o?: number}> = ({s = 1, o = 1}) => (
  <path transform={`scale(${s})`} d="M 0 -50 L -24 6 L -2 6 L -14 52 L 26 -12 L 4 -12 L 16 -50 Z" fill={P.yel} opacity={o} />
);
