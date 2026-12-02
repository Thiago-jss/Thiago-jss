// 02/03/04 — the three featured projects. Each card keeps the upstream layout:
// copy, tags and a call to action on the left, a window with evidence on the right.
//
// Adapted, with the author's permission, from Olivier Rubinger's src/projects.mjs
// (github.com/olivierrubinger/olivierrubinger @ dfb3ca72eaf1ee2fa7adc39ee9442a5ea070cac7).
// browser(), tags(), cta() and the card composition are his. The copy, the diagrams
// and the evidence come from the public repositories of each project:
//   CatalogGate  README.md, section "Validação"   (Thiago-jss/cataloggate @ 5110c30)
//   DockFlow     docs/verificacao.md, README.md   (Thiago-jss/dockflow    @ 264fa70)
//   RuleTrace    docs/results.md                  (Thiago-jss/ruletrace   @ 45b6833)
// The only screenshot is DockFlow's docs/imagens/painel.png (MIT, fictitious data),
// vendored unmodified in ../media. CatalogGate and RuleTrace use original diagrams.
import fs from 'node:fs';
import { Svg, T, measure, wrap, clipCard, dotPattern, n } from './lib.mjs';

const W = 840;
const H = 340;
const media = (file) => fs.readFileSync(new URL(`../media/${file}`, import.meta.url));

// Window chrome shared by the three cards (upstream browser()). With `img`, the
// screenshot pans between stops; with `body`, the viewport holds a diagram.
function browser(s, o) {
  const { x, y, w, h, url, img, imgW, imgH, body = '', bar, barText, frameFill, stroke, pill, id } = o;
  const barH = 30;
  const vh = h - barH;
  let view = body;
  if (img) {
    const fullW = imgW;
    const fullH = imgH;
    const dx = fullW - w;
    const dy = fullH - vh;
    s.css(`
      .${id}s{animation:${id}s 16s cubic-bezier(.65,0,.35,1) infinite}
      @keyframes ${id}s{
        0%,14%{transform:translate(0,0)}
        24%,38%{transform:translate(0,-${n(dy * 0.55)}px)}
        48%,62%{transform:translate(-${n(dx)}px,-${n(dy)}px)}
        72%,86%{transform:translate(-${n(dx * 0.4)}px,-${n(dy)}px)}
        96%,100%{transform:translate(0,0)}}
    `);
    view = `<g class="${id}s"><image href="${img}" x="${x}" y="${y + barH}" width="${n(fullW)}" height="${n(fullH)}"/></g>` + body;
  }
  s.def(`<clipPath id="${id}v"><rect x="${x}" y="${y + barH}" width="${w}" height="${vh}" rx="0"/></clipPath>`);
  s.def(`<clipPath id="${id}w"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>`);
  const urlW = measure(url, 'mono400', 10.5) + 34;
  return [
    `<g clip-path="url(#${id}w)">`,
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${frameFill}"/>`,
    `<rect x="${x}" y="${y}" width="${w}" height="${barH}" fill="${bar}"/>`,
    [0, 1, 2].map((i) => `<circle cx="${x + 15 + i * 13}" cy="${y + barH / 2}" r="4" fill="${barText}" opacity=".35"/>`).join(''),
    `<rect x="${n(x + w / 2 - urlW / 2)}" y="${y + 7}" width="${n(urlW)}" height="16" rx="8" fill="${pill}"/>`,
    `<path transform="translate(${n(x + w / 2 - urlW / 2 + 10)} ${y + 11}) scale(.33)" d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z" stroke="${barText}" stroke-width="3" fill="none" opacity=".7"/>`,
    s.text(url, { x: x + w / 2 + 7, y: y + 18.6, font: 'mono400', size: 10.5, fill: barText, anchor: 'middle' }),
    `<g clip-path="url(#${id}v)">${view}</g>`,
    `</g>`,
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="12" stroke="${stroke}"/>`,
  ];
}

// Pill row (tags), returns svg + width used.
function tags(s, list, x, y, o) {
  let cx = x;
  const out = [];
  for (const t of list) {
    const tw = measure(t, 'mono500', 9.5, 1) + 18;
    out.push(
      `<rect x="${n(cx)}" y="${y - 13}" width="${n(tw)}" height="19" rx="9.5" stroke="${o.stroke}" fill="${o.fill ?? 'none'}"/>`,
      s.text(t, { x: cx + tw / 2, y: y, font: 'mono500', size: 9.5, ls: 1, fill: o.text, anchor: 'middle' }),
    );
    cx += tw + 6;
  }
  return out.join('');
}

function cta(s, text, x, y, o) {
  const tw = measure(text, o.font, 12.5) + 50;
  return [
    `<g class="cta">`,
    `<rect x="${x}" y="${y}" width="${n(tw)}" height="34" rx="17" fill="${o.bg}"/>`,
    s.text(text, { x: x + 18, y: y + 21.5, font: o.font, size: 12.5, fill: o.fg }),
    `<g class="nudge"><path d="M${n(x + tw - 26)} ${y + 17}h9m-3.5-3.5 3.5 3.5-3.5 3.5" stroke="${o.fg}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    `</g>`,
  ].join('');
}

