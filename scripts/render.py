#!/usr/bin/env python3
'''Generate the profile cover (assets/hero.svg, assets/hero-still.svg). Python standard library only.

Every other SVG in assets/ belongs to the Node build (scripts/build.mjs); this script never writes them.'''
import argparse
import base64
from html import escape
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
OWNED = ('hero', 'hero-still')
TEXT, DIM = '#fff1df', '#c8bacc'
MONO = 'ui-monospace,Consolas,monospace'


def tx(value,x,y,size: float=16,color=TEXT,*,mono=False,bold=500,anchor='start',extra=''):
    font = MONO if mono else 'system-ui,sans-serif'
    return f'<text x="{x}" y="{y}" fill="{color}" font-family="{font}" font-size="{size}" font-weight="{bold}" text-anchor="{anchor}" {extra}>{escape(value)}</text>'


def box(x,y,w,h,fill,r=0,stroke='none'):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>'


def dot(x,y,r,color,more=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" {more}/>'


def svg(title,h,parts,css='',w=840):
    common='.soft{animation:breathe 7s ease-in-out infinite}@keyframes breathe{0%,100%{opacity:.3}50%{opacity:1}}'
    reduced='@media(prefers-reduced-motion:reduce){*{animation:none!important}}'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="label">\n<title id="label">{escape(title)}</title><style>{common}{css}{reduced}</style>\n'+'\n'.join(parts)+'\n</svg>\n'


def hero(animated=True):
    h = 360
    source = 'hero-motion.webp' if animated else 'hero-still.webp'
    art = base64.b64encode((ROOT/'art'/source).read_bytes()).decode('ascii')
    label = tx('THIAGO JESUS', 420, 253, 77, '#ffffff', bold=900, anchor='middle',
               extra='letter-spacing="1.6" textLength="526" lengthAdjust="spacingAndGlyphs"')
    parts = [f'''<defs>
<clipPath id="hero-crop"><rect width="840" height="360" rx="15"/></clipPath>
<pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r=".7" fill="#d8b9d0" opacity=".15"/></pattern>
<pattern id="pixels" width="3.9" height="3.9" patternUnits="userSpaceOnUse"><circle cx="1.95" cy="1.95" r="1.48" fill="#fff"/></pattern>
<mask id="silhouette">{label}</mask>
<mask id="halftone"><rect x="147" y="178" width="546" height="89" fill="url(#pixels)" mask="url(#silhouette)"/></mask>
<linearGradient id="shade"><stop stop-color="#081820" stop-opacity=".62"/><stop offset=".48" stop-color="#081820" stop-opacity="0"/><stop offset="1" stop-color="#081820" stop-opacity=".63"/></linearGradient>
<linearGradient id="rails" x2="0%" y2="100%"><stop stop-color="#08131a" stop-opacity=".61"/><stop offset=".16" stop-color="#08131a" stop-opacity=".10"/><stop offset=".38" stop-color="#08131a" stop-opacity="0"/><stop offset=".56" stop-color="#08131a" stop-opacity=".48"/><stop offset=".73" stop-color="#08131a" stop-opacity=".90"/><stop offset="1" stop-color="#08131a" stop-opacity="1"/></linearGradient>
<linearGradient id="name-ink" x2="0%" y2="100%"><stop stop-color="#fbffff"/><stop offset="1" stop-color="#c5edf5"/></linearGradient>
<linearGradient id="sweep"><stop stop-color="#9addff" stop-opacity="0"/><stop offset=".50" stop-color="#ecfdff"/><stop offset=".60" stop-color="#6ae6fa"/><stop offset="1" stop-color="#9addff" stop-opacity="0"/></linearGradient>
<radialGradient id="light"><stop stop-color="#46bfd7" stop-opacity=".24"/><stop offset="1" stop-color="#46bfd7" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#hero-crop)">
<rect width="840" height="360" fill="#0b0914"/>
<image href="data:image/webp;base64,{art}" width="840" height="360"/>
<ellipse class="glow" cx="510" cy="134" rx="235" ry="149" fill="url(#light)"/>
<rect width="840" height="360" fill="url(#shade)"/><rect width="840" height="360" fill="url(#rails)"/>
<rect width="840" height="360" fill="url(#grid)"/>
''']
    for i, (x, y, radius) in enumerate([(516,278,1.8),(586,329,1.6),(796,133,1.6),(746,317,2),(796,262,1.8),
                                       (466,276,1.2),(546,289,1.7),(817,207,1.3),(796,327,2.1),(581,84,1.4),
                                       (530,321,1.2),(485,122,1.5)]):
        parts.append(dot(x, y, radius, '#85e8f7', f'class="ember" style="animation-delay:-{i*.48:.2f}s" opacity=".34"'))
    parts += [dot(35, 40, 3.2, '#81e6f8'), dot(35, 40, 5.4, 'none', 'class="glow" stroke="#81e6f8"'),
              tx('~/Thiago-jss · readme.svg', 47, 44, 12, DIM, mono=True),
              tx('MINAS GERAIS, BRASIL', 805, 44, 11, TEXT, mono=True, anchor='end', extra='letter-spacing="1.35"'),
              '<path d="M147 202v-9h11m524 0h11v9M147 251v9h11m524 0h11v-9" fill="none" stroke="#9ac9d2" opacity=".49"/>',
              '<g class="title-reveal">'+label.replace('fill="#ffffff"', 'fill="#eafdff" opacity=".27"')+
              '<g mask="url(#halftone)"><rect x="147" y="177" width="546" height="89" fill="url(#name-ink)"/>'+
              '<rect class="sweep" x="-185" y="173" width="172" height="95" fill="url(#sweep)"/></g></g>',
              tx('FullStack engineer', 420, 299, 30, '#f4fbff', bold=670, anchor='middle'),
              tx('C# · .NET · TypeScript · NodeJS · IA generativa · Python', 420, 334, 17, '#b7e9f1', mono=True, anchor='middle'),
              '</g>', box(.5, .5, 839, 359, 'none', 15, '#41616c')]
    css = '''.sweep{animation:shine 7s 1s ease-in-out infinite}.title-reveal{animation:reveal 1.2s ease-out both}
.ember{animation:rise-ember 6s ease-in-out infinite}.glow{animation:glow 6s ease-in-out infinite}
@keyframes reveal{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@keyframes shine{0%,19%{transform:translateX(0);opacity:0}24%{opacity:1}48%{transform:translateX(810px);opacity:1}54%,100%{transform:translateX(810px);opacity:0}}
@keyframes rise-ember{0%,100%{transform:translate(0,12px);opacity:.08}33%{opacity:.86}78%{transform:translate(12px,-35px);opacity:.12}}
@keyframes glow{0%,100%{opacity:.22}48%{opacity:1}}
'''
    return svg('Thiago Jesus — FullStack engineer. C#, .NET, TypeScript, NodeJS, IA generativa e Python. Retrato de anime com locs azuis.',h,parts,css if animated else '')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    cards={'hero':hero(),'hero-still':hero(False)}
    assert tuple(cards) == OWNED
    output=ROOT/'assets'
    if not args.check: output.mkdir(exist_ok=True)
    for name,body in cards.items():
        ElementTree.fromstring(body)
        dest=output/f'{name}.svg'; data=body.encode('utf-8')
        if args.check:
            if not dest.is_file() or dest.read_bytes()!=data: parser.exit(1,f'Outdated SVG: {dest.name}\n')
        else: dest.write_bytes(data)


if __name__=='__main__': main()
