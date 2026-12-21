import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Eye} from './Eye';
import {ClockIcon, DistanceIcon, Phone, StopwatchIcon, pulse} from './Parts';
import {blinkAt} from './Scenes1';
import {C, FONT, Kinetic, Pill, clamp, ease, easeInOut, ramp, sec, useSpring} from './ui';

/* ---------- 4. Fatigue, blur, strain, headache (18.2 – 24.3 s) ---------- */
export const Scene4: React.FC<{offset: number}> = ({offset}) => {
  const f = useCurrentFrame();
  const g = f + offset;
  const t = g / 30;
  const blurAmt = interpolate(t, [20.6, 21.5], [0, 1], clamp) * (0.5 + 0.5 * pulse(g, 40));
  const strain = ramp(g, sec(21.5), sec(22.3));
  const head = ramp(g, sec(22.3), sec(23.0));
  const dist = ramp(g, sec(19.6), sec(20.4));
  const droop = 0.18 + strain * 0.1 + blinkAt(g, [19.2, 22.9]) * 0.8;
  const eye = (
    <Eye id="e4" width={1000} blink={Math.min(1, droop)} dryness={0.6} redness={0.55 + strain * 0.35} lookY={10} pupil={1.05} />
  );
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 250, left: 60, right: 60}}>
        <Kinetic text="Жақын қашықтық + ұзақ уақыт" start={6} size={66} highlight={['жақын', 'қашықтық']} />
      </div>
      {/* strain rings */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[0, 1, 2].map((i) => {
          const p = ((g + i * 14) % 42) / 42;
          return <circle key={i} cx={540} cy={760} r={300 + p * 260} fill="none" stroke={C.red} strokeWidth={4} opacity={strain * (1 - p) * 0.45} />;
        })}
      </svg>
      {/* double vision copies */}
      <div style={{position: 'absolute', left: 40, top: 470}}>
        <div style={{position: 'absolute', opacity: blurAmt * 0.45, transform: `translate(${14 + Math.sin(g / 6) * 8}px, ${-6}px)`, filter: 'blur(6px)'}}>{eye}</div>
        <div style={{filter: `blur(${blurAmt * 7}px)`, transform: `translate(${Math.sin(g * 1.7) * strain * 3}px, 0)`}}>{eye}</div>
      </div>
      {/* near phone with distance marker */}
      <div style={{position: 'absolute', left: 760, top: 900, opacity: dist, transform: `translateX(${(1 - dist) * 200}px)`}}>
        <Phone w={170} rotY={-30} rotZ={10} blurScreen={blurAmt * 6} />
      </div>
      <div style={{position: 'absolute', left: 520, top: 1015, width: 250 * dist, height: 4, background: `repeating-linear-gradient(90deg, ${C.teal} 0 14px, transparent 14px 24px)`}} />
      <Pill p={dist} style={{left: 420, top: 1050}} tone="teal">
        Жақын қашықтық
      </Pill>
      <Pill p={strain} style={{left: 70, top: 1150}} tone="red">
        Көздің шаршауы
      </Pill>
      <Pill p={head} style={{left: 560, top: 1200}} tone="red">
        ⚡ Бас ауыруы
      </Pill>
      {/* headache pulse vignette */}
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${200 + pulse(g, 16) * 120}px rgba(229,72,77,${head * 0.25})`}} />
    </AbsoluteFill>
  );
};

/* ---------- 5. 20–20–20 rule (24 – 33 s) ---------- */
export const Scene5: React.FC<{offset: number}> = ({offset}) => {
  const f = useCurrentFrame();
  const g = f + offset;
  const nums = [25.48, 25.88, 26.32];
  const toTop = interpolate(g, [sec(27.3), sec(27.9)], [0, 1], {...clamp, easing: easeInOut});
  const rule = ramp(g, sec(26.54), sec(27.0));
  const cards = [
    {t: 27.82, title: 'Әр 20 минут сайын', icon: 'clock'},
    {t: 29.42, title: '20 секунд', icon: 'watch'},
    {t: 30.56, title: '6 метр қашықтыққа қараңыз', icon: 'dist'},
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 250, left: 60, right: 60, opacity: 1 - ramp(g, sec(26.9), sec(27.4))}}>
        <Kinetic text="Алдын алу үшін" start={4} size={62} weight={700} color={C.ink} />
      </div>
      {/* big numbers */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: interpolate(toTop, [0, 1], [640, 250]),
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: interpolate(toTop, [0, 1], [26, 12]),
          transform: `scale(${interpolate(toTop, [0, 1], [1, 0.66])})`,
          transformOrigin: 'center top',
        }}
      >
        {nums.map((nt, i) => {
          const s = useSpring(sec(nt) - offset - 3, {damping: 9, stiffness: 160});
          return (
            <React.Fragment key={i}>
              {i > 0 && <span style={{fontFamily: FONT, fontSize: 120, fontWeight: 800, color: C.aqua, opacity: s}}>–</span>}
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 200,
                  fontWeight: 900,
                  letterSpacing: -10,
                  display: 'inline-block',
                  transform: `scale(${s}) translateY(${(1 - s) * 80}px)`,
                  background: `linear-gradient(160deg, ${C.blue}, ${C.teal})`,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  filter: 'drop-shadow(0 20px 30px rgba(18,181,193,0.25))',
                }}
              >
                20
              </span>
            </React.Fragment>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          top: interpolate(toTop, [0, 1], [960, 420]),
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: interpolate(toTop, [0, 1], [84, 52]),
          color: C.navy,
          opacity: rule,
          transform: `translateY(${(1 - rule) * 30}px)`,
          letterSpacing: interpolate(rule, [0, 1], [20, 2]),
        }}
      >
        ЕРЕЖЕСІ
      </div>
      {/* step cards */}
      {cards.map((c, i) => {
        const s = useSpring(sec(c.t) - offset - 2, {damping: 15});
        const p = ramp(g, sec(c.t), sec(c.t) + 50, 0, 1, ease);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 70,
              right: 70,
              top: 540 + i * 250,
              height: 210,
              borderRadius: 40,
              background: 'rgba(255,255,255,0.9)',
              boxShadow: '0 30px 60px rgba(11,37,69,0.12), inset 0 1px 0 #fff',
              border: '1.5px solid rgba(255,255,255,0.95)',
              display: 'flex',
              alignItems: 'center',
              gap: 34,
              padding: '0 40px',
              opacity: s,
              transform: `translateX(${(1 - s) * (i % 2 ? 300 : -300)}px) scale(${0.9 + 0.1 * s})`,
            }}
          >
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: 36,
                background: C.soft,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {c.icon === 'clock' && <ClockIcon p={p} size={120} />}
              {c.icon === 'watch' && <StopwatchIcon p={p} size={120} />}
              {c.icon === 'dist' && <DistanceIcon p={p} size={130} />}
            </div>
            <div style={{fontFamily: FONT}}>
              <div style={{fontSize: 30, fontWeight: 700, color: C.teal, letterSpacing: 3}}>0{i + 1}</div>
              <div style={{fontSize: c.title.length > 18 ? 50 : 60, fontWeight: 800, color: C.navy, lineHeight: 1.08, letterSpacing: -1}}>
                {c.icon === 'watch' ? `${Math.round(interpolate(p, [0, 1], [0, 20]))} секунд` : c.title}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- 6. Ophthalmology cabinet (32.7 – 38.4 s) ---------- */
const CHART = [['Ш', 'Б'], ['М', 'Н', 'К'], ['Ы', 'М', 'Б', 'Ш'], ['Б', 'Ы', 'Н', 'К', 'М'], ['И', 'Н', 'Ш', 'М', 'К'], ['Н', 'Ш', 'Ы', 'И', 'К', 'Б']];

export const Scene6: React.FC<{offset: number}> = ({offset}) => {
  const f = useCurrentFrame();
  const g = f + offset;
  const dolly = interpolate(f, [0, 170], [1.12, 1], {...clamp, easing: ease});
  const panX = interpolate(f, [0, 170], [40, -20], clamp);
  const scan = (f * 6) % 300;
  const cta = ramp(g, sec(36.5), sec(37.1));
  const els = (d: number) => ramp(f, d, d + 18);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${dolly}) translateX(${panX}px)`, transformOrigin: '540px 900px'}}>
        {/* room */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 900, background: 'linear-gradient(180deg, #DCEBF2 0%, #EEF6FA 60%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1055, height: 10, background: 'linear-gradient(90deg, transparent, rgba(30,111,217,0.25), transparent)'}} />
        {/* window light */}
        <div style={{position: 'absolute', left: -80, top: 420, width: 520, height: 640, background: 'linear-gradient(160deg, rgba(255,255,255,0.95), rgba(190,230,245,0.4))', borderRadius: 24, transform: 'skewY(-6deg)', boxShadow: 'inset 0 0 0 10px rgba(255,255,255,0.7)'}} />
        {/* eye chart lightbox */}
        <div
          style={{
            position: 'absolute',
            left: 640,
            top: 440,
            width: 330,
            height: 520,
            borderRadius: 22,
            background: '#FFFFFF',
            boxShadow: '0 30px 60px rgba(11,37,69,0.15), 0 0 0 10px #E3EEF4',
            opacity: els(4),
            transform: `translateY(${(1 - els(4)) * 40}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            fontFamily: FONT,
          }}
        >
          {CHART.map((row, i) => (
            <div key={i} style={{display: 'flex', gap: 22 - i * 3, fontWeight: 800, fontSize: 84 - i * 13, color: C.navy, opacity: ramp(f, 10 + i * 4, 20 + i * 4)}}>
              {row.map((l, j) => (
                <span key={j}>{l}</span>
              ))}
            </div>
          ))}
        </div>
        {/* slit lamp / diagnostic device */}
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: els(0), transform: `translateY(${(1 - els(0)) * 60}px)`}}>
          <defs>
            <linearGradient id="metal" x1="0" x2="1">
              <stop offset="0" stopColor="#F7FAFC" />
              <stop offset="0.5" stopColor="#C9D6E0" />
              <stop offset="1" stopColor="#EEF3F7" />
            </linearGradient>
            <linearGradient id="dark" x1="0" x2="1">
              <stop offset="0" stopColor="#2A3F55" />
              <stop offset="1" stopColor="#0B2545" />
            </linearGradient>
            <linearGradient id="slit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#BFF3FA" stopOpacity="0.95" />
              <stop offset="1" stopColor="#5FD4DE" stopOpacity="0" />
            </linearGradient>
            <filter id="ds">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <ellipse cx="380" cy="1250" rx="330" ry="34" fill="#0B2545" opacity="0.18" filter="url(#ds)" />
          {/* table */}
          <rect x="90" y="1010" width="580" height="44" rx="18" fill="url(#metal)" />
          <rect x="350" y="1054" width="60" height="190" fill="url(#metal)" />
          <rect x="250" y="1230" width="260" height="22" rx="10" fill="#B8C7D3" />
          {/* base */}
          <rect x="190" y="950" width="380" height="64" rx="16" fill="url(#dark)" />
          {/* chin rest frame */}
          <rect x="140" y="560" width="22" height="400" rx="10" fill="url(#metal)" />
          <rect x="300" y="560" width="22" height="400" rx="10" fill="url(#metal)" />
          <rect x="140" y="560" width="182" height="20" rx="10" fill="url(#metal)" />
          <rect x="176" y="820" width="110" height="26" rx="13" fill="#2A3F55" />
          {/* microscope column */}
          <rect x="430" y="700" width="40" height="250" rx="12" fill="url(#metal)" />
          <g transform="rotate(-8 450 700)">
            <rect x="350" y="640" width="200" height="90" rx="30" fill="url(#dark)" />
            <rect x="320" y="655" width="60" height="26" rx="12" fill="#3B5873" />
            <rect x="320" y="690" width="60" height="26" rx="12" fill="#3B5873" />
            <circle cx="555" cy="685" r="34" fill="#0B2545" stroke="#5FD4DE" strokeWidth="4" />
          </g>
          {/* lamp tower */}
          <rect x="500" y="560" width="46" height="390" rx="14" fill="url(#metal)" />
          <rect x="480" y="520" width="90" height="70" rx="20" fill="url(#dark)" />
          <polygon points="490,590 470,830 520,830" fill="url(#slit)" opacity={0.6 + 0.4 * pulse(g, 24)} />
          <rect x="226" y="700" width="10" height="140" rx="5" fill="#BFF3FA" opacity={0.5 + 0.5 * pulse(g, 24)} />
        </svg>
        {/* diagnostic monitor */}
        <div
          style={{
            position: 'absolute',
            left: 640,
            top: 1000,
            width: 360,
            height: 250,
            borderRadius: 26,
            background: 'linear-gradient(160deg, #0B2545, #123E66)',
            boxShadow: '0 30px 60px rgba(11,37,69,0.28)',
            overflow: 'hidden',
            opacity: els(14),
            transform: `translateY(${(1 - els(14)) * 40}px)`,
          }}
        >
          <svg width={360} height={250} viewBox="0 0 360 250">
            <circle cx="120" cy="125" r="80" fill="none" stroke="#5FD4DE" strokeWidth="2" opacity="0.6" />
            <circle cx="120" cy="125" r="50" fill="none" stroke="#5FD4DE" strokeWidth="2" opacity="0.8" />
            <circle cx="120" cy="125" r="20" fill="#5FD4DE" opacity="0.8" />
            {Array.from({length: 24}, (_, i) => (
              <line key={i} x1="120" y1="125" x2={120 + Math.cos(i / 3.82) * 80} y2={125 + Math.sin(i / 3.82) * 80} stroke="#5FD4DE" strokeWidth="1" opacity="0.35" />
            ))}
            <rect x="0" y={scan % 250} width="240" height="3" fill="#BFF3FA" opacity="0.9" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x="225" y={50 + i * 40} width={40 + ((f * 3 + i * 37) % 80)} height="14" rx="7" fill={i % 2 ? '#12B5C1' : '#1E6FD9'} />
            ))}
          </svg>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 250, left: 60, right: 60}}>
        <Kinetic text="Офтальмологиялық тексеру" start={6} size={66} highlight={['офтальмологиялық']} />
      </div>
      <Pill p={cta} style={{left: 110, top: 1150, fontSize: 46}} tone="teal">
        Тексерісті кейінге қалдырмаңыз!
      </Pill>
    </AbsoluteFill>
  );
};

/* ---------- 7. NARAMED finale (38.2 – 43.7 s) ---------- */
export const Scene7: React.FC<{offset: number}> = () => {
  const f = useCurrentFrame();
  const logo = useSpring(4, {damping: 13});
  const ring = ramp(f, 0, 40);
  const sweep = interpolate(f, [30, 70], [-400, 900], clamp);
  const word = 'NARAMED';
  const cta = useSpring(62, {damping: 12});
  const sub = ramp(f, 80, 100);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, rgba(95,212,222,0.35) 0%, rgba(255,255,255,0) 55%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={540}
            cy={640}
            r={270 + i * 46}
            fill="none"
            stroke={i === 1 ? C.teal : C.blue}
            strokeWidth={i === 0 ? 4 : 2}
            strokeOpacity={0.5 - i * 0.14}
            strokeDasharray={`${ring * 1900} 2000`}
            transform={`rotate(${-90 + f * (i % 2 ? -0.4 : 0.4)} 540 640)`}
          />
        ))}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 290,
          top: 390,
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 40px 90px rgba(11,37,69,0.18), inset 0 0 0 1px rgba(18,181,193,0.2)',
          transform: `scale(${logo})`,
          overflow: 'hidden',
        }}
      >
        <Img src={staticFile('logo.png')} style={{width: 470, height: 470, margin: 15, objectFit: 'contain'}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 120, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)', transform: 'skewX(-20deg)'}} />
      </div>
      <div style={{position: 'absolute', top: 940, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6}}>
        {word.split('').map((ch, i) => {
          const p = ramp(f, 24 + i * 3, 44 + i * 3);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 150,
                fontWeight: 900,
                letterSpacing: interpolate(p, [0, 1], [40, 6]),
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${(1 - p) * 80}px) rotateX(${(1 - p) * 80}deg)`,
                filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined,
                background: `linear-gradient(170deg, ${C.navy} 10%, ${C.blue} 60%, ${C.teal})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1115, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 36, color: C.ink, opacity: sub, letterSpacing: 2}}>
        Офтальмолог қабылдауына жазылыңыз
      </div>
      <div style={{position: 'absolute', top: 1175, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            transform: `scale(${cta * (1 + 0.025 * Math.sin(f / 6))})`,
            background: `linear-gradient(110deg, ${C.blue}, ${C.teal})`,
            color: '#fff',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 54,
            padding: '30px 54px',
            borderRadius: 999,
            boxShadow: `0 26px 60px rgba(18,181,193,${0.3 + 0.15 * Math.sin(f / 6)})`,
            whiteSpace: 'nowrap',
          }}
        >
          Көз саулығыңызды тексертіңіз!
        </div>
      </div>
    </AbsoluteFill>
  );
};
