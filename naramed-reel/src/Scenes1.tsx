import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Eye, Eyeball3D} from './Eye';
import {Phone, pulse} from './Parts';
import {C, FONT, Kinetic, Pill, clamp, ease, easeInOut, ramp, sec, useSpring} from './ui';

/* ---------- 1. Intro: phone + 3D eyeball + title (0 – 3.9 s) ---------- */
export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const ph = useSpring(2, {damping: 15});
  const ey = useSpring(8, {damping: 13});
  const yaw = interpolate(f, [0, 120], [-0.9, 0.35], {...clamp, easing: ease}) + Math.sin(f / 25) * 0.05;
  return (
    <AbsoluteFill>
      {/* orbit rings */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx={540}
            cy={930}
            rx={430 + i * 55}
            ry={150 + i * 25}
            fill="none"
            stroke={i === 1 ? C.teal : C.blue}
            strokeOpacity={0.25 - i * 0.05}
            strokeWidth={2}
            strokeDasharray={`${ramp(f, 4 + i * 4, 40 + i * 4) * 3000} 3000`}
            transform={`rotate(${-12 + i * 6 + f * 0.08} 540 930)`}
          />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 120, top: 640, transform: `translateY(${(1 - ph) * 500}px) rotate(${(1 - ph) * -20}deg)`, opacity: ph}}>
        <Phone w={300} rotY={24} rotX={8} rotZ={-8} />
      </div>
      <div style={{position: 'absolute', left: 430, top: 600, transform: `scale(${ey})`, transformOrigin: '260px 260px'}}>
        <Eyeball3D id="e1" size={540} yaw={yaw} pitch={Math.sin(f / 30) * 0.12 + 0.05} />
      </div>
      {/* light beam phone -> eye */}
      <div
        style={{
          position: 'absolute',
          left: 330,
          top: 800,
          width: 360,
          height: 220,
          background: 'linear-gradient(90deg, rgba(30,111,217,0.35), rgba(95,212,222,0))',
          clipPath: 'polygon(0 30%, 100% 0, 100% 100%, 0 70%)',
          opacity: ramp(f, 25, 45) * (0.6 + 0.4 * pulse(f, 20)),
          filter: 'blur(6px)',
        }}
      />
      <div style={{position: 'absolute', top: 270, left: 60, right: 60}}>
        <Kinetic text="Телефонға ұзақ қарағанда" start={4} size={56} weight={600} color={C.ink} />
        <div style={{height: 16}} />
        <Kinetic text="Көзіңіз неге шаршайды?" start={26} stagger={6} size={112} highlight={['шаршайды']} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1370,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: ramp(f, 50, 66),
          transform: `translateY(${(1 - ramp(f, 50, 66)) * 20}px)`,
        }}
      >
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, letterSpacing: 8, color: C.teal}}>NARAMED · ОФТАЛЬМОЛОГИЯ</div>
      </div>
    </AbsoluteFill>
  );
};

/* Head profile (facing right) in 1080 space */
const HEAD =
  'M 300 1180 C 300 1060 280 980 250 900 C 180 840 150 720 160 620 C 170 450 300 340 450 340 C 580 340 660 420 680 530 C 688 570 690 600 700 620 C 705 635 700 645 695 655 C 710 700 740 740 760 775 C 765 790 755 800 735 802 C 730 815 735 825 740 835 C 745 845 735 855 728 860 C 735 870 735 885 722 895 C 715 915 725 935 715 960 C 700 990 650 1000 610 990 C 590 1030 585 1100 590 1180 Z';

