// 05 — professional experience rendered as `git log --graph`.
//
// Adapted, with the author's permission, from Olivier Rubinger's src/career.mjs
// (github.com/olivierrubinger/olivierrubinger @ dfb3ca72eaf1ee2fa7adc39ee9442a5ea070cac7).
// Keeps the terminal header, Git motif, and entry reveal. The hash is decorative.
import { createHash } from 'node:crypto';
import { Svg, T, measure, frame, clipCard, n } from './lib.mjs';

const W = 840;
const H = 238;
const ROLE = 'Full-Stack Developer';
const PERIOD = 'Feb 2026 – Present · Remote';
const FOCUS = 'Building full-stack SaaS with a focus on reliability and security.';

export async function build() {
  const s = new Svg(W, H, `Career as a Git log: first software engineering role, ${ROLE}. ${PERIOD}. ${FOCUS}`);
  s.css(`
    .row{animation:row .55s cubic-bezier(.2,.7,.2,1) .35s both}
    @keyframes row{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
    .pop{transform-box:fill-box;transform-origin:center;animation:pop .4s cubic-bezier(.3,1.6,.5,1) .35s both}
    @keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
    @media (prefers-reduced-motion:reduce){.row,.pop{animation:none}}
  `);
  s.add(frame(s), `<g ${clipCard(s)}>`);
  s.add(
    s.text([{ t: '05', fill: T.lime }, { t: '  /  CAREER', fill: T.muted }], { x: 32, y: 44, font: 'mono500', size: 11, ls: 1.4 }),
    s.text('first role · current', { x: W - 32, y: 44, font: 'mono500', size: 10.5, ls: 1.2, fill: T.faint, anchor: 'end' }),
    s.text([{ t: '$ ', fill: T.lime }, { t: 'git log --graph --decorate ', fill: T.text }, { t: '-1', fill: T.lime }], {
      x: 32, y: 84, font: 'mono400', size: 13,
    }),
    `<path d="M32 100.5H${W - 32}" stroke="${T.line}" stroke-dasharray="2 4"/>`,
  );

  const x = 80;
  const y = 129;
  const hash = createHash('sha1').update(ROLE + PERIOD).digest('hex').slice(0, 7);
  const ref = 'HEAD → main';
  const refX = x + measure(hash, 'mono400', 12.5) + 12;
  const refW = measure(ref, 'mono500', 10.5) + 16;
  s.add(
    `<circle class="pop" cx="54" cy="${y}" r="5.5" fill="${T.lime}"/>`,
    '<g class="row">',
    s.text(hash, { x, y: y + 4.5, font: 'mono400', size: 12.5, fill: T.muted }),
    `<rect x="${n(refX)}" y="${y - 9}" width="${n(refW)}" height="18" rx="5" fill="${T.lime}" fill-opacity=".1" stroke="${T.lime}" stroke-opacity=".55"/>`,
    s.text(ref, { x: refX + refW / 2, y: y + 3.8, font: 'mono500', size: 10.5, fill: T.lime, anchor: 'middle' }),
    s.text(ROLE, { x, y: 170, font: 'sans600', size: 23, fill: T.text }),
    s.text(PERIOD, { x, y: 194, font: 'mono500', size: 14, fill: T.lime }),
    s.text(FOCUS, { x, y: 216, font: 'sans400', size: 15, fill: T.muted }),
    '</g>',
    '</g>',
  );
  return s.render();
}
