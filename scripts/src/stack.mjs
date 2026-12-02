// 06 — stack as a 60% mechanical keyboard (TJ-60); keys press themselves and
// light up in each technology's brand colour, then fade out as an afterglow.
//
// Adapted, with the author's permission, from Olivier Rubinger's src/stack.mjs
// (github.com/olivierrubinger/olivierrubinger @ dfb3ca72eaf1ee2fa7adc39ee9442a5ea070cac7).
// Geometry, key travel and glow are his; rows, categories and copy are Thiago's.
// Each technology key carries a mark and one short caption below it; full names
// live in each key's <title>, the SVG description and the README legend.
// Marks: Simple Icons 16.35.0 (CC0-1.0; per-logo terms in docs/THIRD_PARTY_NOTICES.md),
// the official LangChain symbol (../media, unmodified, never recoloured), and
// neutral glyphs drawn here where the package has no logo we may use
// (Vue.js is CC BY-NC-SA there; pgvector, Oracle and AWS are absent).
// Trademarks belong to their owners.
import fs from 'node:fs';
import * as si from 'simple-icons';
import { Svg, T, measure, frame, clipCard, icon, esc, rng, n } from './lib.mjs';

const W = 840;

// Official LangChain symbol, 120 × 120, embedded as supplied (colour and proportions).
const LANGCHAIN = fs
  .readFileSync(new URL('../media/langchain-symbol-lightblue.svg', import.meta.url), 'utf8')
  .replace(/^\s*<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')
  .trim();

// Neutral stroked glyphs on a 24-unit grid, for technologies without a usable logo.
const GLYPH = {
  braces: 'M9 4C7 4 6 5 6 7v2.5C6 11 5 12 3.5 12 5 12 6 13 6 14.5V17c0 2 1 3 3 3M15 4c2 0 3 1 3 3v2.5c0 1.5 1 2.5 2.5 2.5-1.5 0-2.5 1-2.5 2.5V17c0 2-1 3-3 3',
  vector: 'M4 20h16M4 20V4M4 20 16 8m0 0h-6m6 0v6',
  cylinder: 'M5 6c0-1.66 3.13-3 7-3s7 1.34 7 3-3.13 3-7 3-7-1.34-7-3zm0 0v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3',
  cloud: 'M7 18.5h10.5a4 4 0 0 0 .4-7.98 6 6 0 0 0-11.6 1.6A3.4 3.4 0 0 0 7 18.5z',
};

// label: full name (title, README); cap: the short caption printed on the key.
const tech = (ic, label, cap, glow) => ({ kind: 'tech', mark: { si: ic }, label, cap, glow: glow ?? '#' + ic.hex, w: 1 });
const glyph = (d, label, cap, glow) => ({ kind: 'tech', mark: { glyph: GLYPH[d] }, label, cap, glow, w: 1 });
const brand = (svg, label, cap, glow) => ({ kind: 'tech', mark: { fixed: svg }, label, cap, glow, w: 1 });
const legend = (t, w = 1, o = {}) => ({ kind: 'mod', t, w, ...o });

const ROWS = [
  [
    legend('frontend', 1.5, { cat: true }),
    tech(si.siAngular, 'Angular', 'angular', '#DD0031'),
    tech(si.siReact, 'React', 'react'),
    tech(si.siNextdotjs, 'Next.js', 'next.js', '#FFFFFF'),
    tech(si.siTypescript, 'TypeScript', 'ts'),
    tech(si.siJavascript, 'JavaScript', 'js'),
    tech(si.siTailwindcss, 'Tailwind CSS', 'tw css'),
    glyph('braces', 'Vue.js', 'vue', '#4FC08D'),
    tech(si.siReactquery, 'TanStack Query (React Query)', 'query'),
    legend('9'), legend('0'), legend('-'), legend('='),
    legend('⌫', 1.5),
  ],
  [
    legend('backend', 1.5, { cat: true }),
    tech(si.siNodedotjs, 'Node.js', 'node'),
    tech(si.siNestjs, 'NestJS', 'nest'),
    tech(si.siDotnet, '.NET', '.net', '#8A63F5'),
    tech(si.siFastapi, 'FastAPI', 'fastapi'),
    tech(si.siExpress, 'Express', 'express', '#FFFFFF'),
    tech(si.siDjango, 'Django', 'django', '#44B78B'),
    legend('u'), legend('i'), legend('o'), legend('p'), legend('['), legend(']'),
    legend('\\', 1.5),
  ],
  [
    legend('data', 1.75, { cat: true }),
    tech(si.siPostgresql, 'PostgreSQL', 'pgsql', '#6C9EFF'),
    tech(si.siMongodb, 'MongoDB', 'mongo'),
    tech(si.siPrisma, 'Prisma', 'prisma', '#7C8CFF'),
    tech(si.siRedis, 'Redis', 'redis'),
    tech(si.siRabbitmq, 'RabbitMQ', 'rabbit'),
    glyph('vector', 'pgvector', 'pgvec', '#9DB8FF'),
    glyph('cylinder', 'Oracle Database', 'oracle', '#FF5A4E'),
    legend('k'), legend('l'), legend(';'), legend("'"),
    legend('ship ↵', 2.25, { accent: true }),
  ],
  [
    legend('devops', 2.25, { cat: true }),
    tech(si.siDocker, 'Docker', 'docker'),
    tech(si.siGithubactions, 'GitHub Actions', 'actions'),
    tech(si.siLinux, 'Linux', 'linux'),
    tech(si.siGit, 'Git', 'git'),
    glyph('cloud', 'AWS', 'aws', '#FF9900'),
    tech(si.siNginx, 'NGINX', 'nginx', '#18B84A'),
    legend('m'), legend(','), legend('.'), legend('/'),
    legend('shift ⇧', 2.75),
  ],
  [
    legend('applied ai', 2.25, { cat: true }),
    tech(si.siPython, 'Python', 'python', '#FFD43B'),
    brand(LANGCHAIN, 'LangChain', 'lchain', '#7FC8FF'),
    tech(si.siOllama, 'Ollama', 'ollama', '#FFFFFF'),
    legend('build · test · ship', 6.25, { space: true }),
    legend('cmd', 1.25), legend('fn', 1), legend('ctrl', 1.25),
  ],
];
const DAILY = new Set(['TypeScript', 'Node.js', 'NestJS', 'Angular']);

const CATS = ROWS.map((row) => [row[0].t, row.filter((k) => k.kind === 'tech').map((k) => k.label)]);
export const STACK_TEXT = CATS.map(([cat, names]) => `${cat}: ${names.join(', ')}`).join('. ');

for (const row of ROWS) {
  const units = row.reduce((sum, k) => sum + k.w, 0);
  if (Math.abs(units - 15) > 1e-9) throw new Error(`row ${row[0].t} is ${units}u, expected 15u`);
}
const TECH = ROWS.flat().filter((k) => k.kind === 'tech');
if (new Set(TECH.map((k) => k.label)).size !== TECH.length) throw new Error('duplicate technology key');
if (TECH.some((k) => !k.cap || !k.glow)) throw new Error('every technology key needs a caption and a glow colour');

// A key's mark in a size × size box. Simple Icons and glyphs take `color`;
// the LangChain symbol keeps its own colour.
const CAPTION = { font: 'mono500', size: 7.4 };
function mark(k, x, y, size, color) {
  if (k.mark.si) return icon(k.mark.si, x, y, size, color);
  if (k.mark.glyph)
    return `<path transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})" d="${k.mark.glyph}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="0 0 120 120" fill="none">${k.mark.fixed}</svg>`;
}

export async function build({ animated = true } = {}) {
  const caseX = 28;
  const caseY = 76;
  const caseW = W - 56;
  const pad = 16;
  const strip = 26;
  const u = (caseW - pad * 2) / 15;
  const gap = 5;
  const kbH = u * 5;
  const caseH = strip + kbH + pad + 10;
  const H = caseY + caseH + 56;
  const s = new Svg(W, H, `TJ-60 stack keyboard. ${STACK_TEXT}.`);
  const rand = rng(5);

  // press order: shuffled tech keys, one every STEP seconds
  const techKeys = ROWS.flat().filter((k) => k.kind === 'tech');
  const order = techKeys.map((k) => [rand(), k]).sort((a, b) => a[0] - b[0]).map(([, k]) => k);
  const STEP = 0.42;
  const CYCLE = n(order.length * STEP);
  order.forEach((k, i) => (k.delay = n(i * STEP - CYCLE)));
  const pct = (sec) => n((sec / CYCLE) * 100);

  if (animated) s.css(`
    .kp{animation:kp ${CYCLE}s infinite}
    @keyframes kp{0%{transform:translateY(0)}${pct(0.06)}%,${pct(0.22)}%{transform:translateY(2.6px)}${pct(0.34)}%,100%{transform:translateY(0)}}
    .lit{opacity:0;animation:lit ${CYCLE}s infinite}
    @keyframes lit{0%{opacity:0}${pct(0.06)}%{opacity:1}${pct(1.4)}%{opacity:1}${pct(2.6)}%,100%{opacity:0}}
    .led{animation:led 1.6s steps(1,end) infinite}
    @keyframes led{0%{opacity:1}50%{opacity:.15}}
    @media (prefers-reduced-motion:reduce){.kp,.lit,.led{animation:none}}
  `);
  s.def(
    `<linearGradient id="cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2A30"/><stop offset="1" stop-color="#1F1F24"/></linearGradient>`,
    `<linearGradient id="capA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6FF4D"/><stop offset="1" stop-color="#BDEB27"/></linearGradient>`,
    `<linearGradient id="case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18181C"/><stop offset="1" stop-color="#0F0F12"/></linearGradient>`,
  );

  const clip = clipCard(s);
  s.add(frame(s), `<g ${clip}>`);
  s.add(
    s.text([{ t: '06', fill: T.lime }, { t: '  /  STACK', fill: T.muted }], { x: 32, y: 44, font: 'mono500', size: 11, ls: 1.4 }),
    s.text('frontend · backend · data · devops · applied ai', { x: W - 32, y: 44, font: 'mono500', size: 10.5, ls: 0.6, fill: T.faint, anchor: 'end' }),
  );

  // case
  s.add(
    `<rect x="${caseX}" y="${caseY + 6}" width="${caseW}" height="${caseH}" rx="18" fill="#000" opacity=".5"/>`,
    `<rect x="${caseX}" y="${caseY}" width="${caseW}" height="${caseH}" rx="18" fill="url(#case)" stroke="#26262C"/>`,
    `<path d="M${caseX + 18} ${caseY + 1.5}H${caseX + caseW - 18}" stroke="#fff" stroke-opacity=".07"/>`,
    s.text([{ t: 'TJ-60', fill: T.muted }, { t: '  stack edition', fill: T.faint }], { x: caseX + pad + 2, y: caseY + 18, font: 'mono500', size: 9.5, ls: 1 }),
  );
  const ledX = caseX + caseW - pad - 4;
  s.add(
    `<circle cx="${ledX}" cy="${caseY + 14.5}" r="2.6" fill="${T.lime}"/>`,
    `<circle${animated ? ' class="led"' : ''} cx="${ledX - 14}" cy="${caseY + 14.5}" r="2.6" fill="${T.limeDim}"/>`,
    `<circle cx="${ledX - 28}" cy="${caseY + 14.5}" r="2.6" fill="#2C2C33"/>`,
  );
  const plateY = caseY + strip;
  s.add(`<rect x="${caseX + pad - 6}" y="${plateY - 6}" width="${caseW - pad * 2 + 12}" height="${kbH + 12}" rx="10" fill="#08080A"/>`);

  // keys
  ROWS.forEach((row, r) => {
    let x = caseX + pad;
    const y = plateY + r * u;
    for (const k of row) {
      const kw = k.w * u - gap;
      const kh = u - gap;
      const kx = x + gap / 2;
      const ky = y + gap / 2;
      const accent = k.accent;
      const skirt = accent ? '#93B51A' : '#141417';
      const top = accent ? 'url(#capA)' : 'url(#cap)';
      const tx = kx + 4.5, ty = ky + 2.5, tw = kw - 9, th = kh - 9;
      const inner = [];
      if (k.kind === 'tech') {
        // mark in the upper face, one short caption centred directly below it
        const is = 18.5;
        const ix = tx + tw / 2 - is / 2;
        const iy = ty + 5.5;
        if (measure(k.cap, CAPTION.font, CAPTION.size) > tw - 4) throw new Error(`caption "${k.cap}" is wider than its key`);
        inner.push(`<title>${esc(k.label)}</title>`);
        inner.push(mark(k, ix, iy, is, '#7E7E88'));
        if (animated && !k.mark.fixed) inner.push(`<g class="lit" style="animation-delay:${k.delay}s">${mark(k, ix, iy, is, k.glow)}</g>`);
        inner.push(s.text(k.cap, { x: tx + tw / 2, y: ty + th - 4.5, font: CAPTION.font, size: CAPTION.size, fill: T.faint, anchor: 'middle', attrs: 'data-caption=""' }));
        if (DAILY.has(k.label)) inner.push(`<circle cx="${n(tx + tw - 4.5)}" cy="${n(ty + 4.5)}" r="1.8" fill="${T.lime}"/>`);
      } else {
        const fill = accent ? '#1A2105' : k.cat ? T.lime : k.space ? T.faint : '#4A4A53';
        const size = k.t.length === 1 ? 11 : 8.6;
        if (k.space) inner.push(s.text(k.t, { x: tx + tw / 2, y: ty + th / 2 + 3.5, font: 'mono500', size: 9, ls: 1, fill, anchor: 'middle' }));
        else inner.push(s.text(k.t, { x: tx + 6, y: ty + 14, font: 'mono500', size, ls: k.t.length > 1 ? 0.6 : 0, fill }));
      }
      const glow =
        animated && k.kind === 'tech'
          ? `<g class="lit" style="animation-delay:${k.delay}s"><rect x="${n(kx - 3)}" y="${n(ky - 3)}" width="${n(kw + 6)}" height="${n(kh + 6)}" rx="10" fill="${k.glow}" opacity=".22"/><rect x="${n(kx - 1)}" y="${n(ky - 1)}" width="${n(kw + 2)}" height="${n(kh + 2)}" rx="8.5" fill="none" stroke="${k.glow}" stroke-opacity=".55"/></g>`
          : '';
      s.add(
        glow,
        `<rect x="${n(kx)}" y="${n(ky)}" width="${n(kw)}" height="${n(kh)}" rx="7.5" fill="${skirt}"/>`,
        `<g${animated && k.kind === 'tech' ? ` class="kp" style="animation-delay:${k.delay}s"` : ''}>`,
        `<rect x="${n(tx)}" y="${n(ty)}" width="${n(tw)}" height="${n(th)}" rx="5.5" fill="${top}"/>`,
        `<path d="M${n(tx + 5)} ${n(ty + 0.8)}H${n(tx + tw - 5)}" stroke="#fff" stroke-opacity="${accent ? 0.35 : 0.07}"/>`,
        inner.join(''),
        `</g>`,
      );
      x += k.w * u;
    }
  });

  // caption
  const cy = caseY + caseH + 34;
  const capTxt = 'typescript · node.js · nestjs · angular';
  const lead = 'daily drivers';
  const total = measure(lead, 'mono500', 11, 0.4) + 22 + measure(capTxt, 'mono400', 11);
  const cx0 = W / 2 - total / 2;
  s.add(
    `<circle cx="${n(cx0 + 3)}" cy="${cy - 4}" r="2.6" fill="${T.lime}"/>`,
    s.text(lead, { x: cx0 + 12, y: cy, font: 'mono500', size: 11, ls: 0.4, fill: T.muted }),
    s.text(capTxt, { x: cx0 + 22 + measure(lead, 'mono500', 11, 0.4), y: cy, font: 'mono400', size: 11, fill: T.faint }),
  );

  s.add('</g>');
  return s.render();
}

export async function buildAll() {
  return { 'tj-60': await build(), 'tj-60-still': await build({ animated: false }) };
}