// Decorative motion only: every element is complete without animation, so the
// reduced-motion rule simply stops it.
const COMMON_CSS = `
  .nudge{animation:nudge 2.2s ease-in-out infinite}
  @keyframes nudge{0%,60%,100%{transform:translateX(0)}30%{transform:translateX(3px)}}
  .pkt{animation:pkt 5.6s cubic-bezier(.45,0,.55,1) infinite}
  .pulse{animation:pulse 2.4s ease-in-out infinite}
  @keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
  .grow{transform-box:fill-box;transform-origin:left center;animation:grow 1.4s cubic-bezier(.2,.7,.2,1) .4s both}
  @keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .blink{animation:blink 1.05s steps(1,end) infinite}
  @keyframes blink{0%{opacity:1}50%{opacity:0}}
`;
const REDUCED = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

const BG = '#050506';
const CHROME = { bar: '#111114', barText: '#8B8B94', frameFill: '#0C0C0E', stroke: T.line2, pill: '#1A1A1F' };
const X = 40;

// Shared left column: label, name, two-line tagline, description, tags, link.
const LEFT_MAX = 392; // the evidence window starts at x=440
function card(s, c) {
  const fits = [
    [c.name, 'sans700', 42, -1.2], [c.line1, 'sans600', 17, 0], [c.line2, 'serifI', 21, 0],
  ];
  for (const [t, f, size, ls] of fits)
    if (measure(t, f, size, ls) > LEFT_MAX) throw new Error(`${c.name}: "${t}" overflows the left column`);
  const tagW = c.tags.reduce((a, t) => a + measure(t, 'mono500', 9.5, 1) + 24, -6);
  if (tagW > LEFT_MAX) throw new Error(`${c.name}: tags overflow the left column`);
  if (wrap(c.desc, 'sans400', 12.5, 350).length > 3) throw new Error(`${c.name}: description exceeds three lines`);
  s.css(COMMON_CSS + REDUCED);
  s.def(
    dotPattern(`${c.id}dots`, 11, 0.9, '#fff', 0.13),
    `<radialGradient id="${c.id}m1" cx="22%" cy="8%" r="38%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${c.id}m2" cx="96%" cy="92%" r="40%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
    `<mask id="${c.id}mask"><rect width="${W}" height="${H}" fill="url(#${c.id}m1)"/><rect width="${W}" height="${H}" fill="url(#${c.id}m2)"/></mask>`,
    `<radialGradient id="${c.id}glow"><stop offset="0" stop-color="${T.lime}" stop-opacity=".10"/><stop offset="1" stop-color="${T.lime}" stop-opacity="0"/></radialGradient>`,
  );
  const clip = clipCard(s, `${c.id}c`);
  s.add(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="${BG}" stroke="${T.line}"/>`, `<g ${clip}>`);
  s.add(`<rect width="${W}" height="${H}" fill="url(#${c.id}dots)" mask="url(#${c.id}mask)"/>`);
  s.add(`<ellipse cx="640" cy="200" rx="260" ry="170" fill="url(#${c.id}glow)"/>`);
  s.add(
    s.text([{ t: c.num, fill: T.lime }, { t: `  /  ${c.kind}`, fill: T.muted }, { t: '  ·  PERSONAL PROJECT', fill: T.faint }], {
      x: X, y: 46, font: 'mono500', size: 11, ls: 1.4,
    }),
    s.text(c.name, { x: X - 2, y: 102, font: 'sans700', size: 42, ls: -1.2, fill: T.text }),
    s.text(c.line1, { x: X, y: 140, font: 'sans600', size: 17, fill: '#fff' }),
    s.text(c.line2, { x: X, y: 163, font: 'serifI', size: 21, fill: 'rgba(255,255,255,.82)' }),
  );
  wrap(c.desc, 'sans400', 12.5, 350).forEach((l, i) =>
    s.add(s.text(l, { x: X, y: 194 + i * 18.5, font: 'sans400', size: 12.5, fill: T.muted })),
  );
  s.add(tags(s, c.tags, X, 263, { stroke: T.line2, text: '#A5A5AE' }));
  s.add(cta(s, c.repo, X, 280, { bg: T.lime, fg: '#10140A', font: 'sans600' }));
}