/* ---------- 2. Person staring at phone, camera pushes into the eye (3.76 – 10 s) ---------- */
export const Scene2: React.FC<{offset: number}> = ({offset}) => {
  const f = useCurrentFrame();
  const g = f + offset; // global frame
  const zoomP = interpolate(g, [sec(8.6), sec(10)], [0, 1], {...clamp, easing: easeInOut});
  const scale = 1 + zoomP * 7;
  const blinkHead = g % 70 < 3 ? 1 : 0;
  const pill = (t: number) => ramp(g, sec(t) - 2, sec(t) + 10);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '628px 640px'}}>
        <svg width={1080} height={1920} style={{position: 'absolute', top: 0}}>
          <defs>
            <linearGradient id="headG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#D9EEF6" />
              <stop offset="0.6" stopColor="#B4DCEB" />
              <stop offset="1" stopColor="#8EC6DC" />
            </linearGradient>
            <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#5FD4DE" stopOpacity="0.75" />
              <stop offset="1" stopColor="#1E6FD9" stopOpacity="0.05" />
            </linearGradient>
            <filter id="hs">
              <feGaussianBlur stdDeviation="20" />
            </filter>
          </defs>
          <g transform="translate(-40 0)">
            <path d={HEAD} fill="#0B2545" opacity="0.12" filter="url(#hs)" transform="translate(18 30)" />
            <path d={HEAD} fill="url(#headG)" />
            <path d={HEAD} fill="none" stroke="#FFFFFF" strokeWidth="5" opacity="0.8" />
            {/* brain / neural lines for medical look */}
            {Array.from({length: 7}, (_, i) => (
              <path
                key={i}
                d={`M ${230 + i * 40} ${470 + (i % 2) * 30} q 60 -40 120 0 t 120 0`}
                stroke="#FFFFFF"
                strokeOpacity="0.35"
                strokeWidth="3"
                fill="none"
                strokeDasharray="10 12"
                strokeDashoffset={-g * 1.5}
              />
            ))}
            {/* eye on profile */}
            <path d={`M 676 ${640 - 1} q -22 ${-14 + blinkHead * 14} -40 0 q 20 ${12 - blinkHead * 12} 40 0 Z`} fill="#FFFFFF" />
            <circle cx="664" cy="640" r="7" fill="#0F3A52" opacity={1 - blinkHead} />
            <path d="M 690 612 q -30 -14 -60 -2" stroke="#16324F" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" />
            {/* beam */}
            <polygon points="668,640 905,560 905,880" fill="url(#beam)" opacity={0.55 + 0.3 * pulse(g, 18)} />
          </g>
        </svg>
        <div style={{position: 'absolute', left: 840, top: 520}}>
          <Phone w={190} rotY={-34} rotX={4} rotZ={14} />
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 250, left: 60, right: 60, opacity: 1 - zoomP}}>
        <Kinetic text="Ұзақ уақыт экранға қарау" start={4} size={70} highlight={['экранға']} />
      </div>
      <div style={{opacity: 1 - zoomP}}>
        <Pill p={pill(5.68)} style={{left: 90, top: 1090}} tone="red">
          Көз ашуы
        </Pill>
        <Pill p={pill(6.3)} style={{left: 400, top: 1190}}>
          💧 Құрғау
        </Pill>
        <Pill p={pill(8.1)} style={{left: 560, top: 1060, filter: `blur(${2 + Math.sin(g / 5) * 2}px)`}} tone="teal">
          Бұлыңғыр көрініс
        </Pill>
      </div>
          </AbsoluteFill>
  );
};

/* blink helper: list of blink centres in seconds */
export const blinkAt = (g: number, times: number[]) => {
  let b = 0;
  for (const t of times) {
    const c = t * 30;
    const d = g - c;
    if (d >= -4 && d <= 0) b = Math.max(b, 1 + d / 4);
    if (d > 0 && d <= 6) b = Math.max(b, 1 - d / 6);
  }
  return b;
};

