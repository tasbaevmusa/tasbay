import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FlatEye, FlatPhone, Lightning, Person, Stopwatch, Tree, WallClock} from './Art';
import {BIG, Big, BigSwap, P, SCRIPT, Script, clamp, ease, easeIO, ramp, sec, useSpr} from './theme';

/* ---------- helpers ---------- */
export const blinkAt = (g: number, times: number[]) => {
  let b = 0;
  for (const t of times) {
    const d = g - t * 30;
    if (d >= -3 && d <= 0) b = Math.max(b, 1 + d / 3);
    if (d > 0 && d <= 5) b = Math.max(b, 1 - d / 5);
  }
  return b;
};
const autoBlink = (g: number, period = 75, phase = 0) => {
  const d = (g + phase) % period;
  return d < 3 ? d / 3 : d < 8 ? 1 - (d - 3) / 5 : 0;
};

/** Dark room with a diagonal light band, like the reference */
const Room: React.FC<{band?: boolean; children?: React.ReactNode}> = ({band = true, children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width={1080} height={1920} fill={P.bg} />
    {band && <polygon points="0,180 520,0 1080,0 1080,420 0,1500" fill="#fff" opacity={0.05} />}
    {children}
  </svg>
);

/** Camera: interpolates scale + focus point across keyframes [frame, scale, cx, cy] */
const Cam: React.FC<{k: [number, number, number, number][]; children: React.ReactNode}> = ({k, children}) => {
  const f = useCurrentFrame();
  const fr = k.map((x) => x[0]);
  const s = interpolate(f, fr, k.map((x) => x[1]), {...clamp, easing: easeIO});
  const cx = interpolate(f, fr, k.map((x) => x[2]), {...clamp, easing: easeIO});
  const cy = interpolate(f, fr, k.map((x) => x[3]), {...clamp, easing: easeIO});
  return <g transform={`translate(540 960) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Top: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 230}) => (
  <div style={{position: 'absolute', top, left: 50, right: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>{children}</div>
);

/* ---------- 1. Intro (0 – 4 s) ---------- */
export const F1: React.FC = () => {
  const f = useCurrentFrame();
  const ph = useSpr(4, {damping: 14});
  const blink = blinkAt(f, [1.6, 3.3]);
  return (
    <AbsoluteFill>
      <Room>
        <Cam k={[[0, 1.08, 540, 1060], [120, 1, 540, 1040]]}>
          <polygon points={`420,860 660,860 1080,${1920} 0,1920`} fill="#D6EEF8" opacity={0.06 * ph} />
          <g transform={`translate(540 ${1080 + (1 - ph) * 700}) rotate(${(1 - ph) * 12})`}>
            <FlatPhone w={380}>
              <rect x={-170} y={-360} width={340} height={720} fill="#2B2F38" />
              <g transform="translate(0 -20) scale(0.56)">
                <FlatEye blink={blink} lookX={Math.sin(f / 14) * 30} />
              </g>
            </FlatPhone>
          </g>
          {/* hand */}
          <g opacity={ph}>
            <ellipse cx={385} cy={1250 + (1 - ph) * 700} rx={60} ry={95} fill={P.skin} />
            <ellipse cx={700} cy={1300 + (1 - ph) * 700} rx={55} ry={80} fill={P.skin} />
          </g>
        </Cam>
      </Room>
      <Top>
        <Script text="Телефонға ұзақ қарағанда" start={2} size={58} />
        <Big text={'КӨЗІҢІЗ НЕГЕ\nШАРШАЙДЫ?'} start={24} size={146} />
      </Top>
    </AbsoluteFill>
  );
};

/* ---------- 2. Person scrolling phone, push into eye (3.7 – 10 s) ---------- */
export const F2: React.FC<{o: number}> = ({o}) => {
  const f = useCurrentFrame();
  const g = f + o;
  const bob = Math.sin(g / 18) * 2;
  const thumb = (Math.sin(g / 4) + 1) / 2;
  const zoom = sec(8.6) - o;
  return (
    <AbsoluteFill>
      <Room>
        <Cam k={[[0, 1.05, 540, 1060], [zoom, 1.12, 520, 1000], [sec(10) - o, 9, 452, 840]]}>
          {/* sofa */}
          <rect x={120} y={1020} width={900} height={330} rx={60} fill={P.bg3} />
          <rect x={150} y={1260} width={860} height={200} rx={40} fill="#3F4552" />
          {/* wall clock showing time passing */}
          <g transform="translate(900 800)">
            <WallClock t={g / 20} />
          </g>
          <g transform={`translate(560 1240) scale(1.25)`}>
            <Person tilt={-10 + bob} blink={autoBlink(g, 95, 20)} thumb={thumb} />
          </g>
        </Cam>
      </Room>
      <Top>
        <Script text="Телефонға қарап отырғанда" start={2} size={56} style={{opacity: 1 - ramp(f, zoom, zoom + 10)}} />
        <div style={{opacity: 1 - ramp(f, zoom, zoom + 10)}}>
          <BigSwap
            size={150}
            items={[
              {t: 'АШЫП', at: sec(5.68) - o},
              {t: 'ҚҰРҒАП', at: sec(6.3) - o},
              {t: 'БҰЛЫҢҒЫР', at: sec(8.1) - o},
            ]}
          />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

/* ---------- 3. Fact: rare blinking, tear film drying (9.7 – 18.5 s) ---------- */
export const F3: React.FC<{o: number}> = ({o}) => {
  const f = useCurrentFrame();
  const g = f + o;
  const t = g / 30;
  const blink = blinkAt(g, [10.1, 10.8, 11.5, 13.9, 16.9]);
  const dry = interpolate(t, [14.8, 17.6], [0, 1], clamp);
  const red = interpolate(t, [15.5, 18], [0, 0.8], clamp);
  const tear = 1 - interpolate(t, [14.5, 17], [0, 0.9], clamp);
  const counter = Math.min(5, Math.floor(interpolate(t, [10.8, 14.2], [0, 6], clamp)));
  return (
    <AbsoluteFill>
      <Room>
        <Cam k={[[0, 1.25, 540, 960], [90, 1.05, 540, 960], [260, 1.15, 540, 960]]}>
          <ellipse cx={540} cy={960} rx={560} ry={420} fill={P.skin} />
          <path d="M 120 760 Q 540 520 960 760" stroke={P.skinSh} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M 170 640 Q 540 470 900 620" stroke={P.hair} strokeWidth={46} fill="none" strokeLinecap="round" />
          <g transform="translate(540 960) scale(1.45)">
            <FlatEye blink={blink} red={red} dry={dry} tear={tear} lookX={Math.sin(g / 30) * 10} />
          </g>
          {/* evaporating droplets */}
          {Array.from({length: 12}, (_, i) => {
            const life = ((g * 1.3 + i * 17) % 60) / 60;
            return (
              <path
                key={i}
                transform={`translate(${260 + i * 50} ${1010 - life * 380}) scale(${1 - life * 0.6})`}
                d="M 0 -22 C 12 -6 16 4 16 10 A 16 16 0 0 1 -16 10 C -16 4 -12 -6 0 -22 Z"
                fill="#9BE3F0"
                opacity={ramp(g, sec(14.6), sec(15.2)) * (1 - life)}
              />
            );
          })}
        </Cam>
      </Room>
      <Top>
        <Big text="ҚЫЗЫҚТЫ ФАКТ!" start={sec(9.82) - o} size={130} out={sec(10.7) - o} echo={false} />
      </Top>
      <Top top={230}>
        <div style={{opacity: 1 - ramp(g, sec(14.3), sec(14.5))}}>
          <Script text="Экранға үңілген кезде" start={sec(10.74) - o} size={56} />
          <Big text={'СИРЕК КІРПІК\nҚАҒАМЫЗ'} start={sec(13.2) - o} size={128} />
        </div>
      </Top>
      <Top top={230}>
        <Script text="Соның салдарынан" start={sec(14.48) - o} size={56} />
        <BigSwap
          size={136}
          items={[
            {t: 'КӨЗ ҚҰРҒАЙДЫ', at: sec(16.74) - o},
            {t: 'ЖАЙСЫЗДЫҚ', at: sec(17.22) - o, color: '#fff'},
          ]}
        />
      </Top>
      {/* blink counter */}
      <div
        style={{
          position: 'absolute',
          top: 1190,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
          opacity: ramp(g, sec(10.9), sec(11.3)) * (1 - ramp(g, sec(14.3), sec(14.6))),
        }}
      >
        {Array.from({length: 5}, (_, i) => (
          <div
            key={i}
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              background: i < counter ? P.yel : 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
              transform: `scale(${i === counter - 1 ? 1.15 : 1})`,
            }}
          >
            {i < counter ? '👁' : ''}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 4. Fatigue, blur, headache (18.2 – 24.3 s) ---------- */
export const F4: React.FC<{o: number}> = ({o}) => {
  const f = useCurrentFrame();
  const g = f + o;
  const t = g / 30;
  const tired = interpolate(t, [18.6, 21.4], [0.2, 1], clamp);
  const blur = interpolate(t, [20.6, 21.6], [0, 1], clamp) * ((Math.sin(g / 7) + 1) / 2);
  const ache = ramp(g, sec(22.3), sec(22.7));
  const wobble = Math.sin(g / 3) * ache * 1.5;
  const phoneIn = ramp(g, sec(19.7), sec(20.4));
  return (
    <AbsoluteFill>
      <Room>
        <Cam k={[[0, 1.6, 470, 900], [180, 1.9, 450, 880]]}>
          <g style={{filter: blur > 0.05 ? `blur(${blur * 6}px)` : undefined}}>
            <g transform={`translate(560 1240) scale(1.25) rotate(${wobble})`}>
              <Person tilt={-4} tired={tired} red={tired * 0.9} blink={blinkAt(g, [19.3, 22.95])} phone={false} armsDown smile={0.1} />
            </g>
          </g>
          {/* phone very close */}
          <g transform={`translate(${190 + (1 - phoneIn) * -300} 900) rotate(-12)`}>
            <FlatPhone w={120} scroll={g * 4} />
          </g>
          <line x1={262} y1={880} x2={262 + 140 * phoneIn} y2={880} stroke={P.yel} strokeWidth={5} strokeDasharray="12 10" opacity={phoneIn} />
          {/* headache */}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${640 + i * 60} ${700 - i * 50}) rotate(${i * 25})`}>
              <Lightning s={0.9 + 0.15 * Math.sin(g / 3 + i)} o={ache} />
            </g>
          ))}
          {/* dizzy circles */}
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={460 + Math.cos(g / 8 + i * 2.1) * 120} cy={640 + Math.sin(g / 8 + i * 2.1) * 30} r={9} fill={P.yel} opacity={ache} />
          ))}
        </Cam>
      </Room>
      <Top>
        <Script text="Ұзақ уақыт жақын қашықтыққа қарау" start={6} size={50} />
        <BigSwap
          size={124}
          echo
          items={[
            {t: 'ЖАҚЫН ҚАШЫҚТЫҚ', at: sec(19.74) - o},
            {t: 'КӨЗ ШАРШАЙДЫ', at: sec(21.5) - o},
            {t: 'БАС АУЫРАДЫ', at: sec(22.3) - o, color: '#fff'},
          ]}
        />
      </Top>
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${180 + Math.sin(g / 5) * 60}px rgba(240,84,90,${ache * 0.35})`}} />
    </AbsoluteFill>
  );
};

/* ---------- 5. 20–20–20 rule (24 – 33 s) ---------- */
export const F5: React.FC<{o: number}> = ({o}) => {
  const f = useCurrentFrame();
  const g = f + o;
  const nums = [25.48, 25.88, 26.32].map((x) => sec(x) - o);
  const intro = 1 - ramp(g, sec(27.3), sec(27.7));
  const look = ramp(g, sec(30.56), sec(31.1));
  const line = ramp(g, sec(30.9), sec(31.8));
  const sw = ramp(g, sec(29.42), sec(29.42) + 60, 0, 1, ease);
  const scene = ramp(g, sec(27.4), sec(27.9));
  return (
    <AbsoluteFill>
      <Room>
        <g opacity={scene}>
          <Cam k={[[0, 1.05, 540, 1100], [sec(30.4) - o, 1.05, 540, 1100], [sec(31.2) - o, 0.95, 520, 1060]]}>
            {/* window with tree far away */}
            <rect x={40} y={760} width={360} height={400} rx={16} fill="#9FD6EE" />
            <rect x={40} y={1030} width={360} height={130} fill="#7CC38F" />
            <g transform="translate(150 1040)">
              <Tree s={0.6} />
            </g>
            <rect x={40} y={760} width={360} height={400} rx={16} fill="none" stroke={P.white} strokeWidth={18} />
            <line x1={220} y1={760} x2={220} y2={1160} stroke={P.white} strokeWidth={12} />
            {/* desk */}
            <rect x={380} y={1270} width={700} height={36} rx={10} fill={P.wood} />
            <g transform={`translate(760 1330) scale(1.1)`}>
              <Person tilt={interpolate(look, [0, 1], [-14, 6])} blink={autoBlink(g, 80)} lookX={interpolate(look, [0, 1], [-4, -9])} lookY={interpolate(look, [0, 1], [6, -4])} phone={look < 0.5} beam={1 - look * 2} smile={0.4 + look * 0.4} />
            </g>
            {/* 6 m dashed line */}
            <line x1={640} y1={1040} x2={640 - 420 * line} y2={1040 - 20 * line} stroke={P.yel} strokeWidth={8} strokeDasharray="20 14" strokeLinecap="round" />
            <g opacity={line} transform="translate(420 975)">
              <rect x={-70} y={-48} width={140} height={84} rx={42} fill={P.yel} />
              <text x={0} y={18} textAnchor="middle" fontFamily={BIG} fontWeight={700} fontSize={56} fill={P.hair}>
                6 м
              </text>
            </g>
          </Cam>
        </g>
      </Room>
      {/* phase A: big 20-20-20 */}
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, opacity: intro}}>
        <Script text="Мұның алдын алу үшін" start={6} size={60} />
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 20}}>
          {nums.map((n, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span style={{fontFamily: BIG, fontWeight: 700, fontSize: 160, color: '#fff', opacity: ramp(f, n - 2, n + 2), margin: '0 6px'}}>–</span>}
              <Big text="20" start={n} size={260} echo={false} />
            </React.Fragment>
          ))}
        </div>
        <Big text="ЕРЕЖЕСІ" start={sec(26.54) - o} size={110} color="#fff" echo={false} />
      </div>
      {/* phase B: three steps */}
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, opacity: scene}}>
        <div style={{fontFamily: BIG, fontWeight: 700, fontSize: 64, color: '#fff', textAlign: 'center', opacity: 0.9}}>20–20–20 ЕРЕЖЕСІ</div>
        {[
          {t: 'ӘР 20 МИНУТ САЙЫН', at: sec(27.82) - o},
          {t: '20 СЕКУНД', at: sec(29.42) - o},
          {t: '6 МЕТР ҚАШЫҚТЫҚҚА ҚАРАҢЫЗ', at: sec(30.56) - o},
        ].map((s, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 4}}>
            <Big text={s.t} start={s.at} size={i === 2 ? 76 : 96} echo={false} />
          </div>
        ))}
      </div>
      {/* stopwatch counting 20 sec */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <g transform={`translate(940 ${860}) scale(${useSpr(sec(29.42) - o)})`} opacity={scene}>
          <Stopwatch p={sw} r={62} />
        </g>
        <g transform={`translate(940 ${700}) scale(${useSpr(sec(27.82) - o)})`} opacity={scene}>
          <WallClock t={ramp(g, sec(27.82), sec(29.2)) * 4} r={60} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- 6. Ophthalmology cabinet (32.7 – 38.4 s) ---------- */
const CHART = ['Ш Б', 'М Н К', 'Ы М Б Ш', 'Б Ы Н К М', 'И Н Ш М К'];
export const F6: React.FC<{o: number}> = ({o}) => {
  const f = useCurrentFrame();
  const g = f + o;
  const lamp = (Math.sin(g / 6) + 1) / 2;
  return (
    <AbsoluteFill>
      <Room>
        <Cam k={[[0, 1.15, 560, 1080], [170, 1.0, 540, 1060]]}>
          {/* eye chart lightbox */}
          <rect x={770} y={680} width={250} height={380} rx={14} fill={P.white} />
          {CHART.map((r, i) => (
            <text key={i} x={895} y={760 + i * 62 - i * i * 3} textAnchor="middle" fontFamily={BIG} fontWeight={700} fontSize={66 - i * 11} fill={P.hair} letterSpacing={4}>
              {r}
            </text>
          ))}
          {/* table */}
          <rect x={250} y={1150} width={560} height={34} rx={10} fill={P.wood} />
          <rect x={500} y={1184} width={50} height={300} fill="#3F4552" />
          {/* slit lamp */}
          <rect x={360} y={1100} width={330} height={56} rx={14} fill="#565D6B" />
          <rect x={385} y={820} width={18} height={290} rx={8} fill="#C9D2DA" />
          <rect x={485} y={820} width={18} height={290} rx={8} fill="#C9D2DA" />
          <rect x={385} y={820} width={118} height={16} rx={8} fill="#C9D2DA" />
          <rect x={408} y={1000} width={74} height={18} rx={9} fill={P.hair} />
          <rect x={570} y={930} width={30} height={170} rx={10} fill="#C9D2DA" />
          <g transform="rotate(-6 590 930)">
            <rect x={530} y={880} width={150} height={70} rx={26} fill="#E8EDF1" />
            <rect x={495} y={895} width={50} height={20} rx={10} fill="#565D6B" />
            <rect x={495} y={922} width={50} height={20} rx={10} fill="#565D6B" />
          </g>
          <rect x={640} y={760} width={34} height={340} rx={10} fill="#C9D2DA" />
          <rect x={620} y={730} width={74} height={56} rx={16} fill="#565D6B" />
          <polygon points="630,786 520,960 560,960" fill={P.yel} opacity={0.25 + 0.35 * lamp} />
          {/* patient (faces right into lamp) */}
          <g transform="translate(250 1350) scale(-0.95 0.95)">
            <Person tilt={4} phone={false} armsDown blink={autoBlink(g, 70)} lookX={-8} lookY={2} />
          </g>
          {/* doctor (faces left) */}
          <g transform="translate(900 1420) scale(1.0)">
            <Person tilt={-8} coat bun phone={false} armsDown blink={autoBlink(g, 90, 40)} smile={0.8} />
          </g>
        </Cam>
      </Room>
      <Top>
        <Script text="Көзіңіз жиі шаршаса" start={sec(33.36) - o} size={58} />
        <BigSwap
          size={108}
          items={[
            {t: 'ОФТАЛЬМОЛОГ\nТЕКСЕРІСІ', at: sec(34.62) - o},
            {t: 'КЕЙІНГЕ\nҚАЛДЫРМАҢЫЗ!', at: sec(36.5) - o},
          ]}
        />
      </Top>
    </AbsoluteFill>
  );
};

/* ---------- 7. NARAMED finale (38.2 – 43.7 s) ---------- */
export const F7: React.FC<{o: number}> = ({o}) => {
  const f = useCurrentFrame();
  const logo = useSpr(4, {damping: 13});
  const rays = ramp(f, 0, 30);
  return (
    <AbsoluteFill>
      <Room band={false}>
        <g transform={`translate(540 610) rotate(${f * 0.3})`} opacity={0.08 * rays}>
          {Array.from({length: 16}, (_, i) => (
            <polygon key={i} points="0,0 -60,-900 60,-900" fill="#fff" transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
        <circle cx={540} cy={610} r={255 * logo} fill="none" stroke={P.yel} strokeWidth={8} opacity={0.9} strokeDasharray={`${rays * 1900} 2000`} transform="rotate(-90 540 610)" />
      </Room>
      <div
        style={{
          position: 'absolute',
          left: 330,
          top: 400,
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: '#fff',
          overflow: 'hidden',
          transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)`,
        }}
      >
        <Img src={staticFile('logo.png')} style={{width: 396, height: 396, margin: 12, objectFit: 'contain'}} />
      </div>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0}}>
        <Big text="NARAMED" start={22} size={170} echo={false} />
      </div>
      <div style={{position: 'absolute', top: 205, left: 40, right: 40}}>
        <Script text="Офтальмолог қабылдауына жазылыңыз" start={sec(40.5) - o} size={52} />
      </div>
      <div style={{position: 'absolute', top: 1070, left: 40, right: 40}}>
        <Big text={'КӨЗ САУЛЫҒЫҢЫЗДЫ\nТЕКСЕРТІҢІЗ!'} start={sec(41.66) - o} size={92} color="#fff" echo={false} />
      </div>
    </AbsoluteFill>
  );
};
