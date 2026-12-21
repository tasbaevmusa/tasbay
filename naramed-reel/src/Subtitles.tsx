import React from 'react';
import {useCurrentFrame} from 'remotion';
import words from './words.json';
import {C, FONT, ramp} from './ui';

type W = {t: string; s: number; e: number; seg: number};
const HIDDEN_SEGS = [0, 2]; // already shown as big on-screen headlines
const KEY = [
  'шаршай', 'ашып', 'құрғап', 'бұлыңғыр', 'сирек', 'кірпік', 'жайсыздық', 'жақын', 'шаршауына', 'бас', 'ауыруына',
  '20', '6', 'минут', 'секунд', 'метр', 'тексерісті', 'қалдырмаңыз', 'нарамед', 'офтальмологына', 'тексертіңіз',
];
const isKey = (w: string) => KEY.some((k) => w.toLowerCase().replace(/[.,!?]/g, '').startsWith(k));

type Page = {words: W[]; start: number; end: number};
const buildPages = (): Page[] => {
  const all = (words as W[]).filter((w) => !HIDDEN_SEGS.includes(w.seg));
  const pages: Page[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) pages.push({words: cur, start: cur[0].s, end: cur[cur.length - 1].e});
    cur = [];
  };
  all.forEach((w, i) => {
    const prev = all[i - 1];
    if (prev && prev.seg !== w.seg) flush();
    const len = cur.map((x) => x.t).join(' ').length + w.t.length;
    if (cur.length >= 3 || (cur.length && len > 26)) flush();
    cur.push(w);
    if (/[,.!?]$/.test(w.t) && cur.length >= 2) flush();
  });
  flush();
  // extend each page until the next one starts (max +0.6 s)
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.6) : p.end + 0.6;
  });
  return pages;
};
const PAGES = buildPages();

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const page = PAGES.find((p) => t >= p.start - 0.08 && t < p.end);
  if (!page) return null;
  const pf = (page.start - 0.08) * 30;
  const inP = ramp(f, pf, pf + 7);
  const outP = ramp(f, page.end * 30 - 4, page.end * 30);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1335,
        display: 'flex',
        justifyContent: 'center',
        opacity: inP * (1 - outP),
        transform: `translateY(${(1 - inP) * 30}px) scale(${0.94 + inP * 0.06})`,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '10px 20px',
          padding: '22px 34px',
          borderRadius: 34,
          background: 'rgba(255,255,255,0.86)',
          boxShadow: '0 20px 50px rgba(11,37,69,0.14), inset 0 1px 0 #fff',
          border: '1.5px solid rgba(255,255,255,0.95)',
          backdropFilter: 'blur(14px)',
          maxWidth: 900,
        }}
      >
        {page.words.map((w, i) => {
          const spoken = t >= w.s - 0.03;
          const active = t >= w.s - 0.03 && t < w.e + 0.05;
          const key = isKey(w.t);
          const pop = ramp(f, w.s * 30 - 1, w.s * 30 + 5);
          const style: React.CSSProperties = {
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 60,
            lineHeight: 1.15,
            letterSpacing: -1,
            display: 'inline-block',
            transform: `scale(${active ? 1 + 0.08 * pop : 1})`,
            transition: 'none',
            color: spoken ? C.navy : 'rgba(22,50,79,0.32)',
            padding: key ? '0 14px 4px' : 0,
            borderRadius: 16,
          };
          if (key && spoken) {
            style.background = `linear-gradient(110deg, ${C.blue}, ${C.teal})`;
            style.color = '#fff';
            style.boxShadow = '0 10px 24px rgba(18,181,193,0.35)';
          }
          return (
            <span key={i} style={style}>
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
