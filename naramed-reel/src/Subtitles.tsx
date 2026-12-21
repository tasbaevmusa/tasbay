import React from 'react';
import {useCurrentFrame} from 'remotion';
import words from './words.json';
import {SANS, ramp} from './flat/theme';

type W = {t: string; s: number; e: number; seg: number};
const HIDDEN_SEGS = [0, 2]; // shown as big headlines on screen
const EMOJI: [string, string][] = [
  ['ашып', '😖'],
  ['бұлыңғыр', '😵'],
  ['сирек', '👀'],
  ['құрғап', '💧'],
  ['жайсыздық', '😣'],
  ['шаршауына', '😩'],
  ['ауыруына', '🤕'],
  ['20–20–20', '✅'],
  ['минут', '⏱️'],
  ['метр', '🌳'],
  ['қалдырмаңыз', '⚠️'],
  ['офтальмологына', '👨‍⚕️'],
  ['тексертіңіз', '🩺'],
];

type Page = {words: W[]; start: number; end: number; emoji?: string};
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
    if (cur.length >= 3 || (cur.length && len > 24)) flush();
    cur.push(w);
    if (/[,.!?]$/.test(w.t) && cur.length >= 2) flush();
  });
  flush();
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.6) : p.end + 0.6;
    const txt = p.words.map((w) => w.t.toLowerCase()).join(' ');
    p.emoji = EMOJI.find(([k]) => txt.includes(k))?.[1];
  });
  return pages;
};
const PAGES = buildPages();

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const page = PAGES.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page) return null;
  const pf = (page.start - 0.05) * 30;
  const inP = ramp(f, pf, pf + 5);
  const words = page.words.map((w) => w.t.replace(/[.,]$/, ''));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1360, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          background: '#fff',
          color: '#111',
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 54,
          lineHeight: 1.18,
          padding: '8px 22px 12px',
          borderRadius: 4,
          textAlign: 'center',
          maxWidth: 940,
          opacity: inP,
          transform: `scale(${0.85 + 0.15 * inP})`,
          boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
        }}
      >
        {words.map((w, i) => {
          const ws = page.words[i];
          const spoken = t >= ws.s - 0.05;
          return (
            <span key={i} style={{opacity: spoken ? 1 : 0.35}}>
              {i > 0 ? ' ' : ''}
              {w}
              {i === 0 && page.emoji && words.length === 1 ? ` ${page.emoji}` : ''}
            </span>
          );
        })}
        {page.emoji && words.length > 1 ? ` ${page.emoji}` : ''}
      </div>
    </div>
  );
};