// A small rounded node for the diagrams.
function node(s, x, y, w, label, o = {}) {
  const h = o.h ?? 24;
  const lit = o.lit;
  return (
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${h}" rx="6" fill="${lit ? '#1A2008' : '#121215'}" stroke="${lit ? T.limeDim : T.line2}"/>` +
    s.text(label, { x: x + w / 2, y: y + h / 2 + 3.6, font: 'mono500', size: 10, fill: lit ? T.lime : '#C9C9D1', anchor: 'middle' })
  );
}
const arrow = (x1, x2, y) =>
  `<path d="M${n(x1)} ${n(y)}H${n(x2 - 1)}m-3.5-3.5 3.5 3.5-3.5 3.5" stroke="${T.faint}" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

// A lime packet that travels along a horizontal line and back to the start.
function packet(s, id, x1, x2, y) {
  s.css(`@keyframes ${id}{0%{transform:translateX(0);opacity:0}6%{opacity:1}80%{transform:translateX(${n(x2 - x1)}px);opacity:1}88%,100%{transform:translateX(${n(x2 - x1)}px);opacity:0}}`);
  return `<g class="pkt" style="animation-name:${id}"><circle cx="${n(x1)}" cy="${n(y)}" r="7" fill="${T.lime}" opacity=".18"/><circle cx="${n(x1)}" cy="${n(y)}" r="2.6" fill="${T.lime}"/></g>`;
}

// ------------------------------------------------------------- CatalogGate
async function cataloggate() {
  const s = new Svg(
    W, H,
    'CatalogGate (NestJS, personal project): supplier catalog batches go through import, audit, human review and versioned publication. ' +
      'Validation from the README: lint, typecheck and tests; HTTP tests against real PostgreSQL, MongoDB, RabbitMQ and Redis; CI stops and restarts RabbitMQ, Redis, the worker and MongoDB.',
  );
  card(s, {
    id: 'cg', num: '02', kind: 'NESTJS', name: 'CatalogGate',
    line1: 'Supplier catalogs, audited asynchronously',
    line2: 'and reviewed before they reach stock.',
    desc: 'Import, audit, human review, versioned publication. A transactional outbox feeds a RabbitMQ worker; audits live in MongoDB and Redis caches reports.',
    tags: ['NESTJS', 'POSTGRESQL', 'MONGODB', 'RABBITMQ', 'REDIS'],
    repo: 'Thiago-jss/cataloggate',
  });

  const x = 440, y = 34, w = 368;
  const body = [];
  // pipeline
  const steps = ['import', 'audit', 'review', 'publish'];
  const nw = 70, gap = 16;
  const px = x + (w - (steps.length * nw + (steps.length - 1) * gap)) / 2;
  const py = y + 50;
  body.push(s.text('// batch lifecycle', { x: x + 18, y: py - 8, font: 'mono400', size: 10, fill: T.faint }));
  steps.forEach((t, i) => {
    const nx = px + i * (nw + gap);
    body.push(node(s, nx, py, nw, t, { lit: i === steps.length - 1 }));
    if (i < steps.length - 1) body.push(arrow(nx + nw + 3, nx + nw + gap - 2, py + 12));
  });
  body.push(packet(s, 'cgp', px + 6, px + 3 * (nw + gap) + nw - 6, py + 30));
  // async hand-off
  const ay = py + 46;
  const parts = [['outbox', 66], ['RabbitMQ', 78], ['worker', 66]];
  const aw = parts.reduce((a, [, pw]) => a + pw, 0) + 2 * 22;
  let ax = x + (w - aw) / 2;
  parts.forEach(([t, pw], i) => {
    body.push(node(s, ax, ay, pw, t, { h: 22 }));
    if (i < parts.length - 1) body.push(arrow(ax + pw + 3, ax + pw + 20, ay + 11));
    ax += pw + 22;
  });
  // validation transcript (README, section "Validação")
  const ty = ay + 50;
  body.push(
    `<path d="M${x + 18} ${ty - 16.5}H${x + w - 18}" stroke="${T.line}" stroke-dasharray="2 4"/>`,
    s.text([{ t: '$ ', fill: T.lime }, { t: 'docker compose run --rm checks', fill: T.text }], { x: x + 18, y: ty, font: 'mono400', size: 10.5 }),
  );
  const checks = [
    ['lint · typecheck · unit tests'],
    ['HTTP tests on real PostgreSQL, MongoDB,', 'RabbitMQ and Redis'],
    ['CI stops and restarts RabbitMQ, Redis,', 'the worker and MongoDB'],
  ];
  let cy = ty + 20;
  checks.forEach((lines) => {
    lines.forEach((l, j) => {
      if (j === 0)
        body.push(`<path d="M${x + 19} ${cy - 3.6}l2.6 2.6 4.8-5.6" stroke="${T.lime}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      body.push(s.text(l, { x: x + 18 + 12.6, y: cy, font: 'mono400', size: 10.5, fill: '#C9C9D1' }));
      cy += 15;
    });
    cy += 2;
  });
  body.push(`<rect class="blink" x="${x + 18}" y="${cy - 9}" width="6.3" height="11" fill="${T.lime}" opacity=".9"/>`);

  s.add(browser(s, { id: 'cgw', x, y, w, h: 272, url: 'README.md · Validação', body: body.join(''), ...CHROME }));
  s.add('</g>');
  return s.render();
}

