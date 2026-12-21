import React from 'react';
import {random} from 'remotion';

/** Iris artwork centred at (0,0), radius ~150. Shared by close-up eye and 3D eyeball. */
export const Iris: React.FC<{id: string; pupil?: number; r?: number}> = ({id, pupil = 1, r = 150}) => {
  const fibres = Array.from({length: 150}, (_, i) => {
    const a = (i / 150) * Math.PI * 2 + random(`a${i}`) * 0.04;
    const r0 = r * (0.36 + random(`r0${i}`) * 0.08);
    const r1 = r * (0.78 + random(`r1${i}`) * 0.18);
    const bend = (random(`b${i}`) - 0.5) * 0.12;
    const light = i % 3 !== 0;
    return (
      <path
        key={i}
        d={`M ${Math.cos(a) * r0} ${Math.sin(a) * r0} Q ${Math.cos(a + bend) * (r0 + r1) * 0.5} ${Math.sin(a + bend) * (r0 + r1) * 0.5} ${Math.cos(a) * r1} ${Math.sin(a) * r1}`}
        stroke={light ? `rgba(170,232,240,${0.18 + random(`o${i}`) * 0.3})` : `rgba(6,36,54,${0.25 + random(`o${i}`) * 0.3})`}
        strokeWidth={1 + random(`w${i}`) * 2.4}
        fill="none"
        strokeLinecap="round"
      />
    );
  });
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-iris`}>
          <stop offset="0.3" stopColor="#5B4A25" />
          <stop offset="0.42" stopColor="#7A7A3E" />
          <stop offset="0.52" stopColor="#3C93AA" />
          <stop offset="0.8" stopColor="#1E6A86" />
          <stop offset="0.95" stopColor="#0F3A52" />
          <stop offset="1" stopColor="#0A2536" />
        </radialGradient>
        <radialGradient id={`${id}-pupil`}>
          <stop offset="0.8" stopColor="#050A0E" />
          <stop offset="1" stopColor="#050A0E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#${id}-iris)`} />
      {fibres}
      <circle r={r * 0.97} fill="none" stroke="#071C29" strokeWidth={r * 0.09} opacity={0.75} />
      <circle r={r * 0.43 * pupil} fill={`url(#${id}-pupil)`} />
      <circle r={r * 0.39 * pupil} fill="#03070A" />
    </g>
  );
};

const qPoint = (p0: number[], c: number[], p1: number[], t: number) => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1],
];
const qTangent = (p0: number[], c: number[], p1: number[], t: number) => [
  2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]),
  2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]),
];

/**
 * Photoreal-ish close-up of a human eye.
 * blink 0 = open, 1 = closed. dryness / redness 0..1.
 */
