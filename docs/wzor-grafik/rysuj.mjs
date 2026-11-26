// Wzór stylu grafik drinków zaakceptowany przez właściciela 26.11.2026 (DESIGN.md).
// Jeden zestaw tła, światła i szkła dla wszystkich drinków; na razie dwa wzory: mojito i negroni.
// Uruchomienie: node docs/wzor-grafik/rysuj.mjs (zapisuje pliki SVG obok siebie).
import { writeFileSync } from 'node:fs';

const W = 1200, H = 900, CX = 600;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = (a, b) => a + rnd() * (b - a);
const f = (n) => n.toFixed(1);

const shapes = {
  highball: { top: 150, bot: 752, wt: 286, wb: 246, base: 34, fill: 232 },
  rocks:    { top: 372, bot: 752, wt: 420, wb: 372, base: 52, fill: 478 },
};
const half = (g, y) => (g.wt + (g.wb - g.wt) * (y - g.top) / (g.bot - g.top)) / 2;
const body = (g, y0, inset = 0) => {
  const a = half(g, y0) - inset, b = half(g, g.bot) - inset, ry = b * 0.16, yb = g.bot - inset;
  return `M${CX - a} ${y0} L${CX - b} ${yb - 14} Q${CX - b} ${yb + ry * 0.2} ${CX - b + 26} ${yb + ry * 0.55} Q${CX} ${yb + ry * 1.25} ${CX + b - 26} ${yb + ry * 0.55} Q${CX + b} ${yb + ry * 0.2} ${CX + b} ${yb - 14} L${CX + a} ${y0} Z`;
};

