// Builds every card except the cover into ../assets.
// Usage: node build.mjs [--check] [whoami,projects,...]
//
// Adapted, with the author's permission, from Olivier Rubinger's scripts/build.mjs
// (github.com/olivierrubinger/olivierrubinger @ dfb3ca72eaf1ee2fa7adc39ee9442a5ea070cac7).
// The cover (hero.svg, hero-still.svg) belongs to render.py and is never written here.
import fs from 'node:fs';

const OUT = new URL('../assets/', import.meta.url);
const args = process.argv.slice(2);
const check = args.includes('--check');
const only = args.find((a) => !a.startsWith('--'))?.split(',');
const PYTHON_OWNED = new Set(['hero', 'hero-still']);

const mods = {
  whoami: async (m) => ({ whoami: await m.build(), 'whoami-still': await m.build({ animated: false }) }),
  projects: (m) => m.build(),
  career: async (m) => ({ career: await m.build() }),
  stack: (m) => m.buildAll(),
  footer: async (m) => ({ footer: await m.build() }),
  buttons: (m) => m.build(),
};

fs.mkdirSync(OUT, { recursive: true });
let stale = 0;
for (const [m, run] of Object.entries(mods)) {
  if (only && !only.includes(m)) continue;
  const files = await run(await import(`./src/${m}.mjs`));
  for (const [name, svg] of Object.entries(files)) {
    if (PYTHON_OWNED.has(name)) throw new Error(`${name}.svg belongs to render.py`);
    const dest = new URL(`${name}.svg`, OUT);
    const data = svg.endsWith('\n') ? svg : svg + '\n';
    if (check) {
      const same = fs.existsSync(dest) && fs.readFileSync(dest, 'utf8') === data;
      if (!same) { console.error(`outdated: ${name}.svg`); stale++; }
      continue;
    }
    fs.writeFileSync(dest, data);
    console.log(name.padEnd(18), (data.length / 1024).toFixed(1) + ' KB');
  }
}
if (stale) process.exit(1);