export const Eye: React.FC<{
  id: string;
  width: number;
  blink?: number;
  dryness?: number;
  redness?: number;
  lookX?: number;
  lookY?: number;
  pupil?: number;
  screenGlow?: number;
}> = ({id, width, blink = 0, dryness = 0, redness = 0, lookX = 0, lookY = 0, pupil = 1, screenGlow = 0.6}) => {
  const L = [110, 318];
  const R = [890, 300];
  const upC = [520, 40 + blink * 500];
  const loC = [500, 545 - blink * 20];
  const opening = `M ${L[0]} ${L[1]} Q ${upC[0]} ${upC[1]} ${R[0]} ${R[1]} Q ${loC[0]} ${loC[1]} ${L[0]} ${L[1]} Z`;
  const upper = `M ${L[0]} ${L[1]} Q ${upC[0]} ${upC[1]} ${R[0]} ${R[1]}`;
  const lower = `M ${L[0]} ${L[1]} Q ${loC[0]} ${loC[1]} ${R[0]} ${R[1]}`;

  const lashes = Array.from({length: 46}, (_, i) => {
    const t = 0.06 + (i / 45) * 0.9;
    const [x, y] = qPoint(L, upC, R, t);
    const [tx, ty] = qTangent(L, upC, R, t);
    const len = Math.hypot(tx, ty);
    let nx = ty / len;
    let ny = -tx / len;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const l = (38 + random(`l${i}`) * 34) * (1 - Math.abs(t - 0.55) * 0.9);
    const sweep = (t - 0.4) * 0.9 + 0.35;
    const ex = x + nx * l + sweep * l * 0.7;
    const ey = y + ny * l * (1 - blink * 1.7);
    return (
      <path
        key={i}
        d={`M ${x} ${y} Q ${x + nx * l * 0.6} ${y + ny * l * 0.6 * (1 - blink * 1.5)} ${ex} ${ey}`}
        stroke="#1A120E"
        strokeWidth={3.2 - random(`lw${i}`) * 1.2}
        fill="none"
        strokeLinecap="round"
      />
    );
  });
  const lowLashes = Array.from({length: 26}, (_, i) => {
    const t = 0.2 + (i / 25) * 0.72;
    const [x, y] = qPoint(L, loC, R, t);
    const l = 14 + random(`ll${i}`) * 14;
    return <path key={i} d={`M ${x} ${y + 3} q ${(t - 0.5) * 12 + 6} ${l * 0.6} ${(t - 0.5) * 20 + 10} ${l}`} stroke="#2A1D16" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.75} />;
  });

  const veins = Array.from({length: 14}, (_, i) => {
    const fromLeft = i % 2 === 0;
    const sx = fromLeft ? 150 + random(`vx${i}`) * 40 : 850 - random(`vx${i}`) * 40;
    const sy = 230 + random(`vy${i}`) * 160;
    const dir = fromLeft ? 1 : -1;
    const len = 120 + random(`vl${i}`) * 140;
    const d = `M ${sx} ${sy} q ${dir * len * 0.3} ${(random(`v1${i}`) - 0.5) * 60} ${dir * len * 0.55} ${(random(`v2${i}`) - 0.5) * 40} t ${dir * len * 0.45} ${(random(`v3${i}`) - 0.5) * 50}`;
    return <path key={i} d={d} stroke="#C0392B" strokeWidth={1 + random(`vw${i}`) * 2.2} fill="none" strokeLinecap="round" opacity={0.12 + redness * 0.7} />;
  });

  const ix = 500 + lookX;
  const iy = 300 + lookY;
  const h = width * 0.6;
  return (
    <svg width={width} height={h} viewBox="0 0 1000 600" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#C98E72" />
          <stop offset="0.3" stopColor="#E3B497" />
          <stop offset="0.62" stopColor="#EDC7AE" />
          <stop offset="1" stopColor="#EDC7AE" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-sclera`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor={redness > 0.4 ? '#FBEDEA' : '#F7F3F1'} />
          <stop offset="1" stopColor="#CFB1A9" />
        </radialGradient>
        <linearGradient id={`${id}-lidShadow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2016" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#3A2016" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-film`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.25" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={opening} />
        </clipPath>
        <filter id={`${id}-dry`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.86  0 0 0 0 0.72  0 0 0 0 0.66  0 0 0 2.4 -1.25" />
        </filter>
        <filter id={`${id}-soft`}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {/* skin + socket */}
      <ellipse cx="500" cy="300" rx="560" ry="360" fill={`url(#${id}-skin)`} />
      <path d={`M 60 300 Q 500 ${-130 + blink * 120} 950 280`} stroke="#B07A60" strokeWidth="10" fill="none" opacity="0.35" filter={`url(#${id}-soft)`} />
      <path d={`M 90 330 Q 500 ${-40 + blink * 300} 920 300`} stroke="#A26D55" strokeWidth="18" fill="none" opacity="0.28" filter={`url(#${id}-soft)`} />
      {/* eyeball */}
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="0" y="0" width="1000" height="600" fill={`url(#${id}-sclera)`} />
        {veins}
        <g transform={`translate(${ix} ${iy})`}>
          <Iris id={id} pupil={pupil} />
          {/* screen reflection */}
          <rect x="22" y="-92" width="46" height="74" rx="10" fill="#BFE9FF" opacity={0.55 * screenGlow + 0.15} transform="rotate(-8)" />
          <ellipse cx="-58" cy="-62" rx="26" ry="16" fill="#FFFFFF" opacity="0.9" transform="rotate(-25 -58 -62)" />
          <circle cx="-30" cy="58" r="7" fill="#FFFFFF" opacity="0.5" />
        </g>
        <rect x="0" y="0" width="1000" height="600" fill={`url(#${id}-lidShadow)`} />
        {/* tear film gloss */}
        <rect x="0" y="0" width="1000" height="600" fill={`url(#${id}-film)`} opacity={1 - dryness} />
        {/* dry patches */}
        <rect x="0" y="0" width="1000" height="600" filter={`url(#${id}-dry)`} opacity={dryness * 0.85} />
      </g>
      {/* tear meniscus along lower lid */}
      <path d={lower} stroke="#FFFFFF" strokeWidth="5" fill="none" opacity={0.75 * (1 - dryness)} transform="translate(0 -5)" />
      <path d={lower} stroke="#C9877A" strokeWidth="9" fill="none" opacity="0.7" transform="translate(0 4)" />
      {/* lid margin + lashes */}
      <path d={upper} stroke="#3A231A" strokeWidth="11" fill="none" strokeLinecap="round" />
      <ellipse cx="128" cy="316" rx="22" ry="14" fill="#E09A8E" opacity="0.9" />
      {lowLashes}
      {lashes}
    </svg>
  );
};

