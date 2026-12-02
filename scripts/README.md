# Profile assets

`README.md` uses local SVGs only: no GitHub Pages, server, browser JavaScript or badge services, and rendering makes no external requests. Motion is plain SVG + CSS. Animated cards that start blank or type themselves have a finished static twin, served through `<picture>` to readers who prefer reduced motion.

Each file in `assets/` has exactly one owner:

| Output | Owner | Source |
| --- | --- | --- |
| `hero.svg`, `hero-still.svg` (cover) | `render.py` (Python standard library) | `art/hero-motion.webp`, `art/hero-still.webp` |
| `whoami.svg`, `whoami-still.svg` (terminal with ASCII globe) | `build.mjs` (Node) | `src/whoami.mjs`, `src/globe.mjs` |
| `cataloggate.svg`, `dockflow.svg`, `ruletrace.svg` | `build.mjs` | `src/projects.mjs`, `media/dockflow-painel.png` |
| `career.svg` (professional experience as `git log`) | `build.mjs` | `src/career.mjs` |
| `tj-60.svg`, `tj-60-still.svg` (stack keyboard) | `build.mjs` | `src/stack.mjs`, `media/langchain-symbol-lightblue.svg` |
| `footer.svg`, `btn-linkedin.svg` | `build.mjs` | `src/footer.mjs`, `src/buttons.mjs` |

`build.mjs` refuses to write the cover, and `render.py` writes nothing but the cover.

## Node build (every card except the cover)

Needs Node.js 20 or newer. Dependencies are pinned exactly in `package-lock.json`; `.npmrc` skips the `next` peer dependency that the `geist` package declares but the build never loads.

```sh
cd scripts
npm ci --ignore-scripts
npm run build    # writes ../assets/*.svg
npm run check    # exits 1 if an asset is out of date
```

The first build rasterises the world map into `scripts/.cache-landgrid.json` (ignored by Git, like `node_modules/`). Content lives at the top of each module in `src/`: terminal rows in `whoami.mjs`, project copy and evidence in `projects.mjs`, professional experience in `career.mjs`, keyboard rows in `stack.mjs`. The build fails if a character is missing from its embedded font, a keyboard row is not 15 units wide, or project copy overflows its column.

## Cover

```sh
python3 scripts/render.py          # regenerate assets/hero.svg and hero-still.svg
python3 scripts/render.py --check  # verify the cover is up to date
uv run scripts/animate_hero.py     # rebuild art/hero-motion.webp and hero-still.webp from the illustration
```

The cover embeds a six-second WebP loop that animates the tips of the locs; the dotted name and the shine are vector.

## Provenance

- The Node generator is adapted, with the author's permission and with attribution, from [Olivier Rubinger's profile generator](https://github.com/olivierrubinger/olivierrubinger/tree/dfb3ca72eaf1ee2fa7adc39ee9442a5ea070cac7/scripts) at commit `dfb3ca7`. His repository does not declare an open-source license. The header of each file in `src/` says what it keeps from the original and what changed. His `hero.mjs`, branding, screenshots, logos and personal content are not used.
- Project copy and numbers come from each project's public evidence: the CatalogGate [README, “Validação”](https://github.com/Thiago-jss/cataloggate/blob/main/README.md#valida%C3%A7%C3%A3o), DockFlow [`docs/verificacao.md`](https://github.com/Thiago-jss/dockflow/blob/main/docs/verificacao.md) and RuleTrace [`docs/results.md`](https://github.com/Thiago-jss/ruletrace/blob/main/docs/results.md). Lab numbers are labelled as such; RuleTrace's retrieval and generation results are reported separately.
- `media/langchain-symbol-lightblue.svg` is the official LangChain symbol from its brand assets, unmodified; see the notices.
- `media/dockflow-painel.png` is DockFlow's `docs/imagens/painel.png` (MIT, fictitious data), unmodified. CatalogGate and RuleTrace use original diagrams.
- Fonts (OFL 1.1), technology logos (Simple Icons, CC0, plus per-logo terms) and map data (Natural Earth via `world-atlas`) are listed in [`docs/THIRD_PARTY_NOTICES.md`](../docs/THIRD_PARTY_NOTICES.md).
- The cover illustration in `art/hero-scene.jpg` was found via the Pin [Anime Dread Styles](https://br.pinterest.com/pin/914019686899336675/). Thiago confirmed permission to use it in this profile. This is not a general redistribution license.