// ---------------------------------------------------------------- DockFlow
async function dockflow() {
  const s = new Svg(
    W, H,
    'DockFlow (C# and .NET, personal project): dock scheduling and yard control. Screenshot of the dock board with fictitious data. ' +
      'Lab result from docs/verificacao.md: 100 concurrent bookings for the same dock and window, 1 HTTP 201 and 99 HTTP 409.',
  );
  card(s, {
    id: 'df', num: '03', kind: 'C# · .NET', name: 'DockFlow',
    line1: 'Dock scheduling and yard control',
    line2: 'for distribution centres.',
    desc: 'Carriers book via API, the gate logs arrivals and operators run each unload on a live board. PostgreSQL, not a pre-check, rejects overlapping bookings.',
    tags: ['ASP.NET CORE', 'POSTGRESQL', 'RABBITMQ', 'SIGNALR'],
    repo: 'Thiago-jss/dockflow',
  });

  const x = 440, y = 34, w = 368, h = 272;
  // lab strip over the screenshot: 100 attempts, one accepted
  const sy = y + h - 46;
  const dots = [];
  for (let i = 0; i < 100; i++) {
    const cx = x + 66 + (i % 25) * 5.2;
    const cyy = sy + 14 + Math.floor(i / 25) * 6;
    dots.push(i === 0
      ? `<circle class="pulse" cx="${n(cx)}" cy="${n(cyy)}" r="2.4" fill="${T.lime}"/>`
      : `<circle cx="${n(cx)}" cy="${n(cyy)}" r="1.7" fill="#3A3A43"/>`);
  }
  const strip = [
    `<rect x="${x}" y="${sy}" width="${w}" height="46" fill="#0C0C0E" opacity=".94"/>`,
    `<path d="M${x} ${sy + 0.5}H${x + w}" stroke="${T.line2}"/>`,
    `<rect x="${x + 14}" y="${sy + 14}" width="38" height="18" rx="5" fill="${T.lime}" fill-opacity=".1" stroke="${T.lime}" stroke-opacity=".55"/>`,
    s.text('LAB', { x: x + 33, y: sy + 26.6, font: 'mono500', size: 10, ls: 1, fill: T.lime, anchor: 'middle' }),
    dots.join(''),
    s.text([{ t: '1', fill: T.lime }, { t: ' × 201', fill: T.text }, { t: '  ·  ', fill: T.ghost }, { t: '99 × 409', fill: T.muted }], {
      x: x + w - 14, y: sy + 20, font: 'mono500', size: 11, anchor: 'end',
    }),
    s.text('same dock & window', { x: x + w - 14, y: sy + 35, font: 'mono400', size: 9.5, fill: T.faint, anchor: 'end' }),
  ].join('');

  s.add(
    browser(s, {
      id: 'dfw', x, y, w, h, url: 'localhost · fictitious data',
      img: 'data:image/png;base64,' + media('dockflow-painel.png').toString('base64'),
      imgW: 540, imgH: 360, body: strip, ...CHROME,
    }),
  );
  s.add('</g>');
  return s.render();
}