/** Stylised 3D eyeball (sphere with projected iris). yaw/pitch in radians. */
export const Eyeball3D: React.FC<{id: string; size: number; yaw: number; pitch: number}> = ({id, size, yaw, pitch}) => {
  const R = 240;
  const ix = Math.sin(yaw) * R * 0.86;
  const iy = Math.sin(pitch) * R * 0.86;
  const sx = Math.cos(yaw);
  const sy = Math.cos(pitch);
  const vis = Math.max(0, Math.cos(yaw) * Math.cos(pitch));
  return (
    <svg width={size} height={size} viewBox="-300 -300 600 600" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`${id}-ball`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#EEF3F6" />
          <stop offset="0.85" stopColor="#C4D3DD" />
          <stop offset="1" stopColor="#8EA5B5" />
        </radialGradient>
        <radialGradient id={`${id}-rim`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.86" stopColor="#5FD4DE" stopOpacity="0" />
          <stop offset="1" stopColor="#5FD4DE" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id={`${id}-cornea`} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-ballclip`}>
          <circle r={R} />
        </clipPath>
        <filter id={`${id}-sh`}>
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <ellipse cx="0" cy="285" rx="190" ry="26" fill="#0B2545" opacity="0.16" filter={`url(#${id}-sh)`} />
      <circle r={R} fill={`url(#${id}-ball)`} />
      <g clipPath={`url(#${id}-ballclip)`}>
        {Array.from({length: 9}, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <path
              key={i}
              d={`M ${Math.cos(a) * 238} ${Math.sin(a) * 238} q ${-Math.cos(a) * 40} ${-Math.sin(a) * 20 + 14} ${-Math.cos(a) * 80} ${-Math.sin(a) * 60}`}
              stroke="#D0534A"
              strokeWidth="2"
              fill="none"
              opacity="0.35"
            />
          );
        })}
        <g transform={`translate(${ix} ${iy}) scale(${sx} ${sy})`} opacity={vis > 0.05 ? 1 : 0}>
          <Iris id={id} r={108} />
          <circle r={118} fill={`url(#${id}-cornea)`} />
        </g>
      </g>
      <circle r={R} fill={`url(#${id}-rim)`} />
      <ellipse cx="-80" cy="-110" rx="62" ry="34" fill="#FFFFFF" opacity="0.75" transform="rotate(-32 -80 -110)" />
    </svg>
  );
};