function cube(x, y, s, rot, tint, op = 1) {
  const q = s * 0.5, k = () => r(-s * 0.07, s * 0.07);
  const top = `M${f(-q + k())} ${f(-q)} L${f(q * .55)} ${f(-q - s * .2 + k())} L${f(q + s * .22)} ${f(-q * .75)} L${f(-q * .35)} ${f(-q * .45 + k())} Z`;
  const front = `M${f(-q)} ${f(-q + 6)} Q${f(-q)} ${f(-q)} ${f(-q + 10)} ${f(-q)} L${f(q * .8)} ${f(-q * .72 + k())} Q${f(q * .92)} ${f(-q * .66)} ${f(q * .92 + k())} ${f(-q * .5)} L${f(q * .82)} ${f(q * .86 + k())} Q${f(q * .78)} ${f(q)} ${f(q * .6)} ${f(q)} L${f(-q * .78 + k())} ${f(q * .86)} Q${f(-q * .96)} ${f(q * .82)} ${f(-q * .96)} ${f(q * .62)} Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})" opacity="${op}">
    <path d="${front}" fill="url(#ice)" stroke="#fff" stroke-opacity=".38" stroke-width="2.5"/>
    <path d="${top}" fill="#fff" opacity=".17"/>
    <path d="M${f(-q * .72)} ${f(-q * .5)} L${f(-q * .66)} ${f(q * .55)}" stroke="#fff" stroke-width="${f(s * .055)}" stroke-linecap="round" opacity=".42" filter="url(#b2)"/>
    <path d="M${f(-q * .3)} ${f(q * .7)} Q${f(q * .3)} ${f(q * .9)} ${f(q * .66)} ${f(q * .55)}" stroke="${tint}" stroke-width="${f(s * .09)}" fill="none" stroke-linecap="round" opacity=".7" filter="url(#b4)"/>
    <path d="M${f(-q * .2)} ${f(-q * .25)} l${f(s * .18)} ${f(s * .26)} l${f(-s * .05)} ${f(s * .17)}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".35"/>
  </g>`;
}
function leaf(x, y, len, rot, shade) {
  const w = len * 0.36; let teeth = `M0 0`;
  const side = (s) => { const pts = []; for (let i = 1; i <= 9; i++) { const t = i / 10, ww = Math.sin(Math.PI * Math.pow(t, .85)) * w * s; pts.push(`L${f(ww * 1.07)} ${f(-len * (t - .025))} L${f(ww * .93)} ${f(-len * (t + .012))}`); } return pts; };
  teeth += side(1).join(' ') + ` L0 ${-len} ` + side(-1).reverse().join(' ') + ' Z';
  let veins = ''; for (let i = 1; i <= 5; i++) { const y0 = -len * i / 7, ww = Math.sin(Math.PI * (i / 7 + .12)) * w * .75; veins += `M0 ${f(y0)} Q${f(ww * .4)} ${f(y0 - len * .05)} ${f(ww)} ${f(y0 - len * .13)} M0 ${f(y0)} Q${f(-ww * .4)} ${f(y0 - len * .05)} ${f(-ww)} ${f(y0 - len * .13)} `; }
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${teeth}" fill="url(#leaf${shade})"/><path d="${veins} M0 8 L0 ${-len * .93}" stroke="#bfe58a" stroke-width="2" fill="none" opacity=".45"/></g>`;
}
function wheel(x, y, rad, rot, rind, pith, flesh, squash = 1) {
  let seg = ''; for (let i = 0; i < 10; i++) { const a0 = i * Math.PI / 5 + .05, a1 = a0 + Math.PI / 5 - .1, R = rad * .8; seg += `<path d="M${f(Math.cos((a0 + a1) / 2) * rad * .09)} ${f(Math.sin((a0 + a1) / 2) * rad * .09)} L${f(Math.cos(a0) * R)} ${f(Math.sin(a0) * R)} A${R} ${R} 0 0 1 ${f(Math.cos(a1) * R)} ${f(Math.sin(a1) * R)} Z" fill="${flesh}"/>`;
    for (let j = 0; j < 7; j++) { const a = r(a0 + .08, a1 - .08), d = r(rad * .3, rad * .74); seg += `<ellipse cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" rx="${f(rad * .055)}" ry="${f(rad * .016)}" transform="rotate(${f(a * 180 / Math.PI)} ${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)})" fill="#fff" opacity="${f(r(.12, .35))}"/>`; } }
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 ${squash})"><circle r="${rad}" fill="${rind}"/><circle r="${rad * .91}" fill="${pith}"/><circle r="${rad * .82}" fill="${flesh}" opacity=".45"/>${seg}<circle r="${rad}" fill="url(#shine)"/></g>`;
}
function drops(g, n) { let s = ''; for (let i = 0; i < n; i++) { const y = r(g.fill + 10, g.bot - 24), x = CX + r(-1, 1) * (half(g, y) - 14), s0 = Math.pow(rnd(), 3) * 6 + 1.3; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s0 * .8)}" ry="${f(s0)}" fill="#fff" opacity=".13"/><circle cx="${f(x - s0 * .25)}" cy="${f(y - s0 * .35)}" r="${f(s0 * .28)}" fill="#fff" opacity=".75"/>`; } return s; }
function bubbles(g, n) { let s = ''; for (let i = 0; i < n; i++) { const y = r(g.fill + 8, g.bot - 20), x = CX + r(-1, 1) * (half(g, y) - 20), s0 = r(1.2, 4.6); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s0)}" fill="none" stroke="#fff" stroke-width="1" opacity="${f(r(.2, .65))}"/>`; } return s; }

function scene(d) {
  seed = d.seed; const g = shapes[d.glass];
  const wf = half(g, g.fill) - 9, ryf = wf * .13, wt = g.wt / 2;
  const ice = d.ice.map((c) => cube(c[0], c[1], c[2], c[3], d.glow)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
 <radialGradient id="spot" cx="50%" cy="52%" r="50%"><stop offset="0" stop-color="${d.glow}" stop-opacity=".42"/><stop offset=".45" stop-color="${d.glow}" stop-opacity=".13"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
 <linearGradient id="table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1a19"/><stop offset=".25" stop-color="#0b0b0b"/><stop offset="1" stop-color="#000"/></linearGradient>
 <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">${d.liquid.map((c) => `<stop offset="${c[0]}" stop-color="${c[1]}" stop-opacity="${c[2]}"/>`).join('')}</linearGradient>
 <linearGradient id="round" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".16" stop-color="#000" stop-opacity=".05"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".82" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".58"/></linearGradient>
 <linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
 <linearGradient id="leaf0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cbb45"/><stop offset="1" stop-color="#1f4d19"/></linearGradient>
 <linearGradient id="leaf1" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c9c33"/><stop offset="1" stop-color="#143a12"/></linearGradient>
 <radialGradient id="shine" cx="30%" cy="25%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
 <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <mask id="refl"><rect x="0" y="772" width="${W}" height="128" fill="url(#fade)"/></mask>
 <clipPath id="inner"><path d="${body(g, g.top, 8)}"/></clipPath>
 <clipPath id="drink"><path d="${body(g, g.fill, 8)}"/></clipPath>
 <filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
 <filter id="b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
 <filter id="b20" x="-80%" y="-200%" width="260%" height="500%"><feGaussianBlur stdDeviation="22"/></filter>
 <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#000"/>
<rect width="${W}" height="${H}" fill="url(#spot)"/>
<rect y="745" width="${W}" height="155" fill="url(#table)" opacity=".82"/>
<ellipse cx="${CX + 20}" cy="786" rx="${wt * 1.5}" ry="26" fill="${d.glow}" opacity=".38" filter="url(#b20)"/>
<ellipse cx="${CX}" cy="${g.bot + 20}" rx="${g.wb / 2 + 8}" ry="17" fill="#000" opacity=".7" filter="url(#b4)"/>
<g mask="url(#refl)" opacity=".5"><g transform="translate(0 ${2 * (g.bot + 24)}) scale(1 -1)"><path d="${body(g, g.fill, 8)}" fill="url(#liq)" filter="url(#b4)"/></g></g>
${d.behind || ''}
<path d="${body(g, g.top)}" fill="#fff" fill-opacity=".035"/>
<ellipse cx="${CX}" cy="${g.top}" rx="${wt}" ry="${wt * .15}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
<path d="${body(g, g.fill, 8)}" fill="url(#liq)"/>
<g clip-path="url(#drink)">
 <ellipse cx="${CX - 30}" cy="${(g.fill + g.bot) / 2 + 50}" rx="${wt * .55}" ry="${(g.bot - g.fill) * .34}" fill="${d.glow}" opacity=".4" filter="url(#b20)"/>
 ${d.inside || ''}${ice}${bubbles(g, d.bubbles)}
 <path d="${body(g, g.fill, 8)}" fill="url(#round)"/>
</g>
<ellipse cx="${CX}" cy="${g.fill}" rx="${wf}" ry="${ryf}" fill="${d.surface}" opacity=".55"/>
<path d="M${CX - wf} ${g.fill} A${wf} ${ryf} 0 0 0 ${CX + wf} ${g.fill}" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2.5"/>
${d.above || ''}
<path d="M${CX - half(g, g.bot) + 16} ${g.bot - g.base} Q${CX} ${g.bot - g.base + 34} ${CX + half(g, g.bot) - 16} ${g.bot - g.base} L${CX + half(g, g.bot) - 6} ${g.bot - 6} Q${CX} ${g.bot + 38} ${CX - half(g, g.bot) + 6} ${g.bot - 6} Z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
<path d="M${CX - half(g, g.bot) + 40} ${g.bot + 4} Q${CX} ${g.bot + 28} ${CX + half(g, g.bot) - 40} ${g.bot + 4}" fill="none" stroke="${d.surface}" stroke-width="7" opacity=".6" filter="url(#b2)"/>
${drops(g, d.drops)}
<path d="${body(g, g.top)}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="3"/>
<path d="M${CX - wt + 24} ${g.top + 28} L${CX - half(g, g.bot) + 26} ${g.bot - 40}" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".17" filter="url(#b4)"/>
<path d="M${CX - wt + 13} ${g.top + 18} L${CX - half(g, g.bot) + 14} ${g.bot - 30}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".62" filter="url(#b2)"/>
<path d="M${CX + wt - 20} ${g.top + 50} L${CX + half(g, g.bot) - 20} ${g.bot - 80}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".28" filter="url(#b4)"/>
<path d="M${CX - wt} ${g.top} A${wt} ${wt * .15} 0 0 0 ${CX + wt} ${g.top}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3.5"/>
${d.front || ''}
<rect width="${W}" height="${H}" filter="url(#grain)"/>
</svg>`;
}

seed = 7;
const mojito = {
  seed: 11, glass: 'highball', glow: '#a9c94a', surface: '#e6f2a8', bubbles: 190, drops: 150,
  liquid: [[0, '#dcebb0', .5], [.4, '#a9c75a', .62], [.8, '#6f9430', .82], [1, '#46661c', .92]],
  ice: [[540, 292, 112, -16], [668, 348, 104, 22], [562, 420, 118, 12], [640, 502, 108, -24], [533, 566, 100, 31], [655, 630, 100, 8], [566, 690, 90, -12]],
};
mojito.behind = `<path d="M668 96 L596 700" stroke="#0e0e0e" stroke-width="22" stroke-linecap="round"/><path d="M663 96 L592 690" stroke="#6a6a6a" stroke-width="4" opacity=".7"/>`;
mojito.inside = [leaf(520, 470, 96, 58, 1), leaf(690, 580, 110, -48, 0), leaf(548, 655, 88, 104, 0), leaf(665, 440, 78, -112, 1), leaf(600, 736, 92, 82, 1)].join('') + wheel(512, 372, 74, 14, '#527d1f', '#dfeaa8', '#a8c63d', .92) + wheel(690, 690, 66, -30, '#527d1f', '#dfeaa8', '#a8c63d', .8);
mojito.above = '';
mojito.front = [leaf(556, 190, 126, -54, 0), leaf(560, 196, 108, 44, 1), leaf(552, 188, 150, -8, 0), leaf(540, 204, 90, -96, 1), leaf(580, 200, 82, 86, 0)].join('') + wheel(742, 170, 82, 20, '#527d1f', '#e4eeb2', '#aecb42', .96);

const negroni = {
  seed: 23, glass: 'rocks', glow: '#d3361b', surface: '#ff8a5c', bubbles: 6, drops: 80,
  liquid: [[0, '#e5471f', .78], [.45, '#b51d10', .9], [1, '#560504', .97]],
  ice: [[600, 556, 250, -9]],
};
// jedna kostka: część nad płynem rysowana tym samym kształtem, przycięta do powierzchni
negroni.above = (() => { const keep = seed; seed = 5; const c = cube(600, 540, 250, -9, '#e5471f', .6); seed = keep; return '<clipPath id="nad"><rect x="0" y="0" width="1200" height="478"/></clipPath><g clip-path="url(#nad)">' + c + '</g>'; })();
negroni.inside = (() => { seed = 5; return cube(600, 540, 250, -9, '#e5471f', .85); })();
negroni.ice = [];
const zest = 'M636 520 C648 452 690 398 756 372 C800 355 842 352 872 330 C884 352 884 372 874 392 C842 420 800 418 766 434 C718 458 694 492 690 540 C674 546 650 538 636 520 Z';
const pory = Array.from({ length: 260 }, (_, i) => { const x = 636 + ((i * 97) % 240), y = 330 + ((i * 57) % 215); return '<circle cx="' + x + '" cy="' + y + '" r="' + (1 + (i % 3) * .5) + '" fill="' + (i % 4 ? '#b84a05' : '#ffd08a') + '" opacity=".5"/>'; }).join('');
negroni.front = '<linearGradient id="skorka" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb23e"/><stop offset=".5" stop-color="#ee720c"/><stop offset="1" stop-color="#a83d04"/></linearGradient><clipPath id="zc"><path d="' + zest + '"/></clipPath>' +
  '<path d="' + zest + '" transform="translate(9 14)" fill="#000" opacity=".35" filter="url(#b4)"/><path d="' + zest + '" fill="url(#skorka)"/><g clip-path="url(#zc)">' + pory +
  '<path d="M690 540 C694 492 718 458 766 434 C800 418 842 420 874 392" fill="none" stroke="#ffe3b0" stroke-width="13" opacity=".95"/><path d="M646 505 C666 448 704 408 760 386 C800 372 836 366 866 346" fill="none" stroke="#fff" stroke-width="7" opacity=".35" filter="url(#b2)"/></g>';

for (const [name, d] of [['mojito', mojito], ['negroni', negroni]]) {
  writeFileSync(new URL(`./${name}.svg`, import.meta.url), scene(d));
}