// --------------------------------------------------------------- RuleTrace
async function ruletrace() {
  const s = new Svg(
    W, H,
    'RuleTrace (generative AI, personal project): RAG over versioned rules filtered by effective date, with citations and abstention. ' +
      'Lab results from docs/results.md on a small fictitious corpus. Retrieval: the expected source was in the top 4 for 10 of 10 sourced questions in all six configurations. ' +
      'Generation: the default pipeline answered 8 of 10 with the expected citation and abstained in 4 of 4 cases without evidence.',
  );
  card(s, {
    id: 'rt', num: '04', kind: 'GENERATIVE AI', name: 'RuleTrace',
    line1: 'Which rule applied on this date,',
    line2: 'and where is it written?',
    desc: 'RAG over versioned rules: retrieval filters by effective date before ranking, answers cite only passages retrieved for that query, and it abstains without evidence.',
    tags: ['PYTHON', 'LANGCHAIN', 'PGVECTOR', 'OLLAMA'],
    repo: 'Thiago-jss/ruletrace',
  });

  const x = 440, y = 34, w = 368;
  const body = [];
  // flow: question + date → filter → retrieve → cite / abstain
  const fy = y + 50;
  body.push(s.text('// answer path', { x: x + 18, y: fy - 8, font: 'mono400', size: 10, fill: T.faint }));
  const flow = [['date filter', 76], ['retrieve k=4', 88], ['cite or abstain', x + w - 18 - (x + 18 + 76 + 20 + 88 + 20)]];
  let fx = x + 18;
  flow.forEach(([t, fw], i) => {
    body.push(node(s, fx, fy, fw, t, { lit: i === flow.length - 1 }));
    if (i < flow.length - 1) body.push(arrow(fx + fw + 3, fx + fw + 17, fy + 12));
    fx += fw + 20;
  });
  body.push(packet(s, 'rtp', x + 24, x + w - 24, fy + 30));

  // results, retrieval and generation kept apart
  const bar = (by, label, value, total, note) => {
    const bw = 150;
    return [
      s.text(label, { x: x + 18, y: by, font: 'mono400', size: 10.5, fill: '#C9C9D1' }),
      `<rect x="${x + 18}" y="${by + 7}" width="${bw}" height="5" rx="2.5" fill="#1E1E23"/>`,
      `<rect class="grow" x="${x + 18}" y="${by + 7}" width="${n((bw * value) / total)}" height="5" rx="2.5" fill="${T.lime}"/>`,
      s.text([{ t: `${value}/${total}`, fill: T.text }], { x: x + 18 + bw + 12, y: by + 13, font: 'mono500', size: 11 }),
      s.text(note, { x: x + w - 18, y: by + 13, font: 'mono400', size: 9.5, fill: T.faint, anchor: 'end' }),
    ].join('');
  };
  const head = (hy, t, sub) =>
    s.text([{ t, fill: T.lime }, { t: '  ' + sub, fill: T.faint }], { x: x + 18, y: hy, font: 'mono500', size: 9.5, ls: 1 });
  const ry = fy + 62;
  body.push(
    `<path d="M${x + 18} ${ry - 22.5}H${x + w - 18}" stroke="${T.line}" stroke-dasharray="2 4"/>`,
    head(ry, 'RETRIEVAL', '10 sourced questions · 6 configs'),
    bar(ry + 18, 'expected source in top 4', 10, 10, 'every config'),
    head(ry + 58, 'GENERATION', 'default hybrid + section'),
    bar(ry + 76, 'answered, expected citation', 8, 10, '2 refused'),
    bar(ry + 108, 'abstained without evidence', 4, 4, ''),
  );
  body.push(s.text('lab run · small fictitious corpus · not production', {
    x: x + w / 2, y: y + 272 - 12, font: 'mono400', size: 9.5, fill: T.faint, anchor: 'middle',
  }));

  s.add(browser(s, { id: 'rtw', x, y, w, h: 272, url: 'docs/results.md · lab', body: body.join(''), ...CHROME }));
  s.add('</g>');
  return s.render();
}

export async function build() {
  return { cataloggate: await cataloggate(), dockflow: await dockflow(), ruletrace: await ruletrace() };
}