/* ---------- 3. Fact: rare blinking, tear film drying (9.7 – 18.5 s) ---------- */
export const Scene3: React.FC<{offset: number}> = ({offset}) => {
  const f = useCurrentFrame();
  const g = f + offset;
  const t = g / 30;
  const blink = blinkAt(g, [10.0, 10.9, 11.7, 13.9, 16.9]);
  const dryness = interpolate(t, [14.6, 17.6], [0, 0.9], {...clamp, easing: ease});
  const redness = interpolate(t, [15, 18], [0, 0.5], clamp);
  const badge = useSpring(sec(9.82) - offset, {damping: 10});
  const rate = interpolate(t, [12.4, 13.6], [1, 0.33], {...clamp, easing: ease});
  const meterIn = ramp(g, sec(11.0), sec(11.6));
  const dryIn = ramp(g, sec(14.5), sec(15.1));
  const showMeter = 1 - ramp(g, sec(14.2), sec(14.6));
  return (
    <AbsoluteFill>
      {/* fact badge */}
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            transform: `scale(${badge}) rotate(${(1 - badge) * -8}deg)`,
            background: `linear-gradient(110deg, ${C.blue}, ${C.teal})`,
            color: '#fff',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 64,
            padding: '20px 46px',
            borderRadius: 999,
            boxShadow: '0 24px 50px rgba(18,181,193,0.35)',
          }}
        >
          💡 Қызықты факт!
        </div>
      </div>
      <div style={{position: 'absolute', top: 400, left: 60, right: 60, height: 140}}>
        <div style={{position: 'absolute', inset: 0, opacity: showMeter}}>
          <Kinetic text="Экранда біз сирек кірпік қағамыз" start={sec(10.74) - offset} size={60} highlight={['сирек', 'кірпік']} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: dryIn}}>
          <Kinetic text="Көздің беткі қабаты құрғайды" start={sec(14.48) - offset} size={60} highlight={['құрғайды']} />
        </div>
      </div>
      {/* eye close-up */}
      <div style={{position: 'absolute', left: -60, top: 560, transform: `scale(${1 + ramp(f, 0, 40) * 0.04})`}}>
        <Eye id="e3" width={1200} blink={blink} dryness={dryness} redness={redness} lookX={Math.sin(g / 40) * 8} pupil={0.9} />
      </div>
      {/* evaporation particles */}
      {Array.from({length: 22}, (_, i) => {
        const life = ((g * (1 + (i % 5) * 0.2) + i * 23) % 70) / 70;
        const x = 250 + ((i * 97) % 600);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: 820 - life * 260,
              width: 14 - life * 8,
              height: 18 - life * 10,
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              background: 'radial-gradient(circle at 35% 30%, #fff, #5FD4DE 60%, #1E6FD9)',
              opacity: dryIn * (1 - life) * 0.85,
            }}
          />
        );
      })}
      {/* blink-rate meter */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 1110,
          opacity: meterIn * showMeter,
          transform: `translateY(${(1 - meterIn) * 30}px)`,
          fontFamily: FONT,
        }}
      >
        <div style={{fontSize: 34, fontWeight: 700, color: C.ink, marginBottom: 14, textAlign: 'center'}}>Кірпік қағу жиілігі</div>
        {[
          {l: 'Қалыпты', v: 1, c: `linear-gradient(90deg, ${C.blue}, ${C.teal})`},
          {l: 'Экранда', v: rate, c: 'linear-gradient(90deg, #F0656A, #E5484D)'},
        ].map((r) => (
          <div key={r.l} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 12}}>
            <div style={{width: 190, fontSize: 34, fontWeight: 700, color: C.navy}}>{r.l}</div>
            <div style={{flex: 1, height: 26, borderRadius: 99, background: 'rgba(22,50,79,0.08)', overflow: 'hidden'}}>
              <div style={{width: `${r.v * meterIn * 100}%`, height: '100%', borderRadius: 99, background: r.c}} />
            </div>
          </div>
        ))}
      </div>
      <Pill p={ramp(g, sec(16.6), sec(17.4))} style={{left: 330, top: 1170}} tone="red">
        Жайсыздық
      </Pill>
      <Pill p={ramp(g, sec(15.4), sec(16.0))} style={{left: 110, top: 1060}}>
        💧 Құрғау
      </Pill>
    </AbsoluteFill>
  );
};
