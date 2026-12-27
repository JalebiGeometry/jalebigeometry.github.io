// Draws the link preview pictures in public/og, 1200 by 630 pixels. They hold no
// words besides the logo, because every language shares them.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/build_og.mjs

import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { animals } from '../src/lib/animals.js';
import { coil } from '../src/lib/coil.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname;
const logo = readFileSync(`${root}public/logo/lockup-stacked.svg`, 'utf8');

const { hexes, blades } = coil(8);
const jalebi = `<svg viewBox="-100 -100 200 200" style="left:-70px;top:-135px;width:900px" fill="none" stroke-linejoin="round">
  <path d="${blades}" fill="#ff6b00"/><path d="${hexes}" stroke="#3a414a" stroke-width=".35"/></svg>`;

const UNIT = 80;
/** Characters at whole-number places of a space that is turned and stretched. */
function space(names, turn, stretch) {
  const lines = Array.from({ length: 21 }, (_, i) => (i - 10) * UNIT).map((v) => `M${v}-900V900M-900 ${v}H900`).join('');
  const people = names.flatMap((row, r) => row.map((name, c) => {
    const [x, y] = [(c - (row.length - 1) / 2) * UNIT, (r - (names.length - 1) / 2) * UNIT];
    return `<g transform="translate(${x} ${y}) rotate(${-turn}) scale(${1 / stretch * 1.25})">${animals[name]}</g>`;
  }));
  return `<svg viewBox="-200 -157.5 400 315" style="left:0;top:0;width:800px">
    <g transform="rotate(${turn}) scale(${stretch})"><path d="${lines}" stroke="#5c6673" stroke-width="1.2"/>${people.join('')}</g></svg>`;
}

const pictures = {
  home: jalebi,
  catalog: space([['mouse', 'kitten', 'bear'], ['owl', 'hen', 'dog'], ['penguin', 'tortoise', 'cat']], 0, 1.15),
  matrix: space([['mouse', 'kitten', 'bear'], ['owl', 'hen', 'dog'], ['penguin', 'tortoise', 'cat']], -24, 1.3),
};

mkdirSync(`${root}public/og`, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, art] of Object.entries(pictures)) {
  await page.setContent(`<style>
    body { margin: 0; background: #1e2227; overflow: hidden }
    body > svg { position: absolute }
    div { position: absolute; inset: 0 0 0 800px; display: grid; place-items: center; background: #121417 }
    div svg { width: 270px }
  </style>${art}<div>${logo}</div>`);
  await page.screenshot({ path: `${root}public/og/${name}.png` });
}
await browser.close();
